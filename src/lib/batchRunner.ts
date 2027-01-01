import {
  RULESET_VERSION,
  computeBatchSummary,
  parseBatch,
  sanitizeLine,
  validateIdentifier,
} from '@/src/core/cin-engine';
import type { BatchParseResult, ParsedRow } from '@/src/core/cin-engine';
import type { WorkerOutboundMessage, WorkerParseRequest } from '@/src/workers/cin.worker';

export const WORKER_LINE_THRESHOLD = 1_000;
const FALLBACK_CHUNK_SIZE = 2_500;

export interface RunBatchCallbacks {
  readonly onProgress?: (pct: number, processed: number, total: number) => void;
  readonly onComplete: (result: BatchParseResult, engine: 'sync' | 'worker' | 'chunked-fallback') => void;
  readonly onError?: (message: string) => void;
}

function isValidWorkerMessage(data: unknown): data is WorkerOutboundMessage {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Record<string, unknown>;
  return (
    typeof candidate['jobId'] === 'number' &&
    (candidate['type'] === 'progress' ||
      candidate['type'] === 'complete' ||
      candidate['type'] === 'error')
  );
}

/**
 * Adaptive batch execution router:
 * - `< 1,000` non-empty lines → synchronous main-thread fast path (`< 5ms`)
 * - `>= 1,000` lines → dedicated Web Worker streaming `progress` chunks with `jobId` guard
 * - Graceful chunked main-thread fallback if Web Workers are unavailable or fail
 */
export class BatchRunner {
  private jobId = 0;
  private worker: Worker | null = null;
  private fallbackCancelToken = 0;

  public countNonEmptyLines(rawText: string): number {
    if (rawText.length === 0) return 0;
    const lines = rawText.split(/\r?\n/);
    let count = 0;
    for (let i = 0; i < lines.length; i++) {
      if ((lines[i] ?? '').trim().length > 0) count++;
    }
    return count;
  }

  public cancel(): void {
    this.jobId++;
    this.fallbackCancelToken++;
  }

  public dispose(): void {
    this.cancel();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  public run(rawText: string, callbacks: RunBatchCallbacks): { jobId: number; mode: 'sync' | 'worker' | 'chunked-fallback' } {
    const activeJobId = ++this.jobId;
    this.fallbackCancelToken++;

    const lineCount = this.countNonEmptyLines(rawText);

    // Fast path: empty or small batch runs synchronously with zero worker serialization cost
    if (lineCount === 0) {
      callbacks.onComplete(
        {
          rulesetVersion: RULESET_VERSION,
          rows: [],
          summary: {
            total: 0,
            valid: 0,
            invalid: 0,
            companies: 0,
            llps: 0,
            unknown: 0,
            listed: 0,
            unlisted: 0,
            duplicates: 0,
            withWarnings: 0,
            autoFixable: 0,
            blankLinesSkipped: 0,
            feb2026SplitCount: 0,
            legacyCodeCount: 0,
            parseMs: 0,
          },
        },
        'sync',
      );
      return { jobId: activeJobId, mode: 'sync' };
    }

    if (lineCount < WORKER_LINE_THRESHOLD) {
      const result = parseBatch(rawText);
      callbacks.onComplete(result, 'sync');
      return { jobId: activeJobId, mode: 'sync' };
    }

    // Attempt Web Worker offloading for >= 1,000 lines
    const workerInstance = this.ensureWorker();
    if (workerInstance) {
      workerInstance.onmessage = (event: MessageEvent<unknown>) => {
        if (!isValidWorkerMessage(event.data)) return;
        const msg = event.data;
        if (msg.jobId !== this.jobId) return; // Ignore stale job responses

        if (msg.type === 'progress') {
          callbacks.onProgress?.(msg.pct, msg.processed, msg.total);
        } else if (msg.type === 'complete') {
          callbacks.onComplete(msg.result, 'worker');
        } else {
          callbacks.onError?.(msg.message);
        }
      };

      workerInstance.onerror = () => {
        if (activeJobId !== this.jobId) return;
        // Terminate broken worker and fall back smoothly to chunked main thread
        workerInstance.terminate();
        this.worker = null;
        this.runChunkedFallback(activeJobId, rawText, callbacks);
      };

      const request: WorkerParseRequest = {
        type: 'parse',
        jobId: activeJobId,
        rawText,
        referenceYear: new Date().getFullYear(),
      };
      workerInstance.postMessage(request);
      return { jobId: activeJobId, mode: 'worker' };
    }

    // Graceful fallback when Web Workers are unavailable
    this.runChunkedFallback(activeJobId, rawText, callbacks);
    return { jobId: activeJobId, mode: 'chunked-fallback' };
  }

  private ensureWorker(): Worker | null {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') {
      return null;
    }
    if (this.worker) return this.worker;
    try {
      this.worker = new Worker(new URL('../workers/cin.worker.ts', import.meta.url));
      return this.worker;
    } catch {
      return null;
    }
  }

  private runChunkedFallback(
    activeJobId: number,
    rawText: string,
    callbacks: RunBatchCallbacks,
  ): void {
    const cancelToken = this.fallbackCancelToken;
    const rawLines = rawText.split(/\r?\n/);
    const totalLines = rawLines.length;
    const rows: ParsedRow[] = [];
    const firstSeenByNormalized = new Map<string, number>();
    let blankLinesSkipped = 0;
    let cursor = 0;
    const start = performance.now();

    const step = () => {
      if (activeJobId !== this.jobId || cancelToken !== this.fallbackCancelToken) {
        return;
      }

      const end = Math.min(cursor + FALLBACK_CHUNK_SIZE, totalLines);
      for (let i = cursor; i < end; i++) {
        const rawLine = rawLines[i] ?? '';
        const lineNumber = i + 1;
        const precheck = sanitizeLine(rawLine);
        if (precheck.normalized.length === 0) {
          blankLinesSkipped++;
        } else {
          const parsed = validateIdentifier(rawLine, lineNumber);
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
      }

      cursor = end;
      const pct = Math.min(100, Math.round((cursor / Math.max(1, totalLines)) * 100));
      callbacks.onProgress?.(pct, cursor, totalLines);

      if (cursor < totalLines) {
        window.setTimeout(step, 0);
      } else {
        const parseMs = Math.max(0, Math.round((performance.now() - start) * 100) / 100);
        const summary = computeBatchSummary(rows, blankLinesSkipped, parseMs);
        callbacks.onComplete(
          { rulesetVersion: RULESET_VERSION, rows, summary },
          'chunked-fallback',
        );
      }
    };

    window.setTimeout(step, 0);
  }
}
