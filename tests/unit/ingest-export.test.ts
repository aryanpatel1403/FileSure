import { describe, expect, it } from 'vitest';

import { RULESET_VERSION, parseBatch } from '../../src/core/cin-engine';
import {
  escapeCsvCell,
  exportRowsToCsv,
  neutralizeFormulaCell,
} from '../../src/core/export/csvExporter';
import { MAX_UPLOAD_BYTES, parseCsvLine, parseUploadedText } from '../../src/core/ingest/fileParser';

describe('Smart CSV & TXT ingest engine', () => {
  it('auto-detects CIN column by header in multi-column CSV', () => {
    const csv = [
      'Company Name,CIN,City',
      '"Acme, Pvt Ltd",U62013MH2023PTC411571,Mumbai',
      'Beta Corp,L17110MH1973PLC019786,Pune',
      'Gamma LLP,AAA-1234,Bengaluru',
    ].join('\n');

    const result = parseUploadedText(csv, 'clients.csv', csv.length);
    expect(result.isCsv).toBe(true);
    expect(result.detectedColumn).toBe('CIN');
    expect(result.rowCount).toBe(3);
    expect(result.text.split('\n')).toEqual([
      'U62013MH2023PTC411571',
      'L17110MH1973PLC019786',
      'AAA-1234',
    ]);
  });

  it('auto-detects CIN/LLPIN column by pattern density when header is ambiguous', () => {
    const csv = [
      'Ref,Identifier_Col,Notes',
      '1,U62013MH2023PTC411571,active',
      '2,L17110MH1973PLC019786,listed',
      '3,AAA-1234,llp',
    ].join('\n');

    const result = parseUploadedText(csv, 'export.csv', csv.length);
    expect(result.detectedColumnIndex).toBe(1);
    expect(result.rowCount).toBe(3);
  });

  it('handles quoted CSV fields with escaped quotes', () => {
    expect(parseCsvLine('"Hello ""World""",U62013MH2023PTC411571,"Pune, MH"')).toEqual([
      'Hello "World"',
      'U62013MH2023PTC411571',
      'Pune, MH',
    ]);
  });

  it('warns on files exceeding 10 MB safety guardrail', () => {
    const result = parseUploadedText('U62013MH2023PTC411571', 'huge.txt', MAX_UPLOAD_BYTES + 1024);
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.warnings[0]).toContain('10 MB');
  });
});

describe('Hardened CSV exporter (CWE-1236 + UTF-8 BOM)', () => {
  it('neutralizes formula injection characters', () => {
    expect(neutralizeFormulaCell('=CMD("calc")')).toBe("'=CMD(\"calc\")");
    expect(neutralizeFormulaCell('+123')).toBe("'+123");
    expect(neutralizeFormulaCell('-SUM(A1:A2)')).toBe("'-SUM(A1:A2)");
    expect(neutralizeFormulaCell('@RISK')).toBe("'@RISK");
    expect(neutralizeFormulaCell('\tTAB')).toBe("'\tTAB");
    expect(neutralizeFormulaCell('U62013MH2023PTC411571')).toBe('U62013MH2023PTC411571');
  });

  it('escapes commas and double quotes per RFC-4180', () => {
    expect(escapeCsvCell('=1+1, "test"')).toBe('"\'=1+1, ""test"""');
  });

  it('exports UTF-8 BOM, ruleset_version, and neutralized payloads', () => {
    const parsed = parseBatch('U62013MH2023PTC411571\n=HYPERLINK("http://evil")', {
      referenceYear: 2027,
    });
    const csv = exportRowsToCsv(parsed.rows, parsed.rulesetVersion);

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('ruleset_version');
    expect(csv).toContain(RULESET_VERSION);
    expect(csv).toContain('"\'=HYPERLINK(""http://evil"")"');
  });
});
