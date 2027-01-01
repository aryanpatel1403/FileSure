import type { ParsedRow } from '@/src/core/cin-engine';

export function getEntityLabel(row: ParsedRow): string {
  if (row.entityKind === 'cin') return 'Company';
  if (row.entityKind === 'llpin') return 'LLP';
  return 'Unknown';
}

export function getStateDisplay(row: ParsedRow): string {
  if (row.entityKind === 'llpin') return 'Not encoded';
  if (row.entityKind === 'cin' && row.decoded?.stateName) {
    return `${row.decoded.stateName} (${row.decoded.stateCode})`;
  }
  return '—';
}

export function getYearValue(row: ParsedRow): number {
  if (row.entityKind === 'cin' && row.decoded?.yearOfIncorporation !== undefined) {
    return row.decoded.yearOfIncorporation;
  }
  return -1;
}

export function getTypeDisplay(row: ParsedRow): string {
  if (row.entityKind === 'llpin') return 'LLP';
  if (row.entityKind === 'cin' && row.decoded?.companyTypeCode) {
    return row.decoded.companyTypeLabel
      ? `${row.decoded.companyTypeCode} · ${row.decoded.companyTypeLabel}`
      : row.decoded.companyTypeCode;
  }
  return '—';
}
