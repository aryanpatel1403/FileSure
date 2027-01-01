'use client';

import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ROC_CODE_LIST } from '@/src/core/cin-engine';
import type { RocCategory } from '@/src/core/cin-engine';
import { cn } from '@/src/lib/cn';

import { StatusBadge } from '../ui/StatusBadge';

type RocFilter = 'all' | 'feb-2026-split' | 'legacy' | 'regional';

function renderCategoryBadge(category: RocCategory) {
  if (category === 'feb-2026-split') return <StatusBadge variant="split" label="Feb 2026 Split" className="rounded text-[10px]" />;
  if (category === 'legacy') return <StatusBadge variant="legacy" label="Legacy" className="rounded text-[10px]" />;
  if (category === 'regional') return <StatusBadge variant="regional" label="Regional RoC" className="rounded text-[10px]" />;
  if (category === 'current') return <StatusBadge variant="current" label="Current" className="rounded text-[10px]" />;
  return <span className="text-[11px] text-ink-muted">Standard</span>;
}

export function StatesTable() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<RocFilter>('all');

  const filteredRocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROC_CODE_LIST.filter((roc) => {
      if (filter !== 'all' && roc.category !== filter) return false;
      if (!q) return true;
      return (
        roc.code.toLowerCase().includes(q) ||
        roc.state.toLowerCase().includes(q) ||
        roc.rocOffice.toLowerCase().includes(q) ||
        (roc.note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, filter]);

  const filterTabs: readonly { id: RocFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: ROC_CODE_LIST.length },
    {
      id: 'feb-2026-split',
      label: 'Feb 2026 Split',
      count: ROC_CODE_LIST.filter((r) => r.category === 'feb-2026-split').length,
    },
    {
      id: 'legacy',
      label: 'Legacy Pairs',
      count: ROC_CODE_LIST.filter((r) => r.category === 'legacy').length,
    },
    {
      id: 'regional',
      label: 'Regional RoCs',
      count: ROC_CODE_LIST.filter((r) => r.category === 'regional').length,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 border-b border-edge sm:flex-row sm:items-center sm:justify-between">
        <div
          className="calm-scroll flex items-center gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Filter RoC codes"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal sm:min-h-10.5',
                  active
                    ? 'border-ink text-ink'
                    : 'border-transparent text-ink-secondary hover:text-ink',
                )}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative pb-2 sm:w-64 sm:py-1.5">
          <Search
            className="pointer-events-none absolute left-2.5 top-3 h-3.5 w-3.5 text-ink-muted sm:top-3.5"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search code, state, or RoC…"
            aria-label="Search MCA State and RoC codes"
            className="h-10 w-full rounded-lg border border-transparent bg-elevated pl-8 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-edge-strong focus:bg-canvas focus:outline-none focus:ring-2 focus:ring-teal/15 sm:h-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear RoC search"
              className="absolute right-1.5 top-2 inline-flex h-7 w-7 items-center justify-center rounded text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:top-3 sm:h-6 sm:w-6"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="calm-scroll hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-edge text-[11px] font-medium uppercase tracking-wider text-ink-muted">
              <th className="w-20 py-2.5 pr-3 font-medium">Code</th>
              <th className="py-2.5 pr-3 font-medium">State / UT</th>
              <th className="py-2.5 pr-3 font-medium">RoC Jurisdiction</th>
              <th className="w-32 py-2.5 pr-3 font-medium">Category</th>
              <th className="py-2.5 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-edge-soft">
            {filteredRocs.map((roc) => (
              <tr key={roc.code} className="hover:bg-elevated/60">
                <td className="py-3 pr-3">
                  <span className="inline-flex rounded-md border border-edge bg-elevated px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                    {roc.code}
                  </span>
                </td>
                <td className="py-3 pr-3 text-xs font-medium text-ink">{roc.state}</td>
                <td className="py-3 pr-3 text-xs text-ink-secondary">{roc.rocOffice}</td>
                <td className="py-3 pr-3">{renderCategoryBadge(roc.category)}</td>
                <td className="py-3 text-xs text-ink-muted">{roc.note ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:hidden">
        {filteredRocs.map((roc) => (
          <li key={roc.code} className="rounded-xl border border-edge bg-canvas p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex rounded-md border border-edge bg-elevated px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                {roc.code}
              </span>
              {renderCategoryBadge(roc.category)}
            </div>
            <p className="mt-2 text-sm font-medium text-ink">{roc.state}</p>
            <p className="text-xs text-ink-secondary">{roc.rocOffice}</p>
            {roc.note && <p className="mt-1 text-[11px] text-ink-muted">{roc.note}</p>}
          </li>
        ))}
      </ul>

      {filteredRocs.length === 0 && (
        <p className="py-10 text-center text-xs text-ink-secondary">
          No RoC codes matched “{query}”.
        </p>
      )}
    </div>
  );
}
