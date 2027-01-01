import { COMPANY_TYPE_LIST } from '@/src/core/cin-engine';

export function CompanyTypesGrid() {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {COMPANY_TYPE_LIST.map((cls) => (
        <article
          key={cls.code}
          className="flex flex-col rounded-xl border border-edge-soft bg-elevated p-4 transition-colors hover:border-edge-strong"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md border border-edge bg-canvas px-2 py-0.5 font-mono text-xs font-semibold text-teal">
              {cls.code}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              {cls.ownership}
            </span>
          </div>
          <h2 className="mt-3 text-sm font-semibold tracking-tight text-ink">{cls.label}</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{cls.description}</p>
        </article>
      ))}
    </div>
  );
}
