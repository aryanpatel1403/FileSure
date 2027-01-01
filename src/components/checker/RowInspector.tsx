'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, Check, Copy, Link2, Sparkles, Wrench, X } from 'lucide-react';
import { useState } from 'react';

import type { ParsedRow } from '@/src/core/cin-engine';

import { StatusBadge } from '../ui/StatusBadge';

import { CodeHighlighter } from './CodeHighlighter';
import { InspectorSegments } from './InspectorSegments';
import { getEntityLabel } from './row-formatters';

interface RowInspectorProps {
  readonly row: ParsedRow | null;
  readonly onClose: () => void;
  readonly onApplyFix: (lineNumber: number, replacement: string) => void;
  readonly onCopyText: (text: string, label: string) => Promise<boolean>;
}

export function RowInspector({ row, onClose, onApplyFix, onCopyText }: RowInspectorProps) {
  const [shareCopied, setShareCopied] = useState(false);

  const handleCopyShareLink = async () => {
    if (!row) return;
    const url = new URL(window.location.href);
    url.pathname = '/';
    url.search = `?code=${encodeURIComponent(row.normalized || row.raw.trim())}`;
    const ok = await onCopyText(url.toString(), 'Share link copied');
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    }
  };

  const suggestedFix = row?.suggestedFix;

  return (
    <Dialog.Root open={row !== null} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs" />
        <Dialog.Content className="calm-scroll fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] w-full flex-col overflow-y-auto rounded-t-2xl border-t border-edge bg-canvas p-5 text-ink focus:outline-none md:inset-y-0 md:left-auto md:right-0 md:h-full md:max-h-none md:w-115 md:rounded-none md:border-l md:border-t-0 md:p-6">
          {row && (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted tabular-nums">
                      Line {row.lineNumber}
                    </span>
                    <StatusBadge
                      variant={row.isValid ? 'valid' : 'invalid'}
                      label={row.isValid ? 'Valid format' : 'Invalid'}
                      showIcon
                    />
                    <span className="rounded-full border border-edge bg-elevated px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink-secondary">
                      {getEntityLabel(row)}
                    </span>
                    {row.isDuplicate && (
                      <StatusBadge variant="duplicate" label={`DUP · L${row.duplicateOfLine}`} />
                    )}
                  </div>

                  <Dialog.Title className="mt-2.5 break-all text-lg font-semibold tracking-tight text-ink sm:text-xl">
                    <CodeHighlighter value={row.normalized || row.raw} errors={row.errors} />
                  </Dialog.Title>
                  <Dialog.Description className="sr-only">
                    Segment-by-segment MCA validation breakdown and diagnostics for line{' '}
                    {row.lineNumber}.
                  </Dialog.Description>
                </div>

                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close inspector"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-edge text-ink-secondary hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-b border-edge-soft pb-4">
                <button
                  type="button"
                  onClick={() => void onCopyText(row.normalized || row.raw, 'Identifier copied')}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-edge bg-elevated px-3 text-xs font-medium text-ink hover:border-edge-strong hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy ID
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyShareLink()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-edge bg-elevated px-3 text-xs font-medium text-ink hover:border-edge-strong hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  {shareCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                      Share link copied
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy share link
                    </>
                  )}
                </button>
              </div>

              {suggestedFix && (
                <div className="mt-4 rounded-xl border border-amber-edge bg-amber-soft p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-ink">
                        {row.isAutoFixable ? (
                          <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {row.isAutoFixable
                          ? 'One-click structural fix'
                          : 'Suggested correction (verify manually)'}
                      </p>
                      <p className="mt-1 font-mono text-sm font-semibold text-ink">
                        {suggestedFix.fixedValue}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-secondary">{suggestedFix.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onApplyFix(row.lineNumber, suggestedFix.fixedValue)}
                      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-cta px-3 text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                    >
                      {row.isAutoFixable ? 'Apply fix' : 'Replace line'}
                    </button>
                  </div>
                </div>
              )}

              {row.warnings.length > 0 && (
                <section className="mt-4" aria-label="Semantic anomalies">
                  <h3 className="text-[11px] font-medium uppercase tracking-wider text-amber-ink">
                    {row.warnings.length} Advisory{' '}
                    {row.warnings.length === 1 ? 'Warning' : 'Warnings'}
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {row.warnings.map((warn, idx) => (
                      <li
                        key={`${warn.code}-${idx}`}
                        className="flex items-start gap-2 rounded-xl border border-amber-edge bg-amber-soft/70 p-3 text-xs text-ink"
                      >
                        <AlertTriangle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-ink"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="font-semibold">{warn.segment}:</strong> {warn.message}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {row.wasNormalized && (
                <div className="mt-4 rounded-xl border border-edge-soft bg-elevated p-3 text-xs">
                  <p className="font-medium text-ink-secondary">Cleaned from pasted input</p>
                  <p className="mt-1 break-all font-mono text-[11px] text-ink-muted">
                    Raw: {JSON.stringify(row.raw)}
                  </p>
                </div>
              )}

              {row.errors.length > 0 && (
                <section className="mt-5" aria-label="Validation diagnostics">
                  <h3 className="text-[11px] font-medium uppercase tracking-wider text-error">
                    {row.errors.length} {row.errors.length === 1 ? 'Issue Detected' : 'Issues Detected'}
                  </h3>
                  <ul className="mt-2.5 space-y-2.5">
                    {row.errors.map((err, idx) => (
                      <li
                        key={`${err.code}-${idx}`}
                        className="rounded-xl border border-error-edge bg-error-soft p-3.5 text-sm"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-semibold text-error">
                            {err.positions}
                          </span>
                          <span className="font-medium text-ink">{err.segment}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink">{err.message}</p>
                        {err.hint && (
                          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                            Hint: {err.hint}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <InspectorSegments row={row} />

              <p className="mt-6 border-t border-edge-soft pt-3 text-[11px] leading-relaxed text-ink-muted">
                Format validity does not confirm live MCA Master Data status.
              </p>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
