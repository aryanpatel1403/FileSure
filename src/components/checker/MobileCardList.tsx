'use client';

import type { Row } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ChevronRight } from 'lucide-react';
import { useRef } from 'react';

import type { ParsedRow } from '@/src/core/cin-engine';

import { StatusBadge } from '../ui/StatusBadge';

import { CodeHighlighter } from './CodeHighlighter';
import { getEntityLabel, getStateDisplay, getTypeDisplay } from './row-formatters';

interface MobileCardListProps {
  readonly rows: readonly Row<ParsedRow>[];
  readonly onSelectRow: (row: ParsedRow, index: number) => void;
}

export function MobileCardList({ rows, onSelectRow }: MobileCardListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 130,
    overscan: 8,
  });

  return (
    <div
      ref={scrollRef}
      data-testid="mobile-virtual-scroll"
      className="calm-scroll mt-3 max-h-150 overflow-y-auto md:hidden"
    >
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const tableRow = rows[virtualRow.index];
          if (!tableRow) return null;
          const row = tableRow.original;
          const firstErr = row.errors[0];

          return (
            <div
              key={`${row.lineNumber}-${row.normalized}`}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualRow.start}px)`,
              }}
              className="pb-2.5"
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => onSelectRow(row, virtualRow.index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRow(row, virtualRow.index);
                  }
                }}
                className="min-h-28 w-full cursor-pointer rounded-xl border border-edge bg-canvas p-3.5 text-left transition-colors active:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                        L{row.lineNumber}
                      </span>
                      <StatusBadge
                        variant={row.isValid ? 'valid' : 'invalid'}
                        label={row.isValid ? 'Valid' : 'Invalid'}
                        showIcon
                      />
                      <span className="text-[11px] font-medium text-ink-secondary">
                        {getEntityLabel(row)}
                      </span>
                      {row.isDuplicate && <StatusBadge variant="duplicate" label="DUP" />}
                      {row.warnings.length > 0 && row.isValid && (
                        <StatusBadge variant="warning" label="WARN" showIcon />
                      )}
                    </div>
                    <div className="mt-2 break-all text-[13px] font-semibold tracking-wide text-ink">
                      <CodeHighlighter value={row.normalized || row.raw} errors={row.errors} />
                    </div>
                  </div>
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                </div>

                {row.isValid ? (
                  <p className="mt-2 truncate text-xs text-ink-secondary">
                    {getStateDisplay(row)}
                    {row.entityKind === 'cin' && row.decoded?.yearOfIncorporation
                      ? ` · ${row.decoded.yearOfIncorporation}`
                      : ''}
                    {' · '}
                    {getTypeDisplay(row)}
                  </p>
                ) : (
                  <p className="mt-2 truncate text-xs font-medium text-error">
                    {firstErr ? `${firstErr.positions}: ${firstErr.message}` : 'Invalid identifier'}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
