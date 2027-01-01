import { create } from 'zustand';

import { RULESET_VERSION } from '@/src/core/cin-engine';
import type { BatchParseResult, BatchSummary, ParsedRow } from '@/src/core/cin-engine';

export type FilterTab = 'all' | 'valid' | 'invalid' | 'companies' | 'llps';

const EMPTY_SUMMARY: BatchSummary = {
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
};

interface CheckerState {
  rawInput: string;
  rulesetVersion: string;
  rows: readonly ParsedRow[];
  summary: BatchSummary;
  activeTab: FilterTab;
  searchQuery: string;
  selectedLine: number | null;
  isProcessing: boolean;
  progressPct: number;
  executionMode: 'sync' | 'worker' | 'chunked-fallback';
  ingestNotice: string | null;

  setRawInput: (rawInput: string) => void;
  setParseResult: (
    result: BatchParseResult,
    mode: 'sync' | 'worker' | 'chunked-fallback',
  ) => void;
  setProcessing: (isProcessing: boolean, progressPct?: number) => void;
  setActiveTab: (activeTab: FilterTab) => void;
  setSearchQuery: (searchQuery: string) => void;
  setSelectedLine: (selectedLine: number | null) => void;
  setIngestNotice: (ingestNotice: string | null) => void;
  reset: () => void;
}

/**
 * Zustand v5 store — keeps parsed `rows` by immutable reference (zero persistence
 * to localStorage). Consumers must subscribe with atomic selectors only.
 */
export const useCheckerStore = create<CheckerState>((set) => ({
  rawInput: '',
  rulesetVersion: RULESET_VERSION,
  rows: [],
  summary: EMPTY_SUMMARY,
  activeTab: 'all',
  searchQuery: '',
  selectedLine: null,
  isProcessing: false,
  progressPct: 0,
  executionMode: 'sync',
  ingestNotice: null,

  setRawInput: (rawInput) => set({ rawInput }),
  setParseResult: (result, executionMode) =>
    set({
      rulesetVersion: result.rulesetVersion,
      rows: result.rows,
      summary: result.summary,
      isProcessing: false,
      progressPct: 100,
      executionMode,
    }),
  setProcessing: (isProcessing, progressPct = 0) => set({ isProcessing, progressPct }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedLine: (selectedLine) => set({ selectedLine }),
  setIngestNotice: (ingestNotice) => set({ ingestNotice }),
  reset: () =>
    set({
      rawInput: '',
      rulesetVersion: RULESET_VERSION,
      rows: [],
      summary: EMPTY_SUMMARY,
      activeTab: 'all',
      searchQuery: '',
      selectedLine: null,
      isProcessing: false,
      progressPct: 0,
      executionMode: 'sync',
      ingestNotice: null,
    }),
}));
