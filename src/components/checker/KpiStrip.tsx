'use client';

import { Check, Copy, Download, Wrench } from 'lucide-react';

import type { BatchSummary } from '@/src/core/cin-engine';

interface KpiStripProps {
  readonly summary: BatchSummary;
  readonly rowCount: number;
  readonly executionMode: 'sync' | 'worker' | 'chunked-fallback';
  readonly copiedValid: boolean;
  readonly onFixAll: () => void;
  readonly onExportCsv: () => void;
  readonly onCopyInvalid: () => void;
  readonly onCopyValid: () => void;
}

export function KpiStrip({
  summary,
  rowCount,
  executionMode,
  copiedValid,
  onFixAll,
  onExportCsv,
  onCopyInvalid,
  onCopyValid,
}: KpiStripProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-edge pb-4">
      <dl className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        <div className="flex items-baseline gap-1.5">
          <dt className="text-ink-muted">Total</dt>
          <dd
            data-testid="kpi-total"
            className="font-mono text-sm font-semibold text-ink tabular-nums"
          >
            {summary.total.toLocaleString()}
          </dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="text-ink-muted">Valid</dt>
          <dd className="font-mono text-sm font-semibold text-teal tabular-nums">
            {summary.valid.toLocaleString()}
          </dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="text-ink-muted">Invalid</dt>
          <dd className="font-mono text-sm font-semibold text-error tabular-nums">
            {summary.invalid.toLocaleString()}
          </dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="text-ink-muted">Companies</dt>
          <dd className="font-mono text-sm font-medium text-ink tabular-nums">
            {summary.companies.toLocaleString()}
          </dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="text-ink-muted">LLPs</dt>
          <dd className="font-mono text-sm font-medium text-ink tabular-nums">
            {summary.llps.toLocaleString()}
          </dd>
        </div>
        <div className="flex items-baseline gap-1.5">
          <dt className="text-ink-muted">Duplicates</dt>
          <dd className="font-mono text-sm font-medium text-ink tabular-nums">
            {summary.duplicates.toLocaleString()}
          </dd>
        </div>
        {summary.parseMs > 0 && (
          <span className="hidden rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted tabular-nums xl:inline-flex">
            {summary.parseMs.toFixed(1)} ms · {executionMode}
          </span>
        )}
      </dl>

      <div className="flex flex-wrap items-center gap-1.5">
        {summary.autoFixable > 0 && (
          <button
            type="button"
            onClick={onFixAll}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-amber-edge bg-amber-soft px-2.5 text-xs font-semibold text-amber-ink transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-8.5"
          >
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            Fix All ({summary.autoFixable})
          </button>
        )}

        <button
          type="button"
          onClick={onExportCsv}
          disabled={rowCount === 0}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-edge bg-canvas px-2.5 text-xs font-medium text-ink transition-colors hover:border-edge-strong hover:bg-subtle disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-8.5"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          CSV
        </button>

        <button
          type="button"
          onClick={onCopyInvalid}
          disabled={summary.invalid === 0}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-edge bg-canvas px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:border-edge-strong hover:text-ink disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-8.5"
        >
          Copy Invalid
        </button>

        <button
          type="button"
          onClick={onCopyValid}
          disabled={summary.valid === 0}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-cta px-3 text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-8.5"
        >
          {copiedValid ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy Valid
            </>
          )}
        </button>
      </div>
    </div>
  );
}
