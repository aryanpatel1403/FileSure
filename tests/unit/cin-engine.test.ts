import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import {
  COMPANY_TYPE_LIST,
  EDGE_CASES_SAMPLE_BATCH,
  FILESURE_CIN,
  MIN_INCORP_YEAR,
  MIXED_SAMPLE_BATCH,
  REFERENCE_DATASET_VERSION,
  ROC_CODE_LIST,
  RULESET_VERSION,
  SAMPLE_LISTED_CIN,
  applyAllAutoFixes,
  generateLargeSampleBatch,
  parseBatch,
  replaceLineInBatch,
  sanitizeLine,
  validateIdentifier,
} from '../../src/core/cin-engine';

const REF_YEAR = 2027;

describe('Engine versioning & lookup tables', () => {
  it('exports RULESET_VERSION and REFERENCE_DATASET_VERSION', () => {
    expect(RULESET_VERSION).toBe('2026.02-mca-so4850e');
    expect(REFERENCE_DATASET_VERSION).toContain('roc47-cls12');
  });

  it('contains exactly 47 valid State/UT & RoC codes', () => {
    expect(ROC_CODE_LIST).toHaveLength(47);
    expect(new Set(ROC_CODE_LIST.map((r) => r.code)).size).toBe(47);
  });

  it('includes all 5 Feb 2026 RoC split codes', () => {
    const splitCodes = ROC_CODE_LIST.filter((r) => r.category === 'feb-2026-split')
      .map((r) => r.code)
      .sort();
    expect(splitCodes).toEqual(['DC', 'ME', 'MR', 'UW', 'WR']);
  });

  it('contains exactly 12 MCA company type codes', () => {
    expect(COMPANY_TYPE_LIST).toHaveLength(12);
    expect(COMPANY_TYPE_LIST.map((c) => c.code).sort()).toEqual([
      'FLC',
      'FTC',
      'GAP',
      'GAT',
      'GOI',
      'NPL',
      'OPC',
      'PLC',
      'PTC',
      'SGC',
      'ULL',
      'ULT',
    ]);
  });
});

describe('CIN validation, semantic warnings & auto-fixes', () => {
  it('decodes FileSure real CIN accurately with precomputed searchIndex', () => {
    const row = validateIdentifier(FILESURE_CIN, 1, { referenceYear: REF_YEAR });
    expect(row.entityKind).toBe('cin');
    expect(row.isValid).toBe(true);
    expect(row.warnings).toHaveLength(0);
    expect(row.searchIndex).toContain('maharashtra');
    expect(row.searchIndex).toContain('u62013mh2023ptc411571');
    if (row.entityKind === 'cin' && row.isValid) {
      expect(row.decoded.stateCode).toBe('MH');
      expect(row.decoded.yearOfIncorporation).toBe(2023);
      expect(row.decoded.companyTypeCode).toBe('PTC');
    }
  });

  it('validates all 47 RoC codes and emits legacy state code warnings', () => {
    for (const roc of ROC_CODE_LIST) {
      const row = validateIdentifier(`U62013${roc.code}2026PTC123456`, 1, {
        referenceYear: REF_YEAR,
      });
      expect(row.isValid, `Expected ${roc.code} to be valid`).toBe(true);
      if (roc.code === 'OR' || roc.code === 'TG' || roc.code === 'UR') {
        expect(row.warnings.some((w) => w.code === 'LEGACY_STATE_CODE')).toBe(true);
      }
    }
  });

  it('validates all 12 company classes', () => {
    for (const cls of COMPANY_TYPE_LIST) {
      const row = validateIdentifier(`U62013MH2024${cls.code}654321`, 1, {
        referenceYear: REF_YEAR,
      });
      expect(row.isValid, `Expected ${cls.code} to be valid`).toBe(true);
    }
  });

  it('emits non-blocking semantic warnings for L+PTC/OPC and OPC < 2013', () => {
    const listedPtc = validateIdentifier('L62013MH2023PTC411571', 1, { referenceYear: REF_YEAR });
    expect(listedPtc.isValid).toBe(true);
    expect(listedPtc.warnings.some((w) => w.code === 'LISTED_NON_PUBLIC_CLASS')).toBe(true);

    const listedOpc = validateIdentifier('L62013MH2023OPC411571', 1, { referenceYear: REF_YEAR });
    expect(listedOpc.isValid).toBe(true);
    expect(listedOpc.warnings.some((w) => w.code === 'LISTED_NON_PUBLIC_CLASS')).toBe(true);

    const oldOpc = validateIdentifier('U62013MH2010OPC411571', 1, { referenceYear: REF_YEAR });
    expect(oldOpc.isValid).toBe(true);
    expect(oldOpc.warnings.some((w) => w.code === 'OPC_PRE_2013_ACT')).toBe(true);
  });

  it('enforces dynamic incorporation year bounds without hardcoding', () => {
    expect(
      validateIdentifier(`U62013MH${MIN_INCORP_YEAR}PTC000001`, 1, { referenceYear: REF_YEAR }).isValid,
    ).toBe(true);
    expect(
      validateIdentifier(`U62013MH${MIN_INCORP_YEAR - 1}PTC000001`, 1, { referenceYear: REF_YEAR })
        .isValid,
    ).toBe(false);
    expect(
      validateIdentifier('U62013MH2030PTC000001', 1, { referenceYear: 2030 }).isValid,
    ).toBe(true);
    expect(
      validateIdentifier('U62013MH2031PTC000001', 1, { referenceYear: 2030 }).isValid,
    ).toBe(false);
  });

  it('reports all broken segments simultaneously with 1-based positions and badRanges', () => {
    const row = validateIdentifier('X17110ZZ2099XYZ01978A', 1, { referenceYear: REF_YEAR });
    expect(row.isValid).toBe(false);
    expect(row.errors.map((e) => e.code)).toEqual([
      'INVALID_LISTING_STATUS',
      'INVALID_STATE_ROC_CODE',
      'INVALID_INCORP_YEAR',
      'INVALID_COMPANY_TYPE',
      'INVALID_REGISTRATION_NO',
    ]);
  });

  it('detects OCR O/0 and l/1 swaps without silently passing', () => {
    const oSwap = validateIdentifier('U62O13MH2023PTC411571', 1, { referenceYear: REF_YEAR });
    expect(oSwap.isValid).toBe(false);
    expect(oSwap.isAutoFixable).toBe(false);
    expect(oSwap.suggestedFix?.fixedValue).toBe(FILESURE_CIN);

    const lSwap = validateIdentifier('U62l13MH2023PTC411571', 1, { referenceYear: REF_YEAR });
    expect(lSwap.isValid).toBe(false);
    expect(lSwap.suggestedFix?.fixedValue).toBe('U62113MH2023PTC411571');
  });

  it('marks internal whitespace inside 21-char CIN as safely auto-fixable', () => {
    const wsRow = validateIdentifier('L17110 MH1973PLC019786', 1, { referenceYear: REF_YEAR });
    expect(wsRow.isValid).toBe(false);
    expect(wsRow.isAutoFixable).toBe(true);
    expect(wsRow.suggestedFix?.fixedValue).toBe(SAMPLE_LISTED_CIN);
  });
});

describe('LLPIN, applyAllAutoFixes & dirty input', () => {
  it('validates canonical LLPIN and detects missing hyphen with auto-fix', () => {
    expect(validateIdentifier('AAA-1234', 1).isValid).toBe(true);

    const missing = validateIdentifier('AAC1234', 2);
    expect(missing.isValid).toBe(false);
    expect(missing.isAutoFixable).toBe(true);
    expect(missing.suggestedFix?.fixedValue).toBe('AAC-1234');
  });

  it('applies all safe auto-fixes in one batch without touching OCR-only hints', () => {
    const input = ['AAC1234', 'L17110 MH1973PLC019786', 'U62O13MH2023PTC411571'].join('\n');
    const parsed = parseBatch(input, { referenceYear: REF_YEAR });
    expect(parsed.summary.autoFixable).toBe(2);

    const { text, fixedCount } = applyAllAutoFixes(input, parsed.rows);
    expect(fixedCount).toBe(2);
    expect(text).toBe(['AAC-1234', 'L17110MH1973PLC019786', 'U62O13MH2023PTC411571'].join('\n'));
  });

  it('preserves line endings in replaceLineInBatch and tracks duplicates', () => {
    expect(replaceLineInBatch('AAA-1234\r\nAAC1234', 2, 'AAC-1234')).toBe(
      'AAA-1234\r\nAAC-1234',
    );
    const cleaned = sanitizeLine('\uFEFF\u200B "u62013mh2023ptc411571", ;');
    expect(cleaned.normalized).toBe(FILESURE_CIN);
    expect(cleaned.wasNormalized).toBe(true);

    const mixed = parseBatch(MIXED_SAMPLE_BATCH, { referenceYear: REF_YEAR });
    expect(mixed.rulesetVersion).toBe(RULESET_VERSION);
    expect(mixed.summary.duplicates).toBe(1);
    expect(mixed.summary.feb2026SplitCount).toBe(5);
    expect(mixed.summary.legacyCodeCount).toBe(3);

    const edges = parseBatch(EDGE_CASES_SAMPLE_BATCH, { referenceYear: REF_YEAR });
    expect(edges.summary.unknown).toBe(1);
  });
});

describe('Performance benchmark (10,000 mixed lines)', () => {
  it('parses 10,000 mixed lines in under 150ms', () => {
    const batch10k = generateLargeSampleBatch(10_000, REF_YEAR);
    const start = performance.now();
    const result = parseBatch(batch10k, { referenceYear: REF_YEAR });
    const elapsedMs = performance.now() - start;

    expect(result.summary.total).toBe(10_000);
    expect(elapsedMs).toBeLessThan(150);
  });
});

describe('Property-based invariants (fast-check)', () => {
  const digitChar = fc.integer({ min: 0, max: 9 }).map(String);
  const digits = (n: number) =>
    fc.array(digitChar, { minLength: n, maxLength: n }).map((a) => a.join(''));
  const rocArb = fc.constantFrom(...ROC_CODE_LIST);
  const classArb = fc.constantFrom(...COMPANY_TYPE_LIST);
  const listingArb = fc.constantFrom<'L' | 'U'>('L', 'U');
  const yearArb = fc.integer({ min: MIN_INCORP_YEAR, max: REF_YEAR });

  it('never throws on arbitrary Unicode and keeps badRanges strictly in bounds', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 64 }), (raw) => {
        const row = validateIdentifier(raw, 1, { referenceYear: REF_YEAR });
        expect(typeof row.isValid).toBe('boolean');
        for (const err of row.errors) {
          for (const [start, end] of err.badRanges) {
            expect(start).toBeGreaterThanOrEqual(0);
            expect(end).toBeGreaterThanOrEqual(start);
            expect(end).toBeLessThanOrEqual(row.normalized.length);
          }
        }
      }),
      { numRuns: 300 },
    );
  });

  it('round-trips every synthetically valid CIN', () => {
    fc.assert(
      fc.property(
        listingArb,
        digits(5),
        rocArb,
        yearArb,
        classArb,
        digits(6),
        (listing, nic, roc, year, cls, serial) => {
          const cin = `${listing}${nic}${roc.code}${year}${cls.code}${serial}`;
          const row = validateIdentifier(cin, 1, { referenceYear: REF_YEAR });
          expect(row.isValid).toBe(true);
          if (row.entityKind === 'cin' && row.isValid) {
            expect(row.decoded.listingStatus).toBe(listing);
            expect(row.decoded.stateCode).toBe(roc.code);
            expect(row.decoded.yearOfIncorporation).toBe(year);
            expect(row.decoded.companyTypeCode).toBe(cls.code);
          }
        },
      ),
      { numRuns: 250 },
    );
  });
});
