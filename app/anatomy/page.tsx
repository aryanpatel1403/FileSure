import type { Metadata } from 'next';

import { AnatomyExplorer } from '@/src/components/reference/AnatomyExplorer';
import { FILESURE_CIN } from '@/src/core/cin-engine';

export const metadata: Metadata = {
  title: 'CIN & LLPIN Anatomy — FileSure',
  description:
    'Interactive breakdown of India’s 21-character Corporate Identity Number (CIN) and LLPIN format, compared against FCRN, GSTIN, and PAN.',
};

const ID_COMPARISON = [
  {
    name: 'CIN',
    length: '21 chars',
    example: FILESURE_CIN,
    authority: 'MCA (Companies Act, 2013)',
    encodes: 'Listing, NIC, State/RoC, Year, Class, Serial',
  },
  {
    name: 'LLPIN',
    length: 'AAA-1234',
    example: 'AAA-1234',
    authority: 'MCA (LLP Act, 2008)',
    encodes: 'Sequential ID only (no state, year, or class)',
  },
  {
    name: 'FCRN',
    length: '6 chars',
    example: 'F01234',
    authority: 'MCA (Foreign Companies)',
    encodes: 'Foreign company registered in India',
  },
  {
    name: 'GSTIN',
    length: '15 chars',
    example: '27AAAAA0000A1Z5',
    authority: 'GSTN / CBIC',
    encodes: 'State TIN, PAN, entity count, check digit',
  },
  {
    name: 'PAN',
    length: '10 chars',
    example: 'AAAAA0000A',
    authority: 'Income Tax Dept.',
    encodes: 'Entity type (4th char) & holder surname initial',
  },
] as const;

const LLPIN_SEGMENTS = [
  { pos: 'Pos 1–3', value: 'AAA', rule: '3 uppercase letters (A–Z)', note: 'Sequential alphabetic prefix issued by MCA' },
  { pos: 'Pos 4', value: '-', rule: 'Mandatory hyphen', note: 'Missing hyphen (e.g. AAC1234) is auto-detected with a 1-click fix' },
  { pos: 'Pos 5–8', value: '1234', rule: '4 ASCII digits (0–9)', note: 'Sequential numeric serial allotted to the LLP' },
] as const;

export default function AnatomyPage() {
  return (
    <div className="mx-auto w-full max-w-260 space-y-10 px-4 py-6 sm:px-8 sm:py-8">
      <div className="border-b border-edge pb-5">
        <h1 className="text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]">
          CIN &amp; LLPIN Anatomy
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
          Click any segment below to inspect India’s 21-character CIN format using FileSure’s real
          CIN (<span className="font-mono text-xs text-ink">{FILESURE_CIN}</span>).
        </p>
      </div>

      {/* Interactive 6-segment CIN Explorer */}
      <section aria-labelledby="cin-segments-heading" className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
          Companies Act, 2013 s. 7(3)
        </p>
        <h2
          id="cin-segments-heading"
          className="text-lg font-semibold tracking-tight text-ink"
        >
          6-Segment CIN Explorer
        </h2>
        <div className="pt-1">
          <AnatomyExplorer sampleCin={FILESURE_CIN} />
        </div>
      </section>

      {/* LLPIN Breakdown */}
      <section
        aria-labelledby="llpin-heading"
        className="space-y-4 border-t border-edge pt-8"
      >
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            LLP Act, 2008
          </p>
          <h2 id="llpin-heading" className="mt-0.5 text-lg font-semibold tracking-tight text-ink">
            LLPIN Format Breakdown
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Unlike CINs, LLPINs use a simple sequential identifier (<span className="font-mono text-xs text-ink">AAA-1234</span>) and do not encode listing status, state, incorporation year, or company class.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {LLPIN_SEGMENTS.map((seg) => (
            <div key={seg.pos} className="rounded-xl border border-edge-soft bg-elevated p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-ink-muted">{seg.pos}</span>
                <span className="rounded-md border border-edge bg-canvas px-2 py-0.5 font-mono text-xs font-semibold text-teal">
                  {seg.value}
                </span>
              </div>
              <p className="mt-2.5 text-sm font-medium text-ink">{seg.rule}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{seg.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Identifier Comparison Table */}
      <section
        aria-labelledby="compare-heading"
        className="space-y-4 border-t border-edge pt-8"
      >
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Quick Comparison
          </p>
          <h2
            id="compare-heading"
            className="mt-0.5 text-lg font-semibold tracking-tight text-ink"
          >
            CIN vs. LLPIN, FCRN, GSTIN &amp; PAN
          </h2>
        </div>

        <div className="calm-scroll overflow-x-auto">
          <table className="w-full min-w-160 border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-edge text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                <th className="py-2.5 pr-3 font-medium">ID Type</th>
                <th className="py-2.5 pr-3 font-medium">Format</th>
                <th className="py-2.5 pr-3 font-medium">Example</th>
                <th className="py-2.5 pr-3 font-medium">Authority</th>
                <th className="py-2.5 font-medium">What It Encodes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edge-soft">
              {ID_COMPARISON.map((item) => (
                <tr key={item.name}>
                  <td className="py-3 pr-3 font-semibold text-ink">{item.name}</td>
                  <td className="py-3 pr-3 font-mono text-xs text-ink-secondary">{item.length}</td>
                  <td className="py-3 pr-3 font-mono text-xs text-ink tabular-nums">
                    {item.example}
                  </td>
                  <td className="py-3 pr-3 text-xs text-ink-secondary">{item.authority}</td>
                  <td className="py-3 text-xs text-ink-secondary">{item.encodes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
