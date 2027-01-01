import type { Metadata } from 'next';

import { StatesTable } from '@/src/components/reference/StatesTable';

export const metadata: Metadata = {
  title: 'State & RoC Codes (47) — FileSure',
  description:
    'Searchable directory of all 47 valid Indian MCA State/UT & Registrar of Companies (RoC) codes for CIN positions 7–8, including the Feb 2026 S.O. 4850(E) split.',
};

export default function StatesPage() {
  return (
    <div className="mx-auto w-full max-w-260 space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">
            State &amp; RoC Codes
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
            All 47 valid 2-letter codes for CIN positions 7–8 — covering legacy pairs
            (OR/OD, TG/TS, UR/UT), regional RoCs (PN, TZ), and the Feb 2026 split (DC, UW, MR, ME, WR).
          </p>
        </div>
        <span className="shrink-0 font-mono text-xs text-ink-muted tabular-nums">
          47 MCA codes
        </span>
      </div>

      <StatesTable />
    </div>
  );
}
