/// <reference lib="webworker" />

import {
  RULESET_VERSION,
  computeBatchSummary,
  sanitizeLine,
  validateIdentifier,
} from '../core/cin-engine';
import type { BatchParseResult, ParsedRow } from '../core/cin-engine';

const CHUNK_SIZE = 2_500;

export interface WorkerParseRequest {
  readonly type: 'parse';
  readonly jobId: number;
  readonly rawText: string;
  readonly referenceYear?: number;
}

export interface WorkerProgressMessage {
  readonly type: 'progress';
  readonly jobId: number;
  readonly pct: number;
  readonly processed: number;
  readonly total: number;
}

export interface WorkerCompleteMessage {
  readonly type: 'complete';
  readonly jobId: number;
  readonly result: BatchParseResult;
}

export interface WorkerErrorMessage {
  readonly type: 'error';
  readonly jobId: number;
  readonly message: string;
}

export type WorkerOutboundMessage =
  | WorkerProgressMessage
  | WorkerCompleteMessage
  | WorkerErrorMessage;

function processChunked(
  jobId: number,
  rawText: string,
  referenceYear: number | undefined,
): void {
  const start = performance.now();
  const rawLines = rawText.split(/\r?\n/);
  const totalLines = rawLines.length;
  const rows: ParsedRow[] = [];
  const firstSeenByNormalized = new Map<string, number>();
  let blankLinesSkipped = 0;

  for (let i = 0; i < totalLines; i++) {
    const rawLine = rawLines[i] ?? '';
    const lineNumber = i + 1;

    const precheck = sanitizeLine(rawLine);
    if (precheck.normalized.length === 0) {
      blankLinesSkipped++;
    } else {
      const parsed = validateIdentifier(
        rawLine,
        lineNumber,
        referenceYear !== undefined ? { referenceYear } : undefined,
      );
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

    if ((i + 1) % CHUNK_SIZE === 0 || i + 1 === totalLines) {
      const processed = i + 1;
      const pct = Math.min(100, Math.round((processed / Math.max(1, totalLines)) * 100));
      const msg: WorkerProgressMessage = {
        type: 'progress',
        jobId,
        pct,
        processed,
        total: totalLines,
      };
      self.postMessage(msg);
    }
  }

  const parseMs = Math.max(0, Math.round((performance.now() - start) * 100) / 100);
  const summary = computeBatchSummary(rows, blankLinesSkipped, parseMs);
  const completeMsg: WorkerCompleteMessage = {
    type: 'complete',
    jobId,
    result: {
      rulesetVersion: RULESET_VERSION,
      rows,
      summary,
    },
  };
  self.postMessage(completeMsg);
}

self.addEventListener('message', (event: MessageEvent<WorkerParseRequest>) => {
  const data = event.data;
  if (!data || data.type !== 'parse' || typeof data.jobId !== 'number') {
    return;
  }

  try {
    processChunked(data.jobId, data.rawText, data.referenceYear);
  } catch (err) {
    const errorMsg: WorkerErrorMessage = {
      type: 'error',
      jobId: data.jobId,
      message: err instanceof Error ? err.message : 'Unexpected Web Worker parse error',
    };
    self.postMessage(errorMsg);
  }
});
