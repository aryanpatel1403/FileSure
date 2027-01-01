'use client';

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type { SortingState } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowUpDown, ChevronRight, Copy, RotateCcw } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

import type { ParsedRow } from '@/src/core/cin-engine';
import { cn } from '@/src/lib/cn';

import { StatusBadge } from '../ui/StatusBadge';

import { CodeHighlighter } from './CodeHighlighter';
import { MobileCardList } from './MobileCardList';
import { getEntityLabel, getStateDisplay, getTypeDisplay, getYearValue } from './row-formatters';

interface VirtualizedTableProps {
  readonly rows: readonly ParsedRow[];
  readonly activeIndex: number;
  readonly onSelectRow: (row: ParsedRow, index: number) => void;
  readonly onCopyId: (text: string) => Promise<boolean>;
  readonly onResetFilters: () => void;
  readonly hasActiveFilter: boolean;
}

const columnHelper = createColumnHelper<ParsedRow>();
const GRID_TEMPLATE =
  '48px minmax(230px, 1.45fr) 88px 78px minmax(145px, 1fr) 62px minmax(180px, 1.2fr) 22px';

export function VirtualizedTable({
  rows,
  activeIndex,
  onSelectRow,
  onCopyId,
  onResetFilters,
  hasActiveFilter,
}: VirtualizedTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const desktopScrollRef = useRef<HTMLDivElement>(null);

  const columns = useMemo(
    () => [
      columnHelper.accessor('lineNumber', {
        header: '#',
        cell: (info) => (
          <span className="font-mono text-xs text-ink-muted tabular-nums">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('normalized', {
        header: 'Identifier',
        cell: (info) => {
          const row = info.row.original;
          return (
            <div className="flex min-w-0 items-center gap-1.5">
              <CodeHighlighter
                value={row.normalized || row.raw}
                errors={row.errors}
                className="truncate text-[13px] font-medium tracking-wide text-ink"
              />
              {row.isDuplicate && <StatusBadge variant="duplicate" label="DUP" />}
              {row.warnings.length > 0 && row.isValid && (
                <StatusBadge variant="warning" label="WARN" showIcon />
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void onCopyId(row.normalized || row.raw);
                }}
                aria-label={`Copy ${row.normalized || row.raw}`}
                title="Copy identifier"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-ink-muted opacity-0 transition-opacity hover:bg-subtle hover:text-ink group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        },
      }),
      columnHelper.accessor((row) => (row.isValid ? 1 : 0), {
        id: 'status',
        header: 'Status',
        cell: (info) => {
          const valid = info.row.original.isValid;
          return (
            <StatusBadge
              variant={valid ? 'valid' : 'invalid'}
              label={valid ? 'Valid' : 'Invalid'}
              showIcon
            />
          );
        },
      }),
      columnHelper.accessor((row) => getEntityLabel(row), {
        id: 'entity',
        header: 'Entity',
        cell: (info) => <span className="text-xs text-ink-secondary">{info.getValue()}</span>,
      }),
      columnHelper.accessor((row) => getStateDisplay(row), {
        id: 'state',
        header: 'State / RoC',
        cell: (info) => {
          const row = info.row.original;
          const isSplit = row.entityKind === 'cin' && row.decoded?.isFeb2026Split;
          const isLegacy = row.entityKind === 'cin' && row.decoded?.isLegacyCode;
          return (
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                className={cn(
                  'truncate text-xs',
                  row.entityKind === 'llpin' ? 'text-ink-muted' : 'text-ink',
                )}
              >
                {info.getValue()}
              </span>
              {isSplit && <StatusBadge variant="split" label="2026" className="text-[10px]" />}
              {isLegacy && <StatusBadge variant="legacy" label="Legacy" className="text-[10px]" />}
            </div>
          );
        },
      }),
      columnHelper.accessor((row) => getYearValue(row), {
        id: 'year',
        header: 'Year',
        cell: (info) => {
          const row = info.row.original;
          if (row.entityKind === 'llpin') {
            return <span className="font-mono text-xs text-ink-muted">N/A</span>;
          }
          const year = info.getValue();
          return (
            <span className="font-mono text-xs text-ink-secondary tabular-nums">
              {year > 0 ? year : '—'}
            </span>
          );
        },
      }),
      columnHelper.accessor(
        (row) => (row.isValid ? getTypeDisplay(row) : (row.errors[0]?.message ?? 'Invalid')),
        {
          id: 'details',
          header: 'Type / Diagnostics',
          cell: (info) => {
            const row = info.row.original;
            if (row.isValid) {
              return <span className="block truncate text-xs text-ink-secondary">{info.getValue()}</span>;
            }
            const firstErr = row.errors[0];
            return (
              <span className="block truncate text-xs font-medium text-error">
                {firstErr ? `${firstErr.positions}: ${firstErr.message}` : 'Invalid identifier'}
                {row.errors.length > 1 ? ` (+${row.errors.length - 1})` : ''}
              </span>
            );
          },
        },
      ),
    ],
    [onCopyId],
  );

  const tableData = useMemo(() => rows as ParsedRow[], [rows]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: tableData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const sortedRows = table.getRowModel().rows;

  const desktopVirtualizer = useVirtualizer({
    count: sortedRows.length,
    getScrollElement: () => desktopScrollRef.current,
    estimateSize: () => 52,
    overscan: 10,
  });

  if (rows.length === 0) {
    return (
      <div className="py-14 text-center">
        <p className="text-sm font-medium text-ink">No matching rows</p>
        <p className="mt-1 text-xs text-ink-muted">
          Try clearing your search or switching back to All.
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-edge px-3 text-xs font-medium text-ink transition-colors hover:bg-subtle/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-9"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset filters
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <div
          ref={desktopScrollRef}
          data-testid="desktop-virtual-scroll"
          className="calm-scroll max-h-145 overflow-auto"
        >
          <div role="table" aria-label="Decoded CIN and LLPIN results" className="min-w-205">
            <div
              role="rowgroup"
              className="sticky top-0 z-10 border-b border-edge bg-canvas/95 backdrop-blur-sm"
            >
              {table.getHeaderGroups().map((headerGroup) => (
                <div
                  key={headerGroup.id}
                  role="row"
                  className="grid items-center gap-2 px-1 py-2.5 text-[11px] font-medium uppercase tracking-wider text-ink-muted"
                  style={{ gridTemplateColumns: GRID_TEMPLATE }}
                >
                  {headerGroup.headers.map((header) => (
                    <div key={header.id} role="columnheader">
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <ArrowUpDown className="h-3 w-3 opacity-60" aria-hidden="true" />
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </div>
                  ))}
                  <div aria-hidden="true" />
                </div>
              ))}
            </div>

            <div
              role="rowgroup"
              style={{ height: `${desktopVirtualizer.getTotalSize()}px`, position: 'relative' }}
            >
              {desktopVirtualizer.getVirtualItems().map((virtualRow) => {
                const tableRow = sortedRows[virtualRow.index];
                if (!tableRow) return null;
                const original = tableRow.original;
                return (
                  <div
                    key={`${original.lineNumber}-${original.normalized}`}
                    role="row"
                    tabIndex={0}
                    onClick={() => onSelectRow(original, virtualRow.index)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectRow(original, virtualRow.index);
                      }
                    }}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: `${virtualRow.size}px`,
                      transform: `translateY(${virtualRow.start}px)`,
                      gridTemplateColumns: GRID_TEMPLATE,
                    }}
                    className={cn(
                      'group grid cursor-pointer items-center gap-2 border-b border-edge-soft px-1 transition-colors focus-visible:bg-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal',
                      virtualRow.index === activeIndex ? 'bg-elevated' : 'hover:bg-elevated/70',
                    )}
                  >
                    {tableRow.getVisibleCells().map((cell) => (
                      <div key={cell.id} role="cell" className="min-w-0">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    ))}
                    <div role="cell" className="text-right text-ink-muted">
                      <ChevronRight
                        className="inline h-4 w-4 opacity-40 transition-all group-hover:translate-x-0.5 group-hover:text-ink group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <MobileCardList rows={sortedRows} onSelectRow={onSelectRow} />
    </>
  );
}
