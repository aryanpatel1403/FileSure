import type { Metadata } from 'next';

import { CompanyTypesGrid } from '@/src/components/reference/CompanyTypesGrid';

export const metadata: Metadata = {
  title: 'Company Types (12) — FileSure',
  description:
    'Complete guide to all 12 MCA company type and ownership class codes used in CIN positions 13–15 (PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL, ULT).',
};

export default function TypesPage() {
  return (
    <div className="mx-auto w-full max-w-260 space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-col gap-2 border-b border-edge pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">
            Company Types
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
            All 12 official MCA ownership and liability class codes appearing in positions 13–15 of
            every 21-character Indian CIN.
          </p>
        </div>
        <span className="shrink-0 font-mono text-xs text-ink-muted tabular-nums">
          12 classes
        </span>
      </div>

      <CompanyTypesGrid />
    </div>
  );
}
