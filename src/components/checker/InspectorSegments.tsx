import { CIN_SEGMENTS_META } from '@/src/core/cin-engine';
import type { ParsedRow } from '@/src/core/cin-engine';
import { cn } from '@/src/lib/cn';

import { StatusBadge } from '../ui/StatusBadge';

interface InspectorSegmentsProps {
  readonly row: ParsedRow;
}

export function InspectorSegments({ row }: InspectorSegmentsProps) {
  if (row.entityKind === 'llpin') {
    return (
      <section className="mt-5" aria-label="LLPIN metadata">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          LLPIN Decoded Fields
        </h3>
        <dl className="mt-2.5 divide-y divide-edge-soft rounded-xl border border-edge-soft bg-elevated px-3.5 text-xs">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink-secondary">Entity Type</dt>
            <dd className="font-medium text-ink">Limited Liability Partnership (LLP)</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink-secondary">Listing Status</dt>
            <dd className="text-ink-muted">Not encoded in LLPIN</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink-secondary">State / RoC</dt>
            <dd className="text-ink-muted">Not encoded in LLPIN</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink-secondary">Year of Incorporation</dt>
            <dd className="text-ink-muted">Not encoded in LLPIN</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink-secondary">Company Class</dt>
            <dd className="text-ink-muted">Not encoded in LLPIN</dd>
          </div>
        </dl>
      </section>
    );
  }

  if (row.entityKind !== 'cin' || row.normalized.length !== 21) {
    return null;
  }

  return (
    <section className="mt-5" aria-label="Segment breakdown">
      <h3 className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
        6-Segment Breakdown
      </h3>
      <div className="mt-2.5 space-y-2">
        {CIN_SEGMENTS_META.map((seg) => {
          const value = row.normalized.slice(seg.sliceStart, seg.sliceEnd);
          const segError = row.errors.find((e) =>
            e.badRanges.some(([s, end]) => s < seg.sliceEnd && end > seg.sliceStart),
          );
          let decodedText = seg.rule;
          if (row.decoded) {
            if (seg.id === 'listing' && row.decoded.listingLabel) {
              decodedText = row.decoded.listingLabel;
            } else if (seg.id === 'nic' && row.decoded.nicDivisionHint) {
              decodedText = `NIC hint: ${row.decoded.nicDivisionHint}`;
            } else if (seg.id === 'state' && row.decoded.stateName) {
              decodedText = `${row.decoded.stateName} — ${row.decoded.rocOffice}`;
            } else if (seg.id === 'year' && row.decoded.yearOfIncorporation !== undefined) {
              decodedText = `Incorporated ${row.decoded.yearOfIncorporation}`;
            } else if (seg.id === 'class' && row.decoded.companyTypeLabel) {
              decodedText = row.decoded.companyTypeLabel;
            } else if (seg.id === 'serial' && row.decoded.registrationNumber) {
              decodedText = `RoC serial #${row.decoded.registrationNumber}`;
            }
          }
          return (
            <div
              key={seg.id}
              className={cn(
                'rounded-xl border p-3',
                segError ? 'border-error-edge bg-error-soft/60' : 'border-edge-soft bg-elevated',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-ink-muted">{seg.positions}</span>
                  <span className="text-xs font-medium text-ink">{seg.label}</span>
                </div>
                <span
                  className={cn(
                    'rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums',
                    segError
                      ? 'border-error-edge bg-canvas text-error'
                      : 'border-edge bg-canvas text-ink',
                  )}
                >
                  {value}
                </span>
              </div>
              <p className={cn('mt-1 text-xs', segError ? 'text-error' : 'text-ink-secondary')}>
                {segError ? segError.message : decodedText}
              </p>
              {!segError && seg.id === 'state' && row.decoded?.isFeb2026Split && (
                <StatusBadge
                  variant="split"
                  label="Feb 2026 RoC Split (S.O. 4850(E))"
                  className="mt-1.5 rounded text-[10px]"
                />
              )}
              {!segError && seg.id === 'state' && row.decoded?.isLegacyCode && (
                <StatusBadge
                  variant="legacy"
                  label="Legacy MCA Code"
                  className="mt-1.5 rounded text-[10px]"
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
