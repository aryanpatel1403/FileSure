'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  EDGE_CASES_SAMPLE_BATCH,
  MIXED_SAMPLE_BATCH,
  applyAllAutoFixes,
  generateLargeSampleBatch,
  replaceLineInBatch,
} from '@/src/core/cin-engine';
import { exportRowsToCsv } from '@/src/core/export/csvExporter';
import { parseUploadedText } from '@/src/core/ingest/fileParser';
import { BatchRunner } from '@/src/lib/batchRunner';
import { useCheckerStore } from '@/src/store/useCheckerStore';

import { ErrorBoundary } from '../ui/ErrorBoundary';

import { BatchInput } from './BatchInput';
import type { SampleId } from './BatchInput';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';
import { KpiStrip } from './KpiStrip';
import { RowInspector } from './RowInspector';
import { VirtualizedTable } from './VirtualizedTable';

function CheckerWorkspaceInner() {
  const searchParams = useSearchParams();
  const deepLinkedCode = searchParams.get('code')?.trim() ?? '';

  // Atomic Zustand selectors
  const rawInput = useCheckerStore((s) => s.rawInput);
  const rulesetVersion = useCheckerStore((s) => s.rulesetVersion);
  const rows = useCheckerStore((s) => s.rows);
  const summary = useCheckerStore((s) => s.summary);
  const activeTab = useCheckerStore((s) => s.activeTab);
  const searchQuery = useCheckerStore((s) => s.searchQuery);
  const selectedLine = useCheckerStore((s) => s.selectedLine);
  const isProcessing = useCheckerStore((s) => s.isProcessing);
  const progressPct = useCheckerStore((s) => s.progressPct);
  const executionMode = useCheckerStore((s) => s.executionMode);
  const ingestNotice = useCheckerStore((s) => s.ingestNotice);

  const setRawInput = useCheckerStore((s) => s.setRawInput);
  const setParseResult = useCheckerStore((s) => s.setParseResult);
  const setProcessing = useCheckerStore((s) => s.setProcessing);
  const setActiveTab = useCheckerStore((s) => s.setActiveTab);
  const setSearchQuery = useCheckerStore((s) => s.setSearchQuery);
  const setSelectedLine = useCheckerStore((s) => s.setSelectedLine);
  const setIngestNotice = useCheckerStore((s) => s.setIngestNotice);
  const resetStore = useCheckerStore((s) => s.reset);

  const deferredSearch = useDeferredValue(searchQuery);
  const [activeRowIndex, setActiveRowIndex] = useState(-1);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [copiedValid, setCopiedValid] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const runnerRef = useRef<BatchRunner | null>(null);
  const deepLinkAppliedRef = useRef(false);

  const runBatch = useCallback(
    (text: string) => {
      if (!runnerRef.current) runnerRef.current = new BatchRunner();
      if (runnerRef.current.countNonEmptyLines(text) >= 1_000) setProcessing(true, 0);

      runnerRef.current.run(text, {
        onProgress: (pct) => setProcessing(true, pct),
        onComplete: (result, mode) => setParseResult(result, mode),
        onError: (msg) => {
          setProcessing(false, 0);
          toast.error(`Batch parse error: ${msg}`);
        },
      });
    },
    [setParseResult, setProcessing],
  );

  useEffect(() => {
    if (!deepLinkAppliedRef.current && deepLinkedCode.length > 0) {
      deepLinkAppliedRef.current = true;
      setRawInput(deepLinkedCode);
      setSelectedLine(1);
      runBatch(deepLinkedCode);
    }
    return () => {
      runnerRef.current?.dispose();
    };
  }, [deepLinkedCode, runBatch, setRawInput, setSelectedLine]);

  const filteredRows = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (activeTab === 'all' && q.length === 0) return rows;
    return rows.filter((row) => {
      if (activeTab === 'valid' && !row.isValid) return false;
      if (activeTab === 'invalid' && row.isValid) return false;
      if (activeTab === 'companies' && row.entityKind !== 'cin') return false;
      if (activeTab === 'llps' && row.entityKind !== 'llpin') return false;
      return q.length === 0 || row.searchIndex.includes(q);
    });
  }, [rows, activeTab, deferredSearch]);

  const inspectedRow = useMemo(
    () => (selectedLine === null ? null : (rows.find((r) => r.lineNumber === selectedLine) ?? null)),
    [rows, selectedLine],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable === true;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v' && !inEditable) {
        textareaRef.current?.focus();
        return;
      }
      if (inspectedRow !== null) return;
      if (!inEditable && event.key === '/') {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (!inEditable && filteredRows.length > 0) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setActiveRowIndex((prev) => Math.min(filteredRows.length - 1, prev + 1));
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          setActiveRowIndex((prev) => Math.max(0, prev - 1));
        } else if (event.key === 'Enter' && activeRowIndex >= 0) {
          const targetRow = filteredRows[activeRowIndex];
          if (targetRow) {
            event.preventDefault();
            setSelectedLine(targetRow.lineNumber);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filteredRows, activeRowIndex, inspectedRow, setSelectedLine]);

  const copyText = useCallback(async (text: string, label: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
      return true;
    } catch {
      toast.error('Clipboard blocked — select text manually');
      return false;
    }
  }, []);

  const handleFileIngest = async (file: File) => {
    if (!/\.(txt|csv)$/i.test(file.name)) {
      toast.error('Please drop a .txt or .csv file');
      return;
    }
    try {
      const parsed = parseUploadedText(await file.text(), file.name, file.size);
      setRawInput(parsed.text);
      setActiveTab('all');
      setSearchQuery('');
      setSelectedLine(null);
      setActiveRowIndex(-1);
      parsed.warnings.forEach((w) => toast.warning(w));
      const notice = parsed.detectedColumn
        ? `Extracted ${parsed.rowCount.toLocaleString()} rows from "${parsed.detectedColumn}" in ${file.name}`
        : `Loaded ${parsed.rowCount.toLocaleString()} lines from ${file.name}`;
      setIngestNotice(notice);
      toast.success(notice);
      runBatch(parsed.text);
    } catch {
      toast.error(`Failed to read ${file.name}`);
    }
  };

  const handleLoadSample = (id: SampleId) => {
    setActiveTab('all');
    setSearchQuery('');
    setSelectedLine(null);
    setActiveRowIndex(-1);
    setIngestNotice(null);
    const text =
      id === 'mixed'
        ? MIXED_SAMPLE_BATCH
        : id === 'edges'
          ? EDGE_CASES_SAMPLE_BATCH
          : generateLargeSampleBatch(5_000);
    setRawInput(text);
    runBatch(text);
    toast.success(
      id === 'mixed'
        ? 'Loaded mixed sample batch (18 entries)'
        : id === 'edges'
          ? 'Loaded error & dirty-input edge cases'
          : 'Loaded 5,000-row stress test',
    );
  };

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    const blob = new Blob([exportRowsToCsv(rows, rulesetVersion)], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `filesure-cin-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length.toLocaleString()} rows to CSV`);
  };

  const handleCopyValid = async () => {
    const ids = rows.filter((r) => r.isValid).map((r) => r.normalized);
    if (ids.length === 0) return;
    if (await copyText(ids.join('\n'), `Copied ${ids.length.toLocaleString()} valid entries`)) {
      setCopiedValid(true);
      window.setTimeout(() => setCopiedValid(false), 1800);
    }
  };

  const handleClear = () => {
    runnerRef.current?.cancel();
    resetStore();
    setActiveRowIndex(-1);
    textareaRef.current?.focus();
    if (window.location.search.includes('code=')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const isEmpty = summary.total === 0 && !isProcessing && rawInput.trim().length === 0;

  return (
    <div
      className="mx-auto w-full max-w-260 px-4 py-6 sm:px-8 sm:py-8"
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDraggingFile) setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDraggingFile(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const file = e.dataTransfer.files[0];
        if (file) void handleFileIngest(file);
      }}
    >
      <div className="sr-only" aria-live="polite">
        {isProcessing
          ? `Validating batch ${progressPct}%`
          : summary.total > 0
            ? `Parsed ${summary.total} entries: ${summary.valid} valid, ${summary.invalid} invalid.`
            : ''}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">
          CIN &amp; LLPIN Checker
        </h1>
        <p className="hidden items-center gap-1.5 text-xs text-ink-muted sm:inline-flex">
          <kbd className="inline-flex items-center rounded-md border border-amber-edge bg-amber-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-ink">
            Ctrl
          </kbd>
          <span>+</span>
          <kbd className="inline-flex items-center rounded-md border border-amber-edge bg-amber-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-ink">
            V
          </kbd>
          <span className="ml-0.5">to paste</span>
        </p>
      </div>

      <BatchInput
        rawInput={rawInput}
        isEmpty={isEmpty}
        isDraggingFile={isDraggingFile}
        isProcessing={isProcessing}
        progressPct={progressPct}
        ingestNotice={ingestNotice}
        textareaRef={textareaRef}
        fileInputRef={fileInputRef}
        onInputChange={(next) => {
          setRawInput(next);
          setActiveRowIndex(-1);
          setIngestNotice(null);
          runBatch(next);
        }}
        onLoadSample={handleLoadSample}
        onFileSelect={(file) => void handleFileIngest(file)}
        onClear={handleClear}
      />

      {isEmpty ? (
        <EmptyState />
      ) : (
        <section aria-label="Decoded results" className="mt-8">
          <KpiStrip
            summary={summary}
            rowCount={rows.length}
            executionMode={executionMode}
            copiedValid={copiedValid}
            onFixAll={() => {
              const { text, fixedCount } = applyAllAutoFixes(rawInput, rows);
              if (fixedCount === 0) return;
              setRawInput(text);
              runBatch(text);
              toast.success(`Applied ${fixedCount} safe auto-fix${fixedCount === 1 ? '' : 'es'}`);
            }}
            onExportCsv={handleExportCsv}
            onCopyInvalid={() => {
              const ids = rows.filter((r) => !r.isValid).map((r) => r.normalized || r.raw);
              if (ids.length > 0) void copyText(ids.join('\n'), `Copied ${ids.length} invalid`);
            }}
            onCopyValid={() => void handleCopyValid()}
          />

          <FilterBar
            activeTab={activeTab}
            searchQuery={searchQuery}
            summary={summary}
            searchRef={searchRef}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setActiveRowIndex(-1);
            }}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setActiveRowIndex(-1);
            }}
          />

          <VirtualizedTable
            rows={filteredRows}
            activeIndex={activeRowIndex}
            onSelectRow={(row, index) => {
              setActiveRowIndex(index);
              setSelectedLine(row.lineNumber);
            }}
            onCopyId={(text) => copyText(text, `Copied ${text}`)}
            onResetFilters={() => {
              setActiveTab('all');
              setSearchQuery('');
            }}
            hasActiveFilter={activeTab !== 'all' || searchQuery.trim().length > 0}
          />
        </section>
      )}

      <RowInspector
        row={inspectedRow}
        onClose={() => setSelectedLine(null)}
        onApplyFix={(line, replacement) => {
          const updated = replaceLineInBatch(rawInput, line, replacement);
          setRawInput(updated);
          runBatch(updated);
          toast.success(`Line ${line} updated to ${replacement}`);
        }}
        onCopyText={copyText}
      />
    </div>
  );
}

export function CheckerWorkspace() {
  return (
    <ErrorBoundary>
      <CheckerWorkspaceInner />
    </ErrorBoundary>
  );
}
