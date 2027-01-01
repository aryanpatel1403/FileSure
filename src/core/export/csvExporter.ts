import { RULESET_VERSION } from '../cin-engine/lookups';
import type { ParsedRow } from '../cin-engine/types';

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

/**
 * Neutralize spreadsheet formula injection (CWE-1236) by prefixing leading
 * `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote `'`.
 */
export function neutralizeFormulaCell(value: string): string {
  if (FORMULA_TRIGGER_RE.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * RFC-4180 CSV escaping with formula-injection neutralization.
 */
export function escapeCsvCell(value: string): string {
  const safe = neutralizeFormulaCell(value);
  if (safe.includes(',') || safe.includes('"') || safe.includes('\n') || safe.includes('\r')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

const CSV_HEADERS = [
  'line_number',
  'raw_input',
  'normalized_id',
  'status',
  'entity_kind',
  'listing_status',
  'nic_code',
  'state_code',
  'state_name',
  'roc_office',
  'year_of_incorporation',
  'company_type_code',
  'company_type_label',
  'registration_number',
  'is_duplicate',
  'duplicate_of_line',
  'errors',
  'warnings',
  'suggested_fix',
  'ruleset_version',
] as const;

/**
 * Export parsed rows to an Excel-friendly RFC-4180 CSV string with UTF-8 BOM
 * (`\uFEFF`), formula-injection protection, and `ruleset_version` auditability.
 */
export function exportRowsToCsv(
  rows: readonly ParsedRow[],
  rulesetVersion: string = RULESET_VERSION,
): string {
  const lines: string[] = [CSV_HEADERS.join(',')];

  for (const row of rows) {
    const isCin = row.entityKind === 'cin';
    const decoded = isCin ? row.decoded : undefined;

    const cells: string[] = [
      String(row.lineNumber),
      row.raw,
      row.normalized,
      row.isValid ? 'VALID' : 'INVALID',
      row.entityKind.toUpperCase(),
      row.entityKind === 'llpin' ? 'N/A' : (decoded?.listingLabel ?? ''),
      decoded?.nicCode ?? '',
      decoded?.stateCode ?? '',
      row.entityKind === 'llpin' ? 'Not encoded in LLPIN' : (decoded?.stateName ?? ''),
      decoded?.rocOffice ?? '',
      row.entityKind === 'llpin'
        ? 'N/A'
        : decoded?.yearOfIncorporation !== undefined
          ? String(decoded.yearOfIncorporation)
          : '',
      decoded?.companyTypeCode ?? '',
      decoded?.companyTypeLabel ?? '',
      decoded?.registrationNumber ?? '',
      row.isDuplicate ? 'YES' : 'NO',
      row.duplicateOfLine !== undefined ? String(row.duplicateOfLine) : '',
      row.errors.map((e) => `${e.positions}: ${e.message}`).join(' | '),
      row.warnings.map((w) => w.message).join(' | '),
      row.suggestedFix?.fixedValue ?? '',
      rulesetVersion,
    ];

    lines.push(cells.map(escapeCsvCell).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
