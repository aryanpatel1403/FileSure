import {
  CIN_LENGTH,
  COMPANY_TYPES,
  LEGACY_ROC_CURRENT_MAP,
  LLPIN_CANONICAL_LENGTH,
  MIN_INCORP_YEAR,
  ROC_CODES,
  getNicDivisionHint,
} from './lookups';
import type { CompanyTypeCode, RocCode } from './lookups';
import type {
  BadRange,
  DiagnosticError,
  LlpinDecodedFields,
  ParseOptions,
  ParsedRow,
  PartialCinDecodedFields,
  SanitizedLine,
  SuggestedFix,
  ValidationWarning,
} from './types';

const INVISIBLE_UNICODE_RE = /[\u200B-\u200D\u2060\uFEFF]/g;
const NBSP_RE = /\u00A0/g;
const WRAPPER_CHARS = new Set(['"', "'", '“', '”', '‘', '’']);
const TRAILING_PUNCT_CHARS = new Set([',', ';']);
const ASCII_DIGIT_RE = /^[0-9]$/;
const ASCII_UPPER_RE = /^[A-Z]$/;
const MISSING_HYPHEN_LLPIN_RE = /^[A-Z]{3}[0-9]{4}$/;
const LLPIN_LIKE_WITH_HYPHEN_RE = /^[A-Z0-9]{3}-[A-Z0-9]{4}$/;
const LLPIN_OCR_NO_HYPHEN_RE = /^[A-Z]{3}[0-9OI]{4}$/;

/**
 * Strip BOM / invisible Unicode, surrounding quotes, trailing commas/semicolons,
 * and normalize ASCII letters to uppercase while preserving internal whitespace
 * so internal-space errors remain detectable.
 */
export function sanitizeLine(raw: string): SanitizedLine {
  const withoutInvisible = raw.replace(INVISIBLE_UNICODE_RE, '').replace(NBSP_RE, ' ');
  const removedInvisible = withoutInvisible !== raw;

  let cleaned = withoutInvisible.trim();
  let trimmedWrappers = false;

  let changed = true;
  while (changed && cleaned.length > 0) {
    changed = false;
    const first = cleaned[0];
    const last = cleaned[cleaned.length - 1];

    if (first !== undefined && WRAPPER_CHARS.has(first)) {
      cleaned = cleaned.slice(1).trim();
      trimmedWrappers = true;
      changed = true;
      continue;
    }
    if (last !== undefined && (WRAPPER_CHARS.has(last) || TRAILING_PUNCT_CHARS.has(last))) {
      cleaned = cleaned.slice(0, -1).trim();
      trimmedWrappers = true;
      changed = true;
    }
  }

  const preUpper = cleaned;
  const normalized = cleaned.replace(/[a-z]/g, (ch) => ch.toUpperCase());
  const lowercasedInput = normalized !== preUpper;

  return {
    raw,
    normalized,
    preUpper,
    wasNormalized: removedInvisible || trimmedWrappers || lowercasedInput || raw.trim() !== raw,
    removedInvisible,
    trimmedWrappers,
    lowercasedInput,
  };
}

function clampRange(start: number, end: number, maxLen: number): BadRange {
  const safeStart = Math.max(0, Math.min(start, maxLen));
  const safeEnd = Math.max(safeStart, Math.min(end, maxLen));
  return [safeStart, safeEnd];
}

function findNonDigitOcrHints(
  segment: string,
  preUpperSegment: string,
  offset: number,
  maxLen: number,
): { badRanges: BadRange[]; hints: string[]; fixedSegment: string; hasOcrSwap: boolean } {
  const badRanges: BadRange[] = [];
  const hints: string[] = [];
  const fixedChars: string[] = [];
  let hasOcrSwap = false;

  for (let i = 0; i < segment.length; i++) {
    const ch = segment[i] ?? '';
    const origCh = preUpperSegment[i] ?? ch;
    if (ASCII_DIGIT_RE.test(ch)) {
      fixedChars.push(ch);
      continue;
    }
    badRanges.push(clampRange(offset + i, offset + i + 1, maxLen));
    const pos1 = offset + i + 1;
    if (ch === 'O') {
      hints.push(`Pos ${pos1} has letter 'O' — did you mean digit '0'?`);
      fixedChars.push('0');
      hasOcrSwap = true;
    } else if (ch === 'I' || origCh === 'l') {
      const display = origCh === 'l' ? `'l'` : `'I'`;
      hints.push(`Pos ${pos1} has letter ${display} — did you mean digit '1'?`);
      fixedChars.push('1');
      hasOcrSwap = true;
    } else {
      fixedChars.push(ch);
    }
  }

  return {
    badRanges,
    hints,
    fixedSegment: fixedChars.join(''),
    hasOcrSwap,
  };
}

function findInternalWhitespaceRanges(text: string): BadRange[] {
  const ranges: BadRange[] = [];
  let i = 0;
  while (i < text.length) {
    if (/\s/.test(text[i] ?? '')) {
      const start = i;
      while (i < text.length && /\s/.test(text[i] ?? '')) {
        i++;
      }
      ranges.push([start, i]);
    } else {
      i++;
    }
  }
  return ranges;
}

function findNonAsciiRanges(text: string): BadRange[] {
  const ranges: BadRange[] = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const ch = text[i] ?? '';
    if (
      code > 127 ||
      (!ASCII_UPPER_RE.test(ch) && !ASCII_DIGIT_RE.test(ch) && ch !== '-' && !/\s/.test(ch))
    ) {
      ranges.push([i, i + 1]);
    }
  }
  return ranges;
}

function buildSearchIndex(
  normalized: string,
  raw: string,
  entityKind: 'cin' | 'llpin' | 'unknown',
  decoded: PartialCinDecodedFields | undefined,
  errors: readonly DiagnosticError[],
  warnings: readonly ValidationWarning[],
): string {
  const parts: string[] = [normalized, raw, entityKind === 'cin' ? 'company cin' : entityKind];
  if (decoded) {
    if (decoded.listingLabel) parts.push(decoded.listingLabel);
    if (decoded.stateCode) parts.push(decoded.stateCode);
    if (decoded.stateName) parts.push(decoded.stateName);
    if (decoded.rocOffice) parts.push(decoded.rocOffice);
    if (decoded.companyTypeCode) parts.push(decoded.companyTypeCode);
    if (decoded.companyTypeLabel) parts.push(decoded.companyTypeLabel);
    if (decoded.yearOfIncorporation !== undefined) parts.push(String(decoded.yearOfIncorporation));
    if (decoded.nicCode) parts.push(decoded.nicCode);
    if (decoded.isFeb2026Split) parts.push('feb 2026 split');
    if (decoded.isLegacyCode) parts.push('legacy');
  }
  for (const err of errors) parts.push(err.message, err.segment);
  for (const warn of warnings) parts.push(warn.message);
  return parts.join(' ').toLowerCase();
}

function computeSemanticWarnings(decoded: PartialCinDecodedFields): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];

  // Listed (L) + Private / One-Person Company anomaly
  if (
    decoded.listingStatus === 'L' &&
    (decoded.companyTypeCode === 'PTC' || decoded.companyTypeCode === 'OPC')
  ) {
    warnings.push({
      code: 'LISTED_NON_PUBLIC_CLASS',
      segment: 'Listing / Class',
      message: `Listed status ('L') combined with ${decoded.companyTypeCode} is unusual — equity-listed companies are typically PLC.`,
    });
  }

  // OPC introduced under Companies Act, 2013
  if (
    decoded.companyTypeCode === 'OPC' &&
    decoded.yearOfIncorporation !== undefined &&
    decoded.yearOfIncorporation < 2013
  ) {
    warnings.push({
      code: 'OPC_PRE_2013_ACT',
      segment: 'Year / Class',
      message: `One Person Company (OPC) incorporated in ${decoded.yearOfIncorporation} predates the Companies Act, 2013.`,
    });
  }

  // Legacy state code hint (OR->OD, TG->TS, UR->UT)
  if (decoded.stateCode && decoded.isLegacyCode) {
    const current = LEGACY_ROC_CURRENT_MAP[decoded.stateCode];
    if (current) {
      warnings.push({
        code: 'LEGACY_STATE_CODE',
        segment: 'State / RoC Code',
        message: `Legacy state code '${decoded.stateCode}' is valid on older filings; current equivalent is '${current}'.`,
      });
    }
  }

  return warnings;
}

function parseLlpin(sanitized: SanitizedLine, lineNumber: number): ParsedRow {
  const { raw, normalized, preUpper, wasNormalized } = sanitized;
  const maxLen = normalized.length;

  // Safe auto-fix: missing hyphen AAA1234 -> AAA-1234
  if (MISSING_HYPHEN_LLPIN_RE.test(normalized)) {
    const fixedValue = `${normalized.slice(0, 3)}-${normalized.slice(3)}`;
    const prefixLetters = normalized.slice(0, 3);
    const serialDigits = normalized.slice(3);
    const errors: DiagnosticError[] = [
      {
        code: 'LLPIN_MISSING_HYPHEN',
        segment: 'Separator',
        positions: 'Pos 4',
        message: 'Missing hyphen after the first 3 letters (expected AAA-1234).',
        hint: `Insert '-' after '${prefixLetters}' to form ${fixedValue}.`,
        badRanges: [clampRange(3, 4, maxLen)],
      },
    ];
    const suggestedFix: SuggestedFix = {
      fixedValue,
      reason: `Insert missing hyphen after '${prefixLetters}'`,
    };
    return {
      lineNumber,
      raw,
      normalized,
      wasNormalized,
      isDuplicate: false,
      entityKind: 'llpin',
      isValid: false,
      decoded: { prefixLetters, serialDigits },
      suggestedFix,
      isAutoFixable: true,
      errors,
      warnings: [],
      searchIndex: buildSearchIndex(normalized, raw, 'llpin', undefined, errors, []),
    };
  }

  // Missing hyphen + OCR swap inside digits: e.g. AAC12O4
  if (LLPIN_OCR_NO_HYPHEN_RE.test(normalized)) {
    const prefixLetters = normalized.slice(0, 3);
    const digitPart = normalized.slice(3);
    const ocrCheck = findNonDigitOcrHints(digitPart, preUpper.slice(3), 3, maxLen);
    const fixedValue = `${prefixLetters}-${ocrCheck.fixedSegment}`;
    const errors: DiagnosticError[] = [
      {
        code: 'LLPIN_MISSING_HYPHEN',
        segment: 'Separator',
        positions: 'Pos 4',
        message: 'Missing hyphen after the first 3 letters (expected AAA-1234).',
        hint: `Insert '-' after '${prefixLetters}'.`,
        badRanges: [clampRange(3, 4, maxLen)],
      },
      {
        code: 'LLPIN_INVALID_FORMAT',
        segment: 'LLPIN Digits',
        positions: 'Pos 4–7',
        message: 'Last 4 characters must be digits (0–9).',
        ...(ocrCheck.hints.length > 0 ? { hint: ocrCheck.hints.join(' ') } : {}),
        badRanges: ocrCheck.badRanges,
      },
    ];
    const hasFix = ocrCheck.hasOcrSwap && /^[A-Z]{3}-[0-9]{4}$/.test(fixedValue);
    return {
      lineNumber,
      raw,
      normalized,
      wasNormalized,
      isDuplicate: false,
      entityKind: 'llpin',
      isValid: false,
      decoded: { prefixLetters },
      ...(hasFix
        ? {
            suggestedFix: {
              fixedValue,
              reason: 'Insert hyphen and replace OCR letter with digit (verify manually)',
            },
          }
        : {}),
      isAutoFixable: false,
      errors,
      warnings: [],
      searchIndex: buildSearchIndex(normalized, raw, 'llpin', undefined, errors, []),
    };
  }

  // Hyphenated LLPIN shape: check prefix and 4 digits independently
  if (normalized.length === LLPIN_CANONICAL_LENGTH && normalized[3] === '-') {
    const prefix = normalized.slice(0, 3);
    const digits = normalized.slice(4, 8);
    const errors: DiagnosticError[] = [];
    const badPrefixRanges: BadRange[] = [];

    for (let i = 0; i < 3; i++) {
      if (!ASCII_UPPER_RE.test(prefix[i] ?? '')) {
        badPrefixRanges.push(clampRange(i, i + 1, maxLen));
      }
    }

    if (badPrefixRanges.length > 0) {
      errors.push({
        code: 'LLPIN_INVALID_FORMAT',
        segment: 'LLPIN Prefix',
        positions: 'Pos 1–3',
        message: `First 3 characters must be letters A–Z (found '${prefix}').`,
        badRanges: badPrefixRanges,
      });
    }

    const digitCheck = findNonDigitOcrHints(digits, preUpper.slice(4, 8), 4, maxLen);
    if (digitCheck.badRanges.length > 0) {
      errors.push({
        code: 'LLPIN_INVALID_FORMAT',
        segment: 'LLPIN Serial',
        positions: 'Pos 5–8',
        message: `Last 4 characters must be digits 0–9 (found '${digits}').`,
        ...(digitCheck.hints.length > 0 ? { hint: digitCheck.hints.join(' ') } : {}),
        badRanges: digitCheck.badRanges,
      });
    }

    if (errors.length === 0) {
      const decoded: LlpinDecodedFields = { prefixLetters: prefix, serialDigits: digits };
      return {
        lineNumber,
        raw,
        normalized,
        wasNormalized,
        isDuplicate: false,
        entityKind: 'llpin',
        isValid: true,
        decoded,
        isAutoFixable: false,
        errors: [],
        warnings: [],
        searchIndex: buildSearchIndex(normalized, raw, 'llpin', undefined, [], []),
      };
    }

    const candidate = `${prefix}-${digitCheck.fixedSegment}`;
    const hasOcrFix =
      ocrCheckValid(digitCheck.hasOcrSwap, badPrefixRanges.length, digitCheck.fixedSegment);
    return {
      lineNumber,
      raw,
      normalized,
      wasNormalized,
      isDuplicate: false,
      entityKind: 'llpin',
      isValid: false,
      decoded: {
        ...(badPrefixRanges.length === 0 ? { prefixLetters: prefix } : {}),
        ...(digitCheck.badRanges.length === 0 ? { serialDigits: digits } : {}),
      },
      ...(hasOcrFix
        ? {
            suggestedFix: {
              fixedValue: candidate,
              reason: 'Replace OCR letter with digit (verify manually)',
            },
          }
        : {}),
      isAutoFixable: false,
      errors,
      warnings: [],
      searchIndex: buildSearchIndex(normalized, raw, 'llpin', undefined, errors, []),
    };
  }

  const errors: DiagnosticError[] = [
    {
      code: 'LLPIN_INVALID_FORMAT',
      segment: 'Format',
      positions: `Pos 1–${Math.max(1, maxLen)}`,
      message: 'Invalid LLPIN format. Expected 3 letters, a hyphen, and 4 digits (AAA-1234).',
      badRanges: [clampRange(0, maxLen, maxLen)],
    },
  ];
  return {
    lineNumber,
    raw,
    normalized,
    wasNormalized,
    isDuplicate: false,
    entityKind: 'llpin',
    isValid: false,
    isAutoFixable: false,
    errors,
    warnings: [],
    searchIndex: buildSearchIndex(normalized, raw, 'llpin', undefined, errors, []),
  };
}

function ocrCheckValid(hasSwap: boolean, badPrefixCount: number, fixedDigits: string): boolean {
  return hasSwap && badPrefixCount === 0 && /^[0-9]{4}$/.test(fixedDigits);
}

function parseCin(sanitized: SanitizedLine, lineNumber: number, maxYear: number): ParsedRow {
  const { raw, normalized, preUpper, wasNormalized } = sanitized;
  const len = normalized.length;
  const errors: DiagnosticError[] = [];

  const wsRanges = findInternalWhitespaceRanges(normalized);
  if (wsRanges.length > 0) {
    errors.push({
      code: 'INTERNAL_WHITESPACE',
      segment: 'Whitespace',
      positions: wsRanges
        .map(([s, e]) => (e - s === 1 ? `Pos ${s + 1}` : `Pos ${s + 1}–${e}`))
        .join(', '),
      message: 'Contains spaces inside the identifier.',
      hint: 'Remove internal spaces so the CIN is a single 21-character string.',
      badRanges: wsRanges,
    });
  }

  const nonAsciiRanges = findNonAsciiRanges(normalized);
  if (nonAsciiRanges.length > 0) {
    errors.push({
      code: 'NON_ASCII_OR_INVALID_CHAR',
      segment: 'Characters',
      positions: nonAsciiRanges.map(([s]) => `Pos ${s + 1}`).join(', '),
      message: 'Contains invalid or non-alphanumeric characters.',
      hint: 'CINs use only uppercase ASCII letters (A–Z) and digits (0–9).',
      badRanges: nonAsciiRanges,
    });
  }

  if (len !== CIN_LENGTH) {
    const diff = CIN_LENGTH - len;
    const deltaLabel =
      diff > 0
        ? `${diff} character${diff === 1 ? '' : 's'} short`
        : `${Math.abs(diff)} extra character${Math.abs(diff) === 1 ? '' : 's'}`;

    errors.push({
      code: 'INVALID_LENGTH',
      segment: 'Length',
      positions: len === 0 ? 'Empty' : `Length ${len}`,
      message: `Expected 21 characters for a CIN, got ${len} (${deltaLabel}).`,
      hint:
        wsRanges.length > 0
          ? 'Check if removing internal spaces brings the length to 21.'
          : 'A valid Indian CIN has exactly 21 characters (e.g., U62013MH2023PTC411571).',
      badRanges: diff < 0 ? [clampRange(CIN_LENGTH, len, len)] : [clampRange(0, len, len)],
    });

    const compact = normalized.replace(/\s+/g, '');
    const canFixWhitespace = wsRanges.length > 0 && compact.length === CIN_LENGTH;
    return {
      lineNumber,
      raw,
      normalized,
      wasNormalized,
      isDuplicate: false,
      entityKind: 'cin',
      isValid: false,
      isAutoFixable: canFixWhitespace,
      ...(canFixWhitespace
        ? {
            suggestedFix: {
              fixedValue: compact,
              reason: 'Remove internal spaces inside 21-character CIN',
            },
          }
        : {}),
      errors,
      warnings: [],
      searchIndex: buildSearchIndex(normalized, raw, 'cin', undefined, errors, []),
    };
  }

  // Length is exactly 21 — validate all 6 positional segments independently
  const listingChar = normalized.slice(0, 1);
  const nicSeg = normalized.slice(1, 6);
  const rocSeg = normalized.slice(6, 8);
  const yearSeg = normalized.slice(8, 12);
  const classSeg = normalized.slice(12, 15);
  const serialSeg = normalized.slice(15, 21);

  const partial: {
    -readonly [K in keyof PartialCinDecodedFields]: PartialCinDecodedFields[K];
  } = {};
  let hasAnyOcrSwap = false;

  // Segment 1: Listing status (Pos 1)
  if (listingChar === 'L' || listingChar === 'U') {
    partial.listingStatus = listingChar;
    partial.listingLabel = listingChar === 'L' ? 'Listed' : 'Unlisted';
  } else {
    errors.push({
      code: 'INVALID_LISTING_STATUS',
      segment: 'Listing Status',
      positions: 'Pos 1',
      message: `Invalid listing status '${listingChar}'. Must be 'L' (Listed) or 'U' (Unlisted).`,
      hint: "Use 'L' for stock-exchange listed companies or 'U' for unlisted companies.",
      badRanges: [[0, 1]],
    });
  }

  // Segment 2: 5-digit NIC Industry Code (Pos 2–6)
  const nicCheck = findNonDigitOcrHints(nicSeg, preUpper.slice(1, 6), 1, len);
  if (nicCheck.badRanges.length === 0) {
    partial.nicCode = nicSeg;
    partial.nicDivisionHint = getNicDivisionHint(nicSeg);
  } else {
    if (nicCheck.hasOcrSwap) hasAnyOcrSwap = true;
    errors.push({
      code: 'INVALID_NIC_CODE',
      segment: 'NIC Industry Code',
      positions: 'Pos 2–6',
      message: `Industry code '${nicSeg}' must contain 5 digits (0–9).`,
      ...(nicCheck.hints.length > 0
        ? { hint: nicCheck.hints.join(' ') }
        : { hint: 'Both NIC-2004 and NIC-2008 5-digit numeric codes are accepted.' }),
      badRanges: nicCheck.badRanges,
    });
  }

  // Segment 3: 2-letter State / RoC Code (Pos 7–8)
  const rocInfo = (ROC_CODES as Readonly<Record<string, (typeof ROC_CODES)[RocCode]>>)[rocSeg];
  if (rocInfo) {
    partial.stateCode = rocInfo.code;
    partial.stateName = rocInfo.state;
    partial.rocOffice = rocInfo.rocOffice;
    partial.rocCategory = rocInfo.category;
    partial.isLegacyCode = rocInfo.category === 'legacy';
    partial.isFeb2026Split = rocInfo.category === 'feb-2026-split';
  } else {
    errors.push({
      code: 'INVALID_STATE_ROC_CODE',
      segment: 'State / RoC Code',
      positions: 'Pos 7–8',
      message: `Unknown MCA State/RoC code '${rocSeg}'.`,
      hint: 'Check State & RoC Codes for all 47 valid codes including legacy (OR/TG/UR), regional (PN/TZ), and Feb 2026 split (DC/UW/MR/ME/WR).',
      badRanges: [[6, 8]],
    });
  }

  // Segment 4: 4-digit Year of Incorporation (Pos 9–12)
  const yearCheck = findNonDigitOcrHints(yearSeg, preUpper.slice(8, 12), 8, len);
  if (yearCheck.badRanges.length > 0) {
    if (yearCheck.hasOcrSwap) hasAnyOcrSwap = true;
    errors.push({
      code: 'INVALID_INCORP_YEAR',
      segment: 'Year of Incorporation',
      positions: 'Pos 9–12',
      message: `Incorporation year '${yearSeg}' must contain 4 digits (0–9).`,
      ...(yearCheck.hints.length > 0 ? { hint: yearCheck.hints.join(' ') } : {}),
      badRanges: yearCheck.badRanges,
    });
  } else {
    const yearNum = Number.parseInt(yearSeg, 10);
    if (yearNum < MIN_INCORP_YEAR || yearNum > maxYear) {
      errors.push({
        code: 'INVALID_INCORP_YEAR',
        segment: 'Year of Incorporation',
        positions: 'Pos 9–12',
        message: `Incorporation year ${yearNum} is out of valid range (${MIN_INCORP_YEAR}–${maxYear}).`,
        hint:
          yearNum > maxYear
            ? `Year cannot be in the future (current max year is ${maxYear}).`
            : `Earliest supported Indian company registration year is ${MIN_INCORP_YEAR}.`,
        badRanges: [[8, 12]],
      });
    } else {
      partial.yearOfIncorporation = yearNum;
    }
  }

  // Segment 5: 3-letter Company Type / Class Code (Pos 13–15)
  const classInfo = (
    COMPANY_TYPES as Readonly<Record<string, (typeof COMPANY_TYPES)[CompanyTypeCode]>>
  )[classSeg];
  if (classInfo) {
    partial.companyTypeCode = classInfo.code;
    partial.companyTypeLabel = classInfo.label;
    partial.companyOwnership = classInfo.ownership;
  } else {
    errors.push({
      code: 'INVALID_COMPANY_TYPE',
      segment: 'Company Type',
      positions: 'Pos 13–15',
      message: `Unknown MCA company class '${classSeg}'.`,
      hint: 'Valid codes: PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL, ULT.',
      badRanges: [[12, 15]],
    });
  }

  // Segment 6: 6-digit Registration Number (Pos 16–21)
  const serialCheck = findNonDigitOcrHints(serialSeg, preUpper.slice(15, 21), 15, len);
  if (serialCheck.badRanges.length === 0) {
    partial.registrationNumber = serialSeg;
  } else {
    if (serialCheck.hasOcrSwap) hasAnyOcrSwap = true;
    errors.push({
      code: 'INVALID_REGISTRATION_NO',
      segment: 'Registration Number',
      positions: 'Pos 16–21',
      message: `Registration number '${serialSeg}' must contain 6 digits (0–9).`,
      ...(serialCheck.hints.length > 0 ? { hint: serialCheck.hints.join(' ') } : {}),
      badRanges: serialCheck.badRanges,
    });
  }

  const warnings = computeSemanticWarnings(partial);

  if (
    errors.length === 0 &&
    partial.listingStatus !== undefined &&
    partial.listingLabel !== undefined &&
    partial.nicCode !== undefined &&
    partial.nicDivisionHint !== undefined &&
    partial.stateCode !== undefined &&
    partial.stateName !== undefined &&
    partial.rocOffice !== undefined &&
    partial.rocCategory !== undefined &&
    partial.isLegacyCode !== undefined &&
    partial.isFeb2026Split !== undefined &&
    partial.yearOfIncorporation !== undefined &&
    partial.companyTypeCode !== undefined &&
    partial.companyTypeLabel !== undefined &&
    partial.companyOwnership !== undefined &&
    partial.registrationNumber !== undefined
  ) {
    return {
      lineNumber,
      raw,
      normalized,
      wasNormalized,
      isDuplicate: false,
      entityKind: 'cin',
      isValid: true,
      decoded: {
        listingStatus: partial.listingStatus,
        listingLabel: partial.listingLabel,
        nicCode: partial.nicCode,
        nicDivisionHint: partial.nicDivisionHint,
        stateCode: partial.stateCode,
        stateName: partial.stateName,
        rocOffice: partial.rocOffice,
        rocCategory: partial.rocCategory,
        isLegacyCode: partial.isLegacyCode,
        isFeb2026Split: partial.isFeb2026Split,
        yearOfIncorporation: partial.yearOfIncorporation,
        companyTypeCode: partial.companyTypeCode,
        companyTypeLabel: partial.companyTypeLabel,
        companyOwnership: partial.companyOwnership,
        registrationNumber: partial.registrationNumber,
      },
      isAutoFixable: false,
      errors: [],
      warnings,
      searchIndex: buildSearchIndex(normalized, raw, 'cin', partial, [], warnings),
    };
  }

  const ocrCandidate = hasAnyOcrSwap
    ? `${listingChar}${nicCheck.fixedSegment}${rocSeg}${yearCheck.fixedSegment}${classSeg}${serialCheck.fixedSegment}`
    : undefined;

  return {
    lineNumber,
    raw,
    normalized,
    wasNormalized,
    isDuplicate: false,
    entityKind: 'cin',
    isValid: false,
    ...(Object.keys(partial).length > 0 ? { decoded: partial } : {}),
    ...(ocrCandidate && ocrCandidate !== normalized
      ? {
          suggestedFix: {
            fixedValue: ocrCandidate,
            reason: 'Replace OCR-swapped letter(s) with digits (verify manually)',
          },
        }
      : {}),
    isAutoFixable: false,
    errors,
    warnings,
    searchIndex: buildSearchIndex(normalized, raw, 'cin', partial, errors, warnings),
  };
}

function isLikelyLlpin(normalized: string): boolean {
  if (MISSING_HYPHEN_LLPIN_RE.test(normalized)) return true;
  if (LLPIN_OCR_NO_HYPHEN_RE.test(normalized)) return true;
  if (LLPIN_LIKE_WITH_HYPHEN_RE.test(normalized)) return true;
  return false;
}

function isLikelyHeaderOrUnrecognized(normalized: string): boolean {
  return normalized.length <= 5 && /^[A-Z\s/_-]+$/.test(normalized);
}

/**
 * Validate a single raw line into a strongly typed ParsedRow.
 * Guaranteed total: never throws on arbitrary Unicode or pathological strings.
 */
export function validateIdentifier(
  raw: string,
  lineNumber = 1,
  options?: ParseOptions,
): ParsedRow {
  const maxYear = options?.referenceYear ?? new Date().getFullYear();
  const sanitized = sanitizeLine(raw);

  if (sanitized.normalized.length === 0) {
    const errors: DiagnosticError[] = [
      {
        code: 'EMPTY_AFTER_SANITIZE',
        segment: 'Input',
        positions: 'Empty',
        message: 'Line is empty after removing quotes and invisible characters.',
        badRanges: [],
      },
    ];
    return {
      lineNumber,
      raw,
      normalized: '',
      wasNormalized: sanitized.wasNormalized,
      isDuplicate: false,
      entityKind: 'unknown',
      isValid: false,
      isAutoFixable: false,
      errors,
      warnings: [],
      searchIndex: buildSearchIndex('', raw, 'unknown', undefined, errors, []),
    };
  }

  if (isLikelyLlpin(sanitized.normalized)) {
    return parseLlpin(sanitized, lineNumber);
  }

  if (isLikelyHeaderOrUnrecognized(sanitized.normalized)) {
    const errors: DiagnosticError[] = [
      {
        code: 'UNRECOGNIZED_IDENTIFIER',
        segment: 'Format',
        positions: `Length ${sanitized.normalized.length}`,
        message: `Unrecognized text '${sanitized.normalized}' — looks like a header or note rather than a CIN or LLPIN.`,
        hint: 'Paste a 21-character CIN (e.g., U62013MH2023PTC411571) or an LLPIN (e.g., AAA-1234).',
        badRanges: [[0, sanitized.normalized.length]],
      },
    ];
    return {
      lineNumber,
      raw,
      normalized: sanitized.normalized,
      wasNormalized: sanitized.wasNormalized,
      isDuplicate: false,
      entityKind: 'unknown',
      isValid: false,
      isAutoFixable: false,
      errors,
      warnings: [],
      searchIndex: buildSearchIndex(
        sanitized.normalized,
        raw,
        'unknown',
        undefined,
        errors,
        [],
      ),
    };
  }

  return parseCin(sanitized, lineNumber, maxYear);
}
