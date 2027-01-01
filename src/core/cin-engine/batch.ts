import { RULESET_VERSION } from './lookups';
import { validateIdentifier } from './parser';
import type { BatchParseResult, BatchSummary, ParseOptions, ParsedRow } from './types';

function nowMs(): number {
  if (typeof globalThis.performance?.now === 'function') {
    return globalThis.performance.now();
  }
  return Date.now();
}

export function computeBatchSummary(
  rows: readonly ParsedRow[],
  blankLinesSkipped: number,
  parseMs: number,
): BatchSummary {
  let valid = 0;
  let invalid = 0;
  let companies = 0;
  let llps = 0;
  let unknown = 0;
  let listed = 0;
  let unlisted = 0;
  let duplicates = 0;
  let withWarnings = 0;
  let autoFixable = 0;
  let feb2026SplitCount = 0;
  let legacyCodeCount = 0;

  for (const row of rows) {
    if (row.isValid) {
      valid++;
    } else {
      invalid++;
    }

    if (row.isDuplicate) duplicates++;
    if (row.warnings.length > 0) withWarnings++;
    if (row.isAutoFixable && row.suggestedFix) autoFixable++;

    if (row.entityKind === 'cin') {
      companies++;
      if (row.isValid) {
        if (row.decoded.listingStatus === 'L') listed++;
        else unlisted++;
        if (row.decoded.isFeb2026Split) feb2026SplitCount++;
        if (row.decoded.isLegacyCode) legacyCodeCount++;
      } else if (row.decoded) {
        if (row.decoded.listingStatus === 'L') listed++;
        if (row.decoded.listingStatus === 'U') unlisted++;
        if (row.decoded.isFeb2026Split) feb2026SplitCount++;
        if (row.decoded.isLegacyCode) legacyCodeCount++;
      }
    } else if (row.entityKind === 'llpin') {
      llps++;
    } else {
      unknown++;
    }
  }

  return {
    total: rows.length,
    valid,
    invalid,
    companies,
    llps,
    unknown,
    listed,
    unlisted,
    duplicates,
    withWarnings,
    autoFixable,
    blankLinesSkipped,
    feb2026SplitCount,
    legacyCodeCount,
    parseMs,
  };
}

/**
 * Parse a multiline batch of CINs and LLPINs (one per line).
 * Skips blank lines while preserving original 1-based line numbers
 * and flagging duplicates across normalized identifiers.
 */
export function parseBatch(input: string, options?: ParseOptions): BatchParseResult {
  const start = nowMs();
  const rawLines = input.split(/\r?\n/);
  const rows: ParsedRow[] = [];
  const firstSeenByNormalized = new Map<string, number>();
  let blankLinesSkipped = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i] ?? '';
    if (rawLine.length === 0) {
      blankLinesSkipped++;
      continue;
    }

    const lineNumber = i + 1;
    const parsed = validateIdentifier(rawLine, lineNumber, options);
    if (parsed.normalized.length === 0) {
      blankLinesSkipped++;
      continue;
    }

    const firstSeenLine = firstSeenByNormalized.get(parsed.normalized);

    if (firstSeenLine !== undefined) {
      rows.push({
        ...parsed,
        isDuplicate: true,
        duplicateOfLine: firstSeenLine,
      });
    } else {
      firstSeenByNormalized.set(parsed.normalized, lineNumber);
      rows.push(parsed);
    }
  }

  const parseMs = Math.max(0, Math.round((nowMs() - start) * 100) / 100);
  const summary = computeBatchSummary(rows, blankLinesSkipped, parseMs);

  return { rulesetVersion: RULESET_VERSION, rows, summary };
}

/**
 * Replace a single 1-based line inside raw batch text while preserving
 * the document's line-ending convention (\r\n vs \n).
 */
export function replaceLineInBatch(
  text: string,
  lineNumber: number,
  replacement: string,
): string {
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  const index = lineNumber - 1;
  if (index < 0 || index >= lines.length) {
    return text;
  }
  lines[index] = replacement;
  return lines.join(newline);
}

/**
 * Apply all safe, deterministic auto-fixes (missing LLPIN hyphen,
 * internal spaces inside 21-char CIN) in a single pass.
 */
export function applyAllAutoFixes(
  text: string,
  rows: readonly ParsedRow[],
): { readonly text: string; readonly fixedCount: number } {
  const newline = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  let fixedCount = 0;

  for (const row of rows) {
    if (!row.isAutoFixable || !row.suggestedFix) continue;
    const index = row.lineNumber - 1;
    if (index >= 0 && index < lines.length) {
      lines[index] = row.suggestedFix.fixedValue;
      fixedCount++;
    }
  }

  return { text: fixedCount > 0 ? lines.join(newline) : text, fixedCount };
}
