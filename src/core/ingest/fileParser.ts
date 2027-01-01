export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_UPLOAD_LINES = 100_000;

export interface ParsedFileIngest {
  readonly text: string;
  readonly detectedColumn: string | null;
  readonly detectedColumnIndex: number | null;
  readonly rowCount: number;
  readonly isCsv: boolean;
  readonly warnings: readonly string[];
}

const CIN_LIKE_RE = /^[LU][0-9OI]{5}[A-Z]{2}[0-9OI]{4}[A-Z]{3}[0-9OI]{6}$/i;
const LLPIN_LIKE_RE = /^[A-Z]{3}-?[0-9OI]{4}$/i;
const HEADER_MATCH_RE = /^(cin|llpin|cin[\s/_-]*llpin|corporate[\s_-]*id|cin[\s_-]*no|cin[\s_-]*number|llpin[\s_-]*no|llp[\s_-]*id|identifier)$/i;

/**
 * RFC-4180 aware single-row CSV parser handling quotes and escaped double quotes.
 */
export function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i] ?? '';
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  cells.push(current.trim());
  return cells;
}

function cleanProbeValue(value: string): string {
  return value.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').replace(/^["']+|["']+$/g, '').trim();
}

function matchesIdentifierPattern(value: string): boolean {
  const cleaned = cleanProbeValue(value);
  return CIN_LIKE_RE.test(cleaned) || LLPIN_LIKE_RE.test(cleaned);
}

/**
 * Smart `.txt` and `.csv` ingest engine (pure TypeScript, zero DOM dependencies).
 * For multi-column CSVs, inspects the first 20 rows to auto-detect the CIN/LLPIN column
 * by header match or pattern density, with size & line guardrails.
 */
export function parseUploadedText(
  rawText: string,
  fileName: string,
  byteSize?: number,
): ParsedFileIngest {
  const warnings: string[] = [];

  if (byteSize !== undefined && byteSize > MAX_UPLOAD_BYTES) {
    warnings.push(
      `File exceeds the 10 MB safety limit (${(byteSize / (1024 * 1024)).toFixed(1)} MB). Consider splitting into smaller batches.`,
    );
  }

  const normalizedNewlines = rawText.replace(/^\uFEFF/, '');
  const rawLines = normalizedNewlines.split(/\r?\n/);

  let limitedLines = rawLines;
  if (rawLines.length > MAX_UPLOAD_LINES) {
    warnings.push(
      `File contains ${rawLines.length.toLocaleString()} lines — truncated to first ${MAX_UPLOAD_LINES.toLocaleString()} lines to keep the browser responsive.`,
    );
    limitedLines = rawLines.slice(0, MAX_UPLOAD_LINES);
  }

  const nonEmptyLines = limitedLines.filter((l) => l.trim().length > 0);
  const lowerName = fileName.toLowerCase();
  const sampleForCsv = nonEmptyLines.slice(0, 20);
  const hasCommasInSample = sampleForCsv.some((l) => l.includes(','));
  const isCsv = lowerName.endsWith('.csv') && hasCommasInSample;

  // Treat plain .txt or single-column .csv directly
  if (!isCsv) {
    return {
      text: limitedLines.join('\n'),
      detectedColumn: null,
      detectedColumnIndex: null,
      rowCount: nonEmptyLines.length,
      isCsv: false,
      warnings,
    };
  }

  const parsedSample = sampleForCsv.map(parseCsvLine);
  const maxCols = Math.max(0, ...parsedSample.map((row) => row.length));

  if (maxCols <= 1) {
    const firstRow = parsedSample[0]?.[0] ?? '';
    const hasHeader = HEADER_MATCH_RE.test(cleanProbeValue(firstRow));
    const linesToUse = hasHeader ? nonEmptyLines.slice(1) : nonEmptyLines;
    return {
      text: linesToUse.map((l) => parseCsvLine(l)[0] ?? '').join('\n'),
      detectedColumn: hasHeader ? cleanProbeValue(firstRow) : null,
      detectedColumnIndex: 0,
      rowCount: linesToUse.length,
      isCsv: true,
      warnings,
    };
  }

  // Score each column across the first 20 rows by header match + pattern density
  const headerRow = parsedSample[0] ?? [];
  let bestIndex = 0;
  let bestScore = -1;
  let headerDetected = false;

  for (let col = 0; col < maxCols; col++) {
    const headerVal = cleanProbeValue(headerRow[col] ?? '');
    const headerMatch = HEADER_MATCH_RE.test(headerVal);
    let patternHits = 0;

    for (let r = 0; r < parsedSample.length; r++) {
      const cell = parsedSample[r]?.[col] ?? '';
      if (matchesIdentifierPattern(cell)) {
        patternHits++;
      }
    }

    const score = patternHits * 10 + (headerMatch ? 50 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = col;
      headerDetected = headerMatch;
    }
  }

  const startRow = headerDetected || !matchesIdentifierPattern(headerRow[bestIndex] ?? '') ? 1 : 0;
  const extracted: string[] = [];

  for (let i = startRow; i < nonEmptyLines.length; i++) {
    const row = parseCsvLine(nonEmptyLines[i] ?? '');
    const cell = row[bestIndex] ?? '';
    if (cell.trim().length > 0) {
      extracted.push(cell);
    }
  }

  const detectedColumn = headerDetected
    ? cleanProbeValue(headerRow[bestIndex] ?? '')
    : `Column ${bestIndex + 1}`;

  return {
    text: extracted.join('\n'),
    detectedColumn,
    detectedColumnIndex: bestIndex,
    rowCount: extracted.length,
    isCsv: true,
    warnings,
  };
}
