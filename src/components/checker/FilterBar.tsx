'use client';

import { Search, X } from 'lucide-react';
import type { RefObject } from 'react';

import type { BatchSummary } from '@/src/core/cin-engine';
import { cn } from '@/src/lib/cn';
import type { FilterTab } from '@/src/store/useCheckerStore';

interface FilterBarProps {
  readonly activeTab: FilterTab;
  readonly searchQuery: string;
  readonly summary: BatchSummary;
  readonly searchRef: RefObject<HTMLInputElement | null>;
  readonly onTabChange: (tab: FilterTab) => void;
  readonly onSearchChange: (query: string) => void;
}

export function FilterBar({
  activeTab,
  searchQuery,
  summary,
  searchRef,
  onTabChange,
  onSearchChange,
}: FilterBarProps) {
  const tabs: readonly { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: summary.total },
    { id: 'valid', label: 'Valid', count: summary.valid },
    { id: 'invalid', label: 'Invalid', count: summary.invalid },
    { id: 'companies', label: 'Companies', count: summary.companies },
    { id: 'llps', label: 'LLPs', count: summary.llps },
  ];

  return (
    <div className="flex flex-col gap-2 border-b border-edge sm:flex-row sm:items-center sm:justify-between">
      <div
        className="calm-scroll flex items-center gap-1 overflow-x-auto"
        role="tablist"
        aria-label="Filter results"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal sm:min-h-10.5',
                isActive
                  ? 'border-ink text-ink'
                  : 'border-transparent text-ink-secondary hover:text-ink',
              )}
            >
              <span>{tab.label}</span>
              <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                {tab.count.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative pb-2 sm:w-56 sm:py-1.5">
        <Search
          className="pointer-events-none absolute left-2.5 top-3 h-3.5 w-3.5 text-ink-muted sm:top-3.5"
          aria-hidden="true"
        />
        <input
          ref={searchRef}
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search… (/)"
          aria-label="Search results"
          className="h-10 w-full rounded-lg border border-transparent bg-elevated pl-8 pr-8 text-xs text-ink placeholder:text-ink-muted focus:border-edge-strong focus:bg-canvas focus:outline-none focus:ring-2 focus:ring-teal/15 sm:h-9"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-1.5 top-2 inline-flex h-7 w-7 items-center justify-center rounded text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:top-3 sm:h-6 sm:w-6"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
