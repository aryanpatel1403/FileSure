# FileSure CIN & LLPIN Checker — Agent Steering Contract

> **Current Version:** **V1 (Live Static Client-Side Core)** — see [ARCHITECTURE.md](ARCHITECTURE.md) for Mermaid flowcharts & layer diagrams.  
> **Next Milestone:** **V2 (Planned Live MCA Master Data Enrichment Blueprint)** — see [docs/adr/002-v2-live-mca-enrichment.md](docs/adr/002-v2-live-mca-enrichment.md).

---

## 1. Hard Architectural Invariants (Non-Negotiable)

1. **Pure Domain Core (`src/core/`):** Zero React, Next.js, DOM, `window`, `document`, or network imports across `cin-engine/`, `ingest/`, and `export/`. Export `RULESET_VERSION` (`2026.02-mca-so4850e`) and `REFERENCE_DATASET_VERSION`.
2. **Zero-Backend Static Export (`output: "export"`):** Static routes only (`/`, `/anatomy`, `/states`, `/types`). Shareable links use `/?code=<IDENTIFIER>` via `URLSearchParams`. Do NOT add `cacheComponents`, `partialPrefetching`, API routes, Server Actions, or TanStack Query in V1.
3. **Multi-Segment Diagnostics (Never Single Regex):** Validate all 6 CIN segments independently with 1-based positions, clamped `badRanges`, OCR hints (`O`↔`0`, `I`/`l`↔`1`), non-blocking `warnings[]`, structured `suggestedFix: { fixedValue, reason }`, and flat lowercase `searchIndex`.
4. **Adaptive Execution & Virtualization:** `< 1,000` non-empty lines sync; `>= 1,000` lines Web Worker (`2,500`-line chunks, progress stream, monotonic `jobId` cancel, chunked main-thread fallback). Render results via `@tanstack/react-table` v8 + `@tanstack/react-virtual` v3.
5. **Atomic State & Hydration Safety:** Use atomic Zustand v5 selectors (`useCheckerStore((s) => s.field)`). Never persist `rows[]` to `localStorage`. Never use `suppressHydrationWarning` — dark mode uses the non-mutating `<style id="fs-theme-preload">` in `app/layout.tsx`.
6. **Single Canonical Brand Asset:** Render FileSure's logo strictly via `src/components/layout/BrandLogo.tsx` backed by `public/logo-dark.png`. Never add duplicate logo SVGs or starter icons.
7. **CSV Security & Ingest Guardrails:** Neutralize formulas (`=`, `+`, `-`, `@`, `\t`, `\r` → `'`), quote RFC-4180, emit UTF-8 BOM + `ruleset_version`. Enforce `10 MB` / `100,000`-line guardrails in `fileParser.ts`.
8. **Secrets & Escalation:** Never touch `.env*`, `*.key`, `*.pem`, `id_rsa*`, or `credentials*`. Stop after **2 consecutive failed fix attempts** on the same error.

---

## 2. Repository Map

```text
public/logo-dark.png         # Single canonical FileSure logo asset (1985×293)
app/
├── layout.tsx               # Inter + JetBrains Mono, ThemeProvider, Sonner, AppShell
├── globals.css              # Tailwind v4 @theme inline light/dark tokens + color-scheme
├── not-found.tsx            # Designed 404 / Unavailable page
├── error.tsx                # Route error boundary
├── global-error.tsx         # Root fallback error UI
├── page.tsx                 # / — Checker (Suspense around useSearchParams)
├── anatomy/page.tsx         # /anatomy — 6-segment CIN explorer, LLPIN, ID comparison
├── states/page.tsx          # /states — All 47 MCA State & RoC codes
└── types/page.tsx           # /types — All 12 MCA Company Types
src/
├── core/
│   ├── cin-engine/          # types.ts, lookups.ts, parser.ts, batch.ts, index.ts
│   ├── ingest/fileParser.ts # Smart .txt/.csv column auto-detector + guardrails
│   └── export/csvExporter.ts# RFC-4180 UTF-8 BOM CSV w/ CWE-1236 neutralization
├── workers/cin.worker.ts    # Dedicated Web Worker (2,500-line chunks, jobId guard)
├── lib/                     # batchRunner.ts, cn.ts
├── store/useCheckerStore.ts # Zustand v5 store (immutable rows ref, atomic selectors)
└── components/
    ├── layout/              # AppShell, BrandLogo, Sidebar, MobileHeader, ThemeToggle, ThemeProvider, SiteFooter, nav-items
    ├── checker/             # CheckerWorkspace, BatchInput, KpiStrip, FilterBar, VirtualizedTable, MobileCardList, RowInspector, InspectorSegments, CodeHighlighter, EmptyState, row-formatters
    ├── reference/           # AnatomyExplorer, StatesTable, CompanyTypesGrid
    └── ui/                  # ErrorBoundary, ShortcutsModal, StatusBadge
tests/
├── unit/                    # Vitest + fast-check + 10k-row perf tests
└── e2e/checker.spec.ts      # Playwright Desktop (1440x900) + Mobile (375x812)
```

---

## 3. Mandatory Verification Gate

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint . --max-warnings=0
npm run test        # vitest run (unit + fast-check + 10k-row perf)
npm run build       # next build (static export ./out: /, /anatomy, /states, /types)
npm run test:e2e    # playwright test (Desktop 1440x900 + Mobile 375x812 against ./out)
```

---

## 4. Architecture, Docs & Skills

- Architecture & Flowcharts: [ARCHITECTURE.md](ARCHITECTURE.md) · [docs/architecture/CIN_VALIDATION_PIPELINE.md](docs/architecture/CIN_VALIDATION_PIPELINE.md)
- Knowledge & Scope: [docs/knowledge/mca-cin-llpin-spec.md](docs/knowledge/mca-cin-llpin-spec.md) · [docs/requirements/v1-live-scope.md](docs/requirements/v1-live-scope.md)
- ADRs: [docs/adr/001-client-side-engine-and-web-worker.md](docs/adr/001-client-side-engine-and-web-worker.md) · [docs/adr/002-v2-live-mca-enrichment.md](docs/adr/002-v2-live-mca-enrichment.md)
- Rules: [.agents/rules/core-invariants.md](.agents/rules/core-invariants.md) · [.agents/rules/typescript.md](.agents/rules/typescript.md) · [.agents/rules/git-safety.md](.agents/rules/git-safety.md)
- Skills: `.agents/skills/{mca-cin-llpin-domain,nextjs-app-router,tailwind-v4,typescript-strict,tanstack-virtual-table,testing-and-qa,frontend-audit,verification}/SKILL.md`

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
