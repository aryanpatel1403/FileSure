'use client';

import { Upload } from 'lucide-react';
import type { RefObject } from 'react';
import { cn } from '@/src/lib/cn';

const SAMPLE_CHIPS = [
  { id: 'mixed', label: 'Mixed Batch' },
  { id: 'edges', label: 'Error Cases' },
  { id: 'large', label: '5,000 Rows' },
] as const;

export type SampleId = (typeof SAMPLE_CHIPS)[number]['id'];

interface BatchInputProps {
  readonly rawInput: string;
  readonly isEmpty: boolean;
  readonly isDraggingFile: boolean;
  readonly isProcessing: boolean;
  readonly progressPct: number;
  readonly ingestNotice: string | null;
  readonly textareaRef: RefObject<HTMLTextAreaElement | null>;
  readonly fileInputRef: RefObject<HTMLInputElement | null>;
  readonly onInputChange: (value: string) => void;
  readonly onLoadSample: (id: SampleId) => void;
  readonly onFileSelect: (file: File) => void;
  readonly onClear: () => void;
}

export function BatchInput({
  rawInput,
  isEmpty,
  isDraggingFile,
  isProcessing,
  progressPct,
  ingestNotice,
  textareaRef,
  fileInputRef,
  onInputChange,
  onLoadSample,
  onFileSelect,
  onClear,
}: BatchInputProps) {
  return (
    <div className="mt-5">
      <label htmlFor="batch-input" className="sr-only">
        Paste CINs and LLPINs, one per line
      </label>
      <div
        className={cn(
          'relative rounded-xl border transition-colors',
          isDraggingFile
            ? 'border-teal bg-teal-soft/40 ring-2 ring-teal/25'
            : 'border-edge bg-elevated focus-within:border-edge-strong focus-within:bg-canvas focus-within:ring-2 focus-within:ring-teal/15',
        )}
      >
        <textarea
          ref={textareaRef}
          id="batch-input"
          value={rawInput}
          onChange={(e) => onInputChange(e.target.value)}
          rows={isEmpty ? 5 : 4}
          spellCheck={false}
          autoCapitalize="characters"
          placeholder={
            'U62013MH2023PTC411571\nL17110MH1973PLC019786\nAAA-1234\n\nOr drop a .txt / .csv file here'
          }
          className="calm-scroll w-full resize-y bg-transparent px-4 py-3.5 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted/70 focus:outline-none sm:text-sm"
        />
        {isDraggingFile && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-teal-soft/85 text-sm font-medium text-teal backdrop-blur-xs">
            Drop .txt or .csv file to auto-detect CIN / LLPIN column
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.csv,text/plain,text/csv"
        className="hidden"
        aria-label="Upload CSV or TXT file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelect(file);
          e.target.value = '';
        }}
      />

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {SAMPLE_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => onLoadSample(chip.id)}
              className="inline-flex min-h-11 items-center rounded-full border border-edge bg-transparent px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-edge-strong hover:bg-subtle/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-8"
            >
              {chip.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-edge bg-transparent px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-edge-strong hover:bg-subtle/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-8"
          >
            <Upload className="h-3 w-3" aria-hidden="true" />
            Upload CSV/TXT
          </button>
        </div>

        {rawInput.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-medium text-ink-muted transition-colors hover:bg-subtle/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:min-h-8 sm:px-2.5"
          >
            Clear
          </button>
        )}
      </div>

      {ingestNotice && <p className="mt-2 text-xs text-teal">{ingestNotice}</p>}

      {isProcessing && (
        <div className="mt-3 space-y-1.5" role="status">
          <div className="flex items-center justify-between text-xs text-ink-secondary">
            <span>Validating in background Web Worker…</span>
            <span className="font-mono tabular-nums">{progressPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full rounded-full bg-teal transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
