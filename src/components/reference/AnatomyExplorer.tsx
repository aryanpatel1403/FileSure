'use client';

import { Info } from 'lucide-react';
import { useState } from 'react';

import { CIN_SEGMENTS_META, FILESURE_CIN } from '@/src/core/cin-engine';
import { cn } from '@/src/lib/cn';

const SEGMENT_TONES = [
  'border-amber-edge bg-amber-soft text-amber-ink',
  'border-edge-strong bg-elevated text-ink',
  'border-teal-edge bg-teal-soft text-teal',
  'border-edge-strong bg-elevated text-ink',
  'border-info-edge bg-info-soft text-info',
  'border-edge-strong bg-elevated text-ink',
] as const;

export function AnatomyExplorer({ sampleCin = FILESURE_CIN }: { readonly sampleCin?: string }) {
  const [selectedIndex, setSelectedIndex] = useState<number>(2);
  const activeSegment = CIN_SEGMENTS_META[selectedIndex] ?? CIN_SEGMENTS_META[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="CIN segments">
        {CIN_SEGMENTS_META.map((seg, idx) => {
          const slice = sampleCin.slice(seg.sliceStart, seg.sliceEnd);
          const isActive = idx === selectedIndex;
          const tone = SEGMENT_TONES[idx] ?? SEGMENT_TONES[1];
          return (
            <button
              key={seg.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedIndex(idx)}
              className={cn(
                'flex min-h-14 flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal',
                isActive
                  ? `${tone} ring-2 ring-teal/30`
                  : 'border-edge bg-elevated text-ink hover:border-edge-strong',
              )}
            >
              <span className="font-mono text-[15px] font-semibold tracking-wider tabular-nums sm:text-base">
                {slice}
              </span>
              <span
                className={cn(
                  'mt-0.5 text-[10px] font-medium uppercase tracking-wider',
                  isActive ? 'opacity-90' : 'text-ink-muted',
                )}
              >
                {seg.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {activeSegment && (
        <div role="tabpanel" className="rounded-xl border border-edge-soft bg-elevated p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md border border-edge bg-canvas px-2 py-0.5 font-mono text-[11px] font-medium text-ink">
              {activeSegment.positions}
            </span>
            <h3 className="text-sm font-semibold text-ink">{activeSegment.label}</h3>
            <span className="rounded-md bg-teal-soft px-2 py-0.5 text-[11px] font-medium text-teal">
              {activeSegment.rule}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{activeSegment.detail}</p>
        </div>
      )}

      <p className="flex items-start gap-1.5 text-xs text-ink-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" aria-hidden="true" />
        <span>
          <strong className="text-ink-secondary">LLPINs</strong> (e.g.{' '}
          <code className="font-mono text-[11px] text-ink">AAA-1234</code>) follow the LLP Act,
          2008 and do <em>not</em> encode listing status, state, incorporation year, or company
          class.
        </span>
      </p>
    </div>
  );
}
