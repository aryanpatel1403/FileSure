# FileSure CIN & LLPIN Checker — System Architecture

**Status**: **Version 1 (V1) — Live Production Core** (Static Client-Side Export)  
**Next Milestone**: **Version 2 (V2) — Planned Live MCA Master Data Enrichment Blueprint** (not built or deployed in V1)  
**Ruleset Version**: `2026.02-mca-so4850e` (`REFERENCE_DATASET_VERSION`: `2026.02.16-roc47-cls12`)

---

## Overview

FileSure's CIN & LLPIN Checker is a **zero-backend, privacy-first static web application** (`output: "export"` → `./out`) built for Indian Chartered Accountants, lawyers, and founders. Three foundational principles drive every design decision:

> **1. Structural validity is deterministic — never pay a network round-trip for it.**  
> Decoding 21-character CINs and `AAA-1234` LLPINs runs 100% locally in pure TypeScript with zero servers, zero latency on small pastes, and zero exposure of client company lists.

> **2. Never collapse validation into a single opaque regex.**  
> Every line is sanitized, length-checked, and sliced across all 6 positional segments independently so a malformed CIN reports **every** broken position, `badRanges` underline span, OCR hint, and advisory warning simultaneously.

> **3. Protect the browser main thread unconditionally.**  
> Batches below `1,000` lines execute synchronously (`< 5ms`). Batches `>= 1,000` lines offload to a chunked Web Worker (`2,500` lines/chunk) with monotonic `jobId` cancellation, and rendering stays flat via `@tanstack/react-virtual` v3.

---

## Version Map (Single Source of Truth)

| Version | Status | Scope | Runtime |
| --- | --- | --- | --- |
| **V1 (Current)** | **Live / Deployed** | Pure TS CIN/LLPIN engine, 47 RoC codes (incl. Feb 2026 split), 12 classes, semantic warnings, smart `.txt`/`.csv` ingest, hardened CSV export, adaptive Web Worker, Zustand v5, TanStack Table v8 + Virtual v3, 4 static routes (`/`, `/anatomy`, `/states`, `/types`), Radix Dialog Inspector, 404/error pages, hydration-safe theming, Vitest + `fast-check` + Playwright E2E + CI | **Browser-only static export** (`./out`) |
| **V2 (Planned)** | **Blueprint Only** | I/O-bound live MCA Master Data enrichment (*Active / Strike Off / Paid-up Capital / Directors*), team audit trails, metered B2B API keys | Fastify 5 + Valkey + BullMQ + PostgreSQL (Drizzle) + Cloudflare R2 + Pino |

---

## Four-Layer V1 Architecture

```text
┌────────────────────────────────────────────────────────────────────────┐
│  SHELL & ROUTES  (Next.js 16 Static Export — `output: "export"`)       │
│  app/layout.tsx  →  ThemeProvider (hydration-safe) + AppShell + Sonner │
│  Static routes:  /  ·  /anatomy  ·  /states  ·  /types                 │
│  Fallbacks:      not-found.tsx  ·  error.tsx  ·  global-error.tsx      │
│  Brand asset:    public/logo-dark.png (single canonical FileSure logo) │
├────────────────────────────────────────────────────────────────────────┤
│  LAYER 1 — PRESENTATION  (src/components/{layout,checker,reference,ui})│
│  Desktop (>= 768px): TanStack Table v8 + Virtual v3 (52px rows)        │
│  Mobile  (< 768px):  Virtualized stacked Entity Cards (>= 44px taps)   │
│  Inspector:          Radix Dialog slide-over / bottom sheet + 1-click  │
│  State:              Zustand v5 (atomic selectors, immutable rows ref) │
├────────────────────────────────────────────────────────────────────────┤
│  LAYER 2 — EXECUTION ROUTER & WORKER  (src/lib/batchRunner.ts)         │
│  < 1,000 non-empty lines ──► Sync main-thread fast path (< 5ms)        │
│  >= 1,000 lines ───────────► Web Worker (src/workers/cin.worker.ts)    │
│                              2,500-line chunks · progress · jobId guard│
│                              └─► fallback: setTimeout(0) chunked loop  │
├────────────────────────────────────────────────────────────────────────┤
│  LAYER 3 — PURE DOMAIN CORE  (src/core/ — ZERO React/Next/DOM imports) │
│  cin-engine/  → lookups.ts (47 RoCs, 12 classes, NIC), parser.ts,      │
│                 batch.ts (duplicates, auto-fixes, KPIs), types.ts      │
│  ingest/      → fileParser.ts (CSV col auto-detect, 10 MB / 100k cap)  │
│  export/      → csvExporter.ts (UTF-8 BOM, RFC-4180, CWE-1236 defense) │
└────────────────────────────────────────────────────────────────────────┘
```

---

## End-to-End Application Flowchart (V1 Live)

```mermaid
flowchart TD
    User([CA / Lawyer / Founder]) --> Entry{Entry Point}
    Entry -->|Paste Ctrl+V| Input[BatchInput Textarea]
    Entry -->|Drop / Upload .txt / .csv| Ingest[fileParser.ts<br/>RFC-4180 + 20-row column detect<br/>10 MB / 100k line guardrails]
    Entry -->|Shareable URL /?code=ID| DeepLink[useSearchParams in Suspense<br/>Pre-fills input + opens Drawer]
    Entry -->|1-Click Sample Chip| Samples[Mixed 18 / Error Cases / 5,000 Rows]

    Ingest --> Input
    DeepLink --> Input
    Samples --> Input

    Input --> Router{BatchRunner<br/>non-empty lines?}
    Router -->|< 1,000 lines| Sync[Sync Fast Path<br/>parseBatch &lt; 5ms]
    Router -->|>= 1,000 lines| WorkerCheck{Worker available?}

    WorkerCheck -->|Yes| Worker[cin.worker.ts<br/>2,500-line chunks<br/>emit progress % + jobId]
    WorkerCheck -->|No / Crash| Fallback[Chunked Main Thread<br/>setTimeout 0 loop]

    Worker -->|jobId === current?| Store[(Zustand Store<br/>useCheckerStore<br/>immutable rows ref)]
    Worker -->|stale jobId| Drop([Discard stale result])
    Sync --> Store
    Fallback --> Store

    Store --> Filter[FilterBar + useDeferredValue<br/>matches precomputed searchIndex]
    Filter --> Viewport{Viewport Width}
    Viewport -->|>= 768px| Table[VirtualizedTable<br/>TanStack Table v8 + Virtual v3]
    Viewport -->|< 768px| Cards[MobileCardList<br/>Virtualized Stacked Cards]

    Table --> Drawer[RowInspector Radix Dialog<br/>badRanges · warnings · 1-click fix]
    Cards --> Drawer
    Drawer -->|Apply fix / Fix All| Input

    Store --> Actions{Output Actions}
    Actions -->|Copy Valid / Invalid| Clip[Clipboard + Sonner Toast]
    Actions -->|Export CSV| Export[csvExporter.ts<br/>UTF-8 BOM + CWE-1236 quote<br/>+ ruleset_version]
```

> **Deep dive:** For the line-by-line sanitization, classification, 6-segment CIN slicing, OCR hints, semantic warnings, and duplicate-tracking flowchart, see [docs/architecture/CIN_VALIDATION_PIPELINE.md](docs/architecture/CIN_VALIDATION_PIPELINE.md).

---

## Web Worker Cancellation & Stale-Response Sequence

```mermaid
sequenceDiagram
    participant UI as CheckerWorkspace
    participant R as BatchRunner
    participant W as cin.worker.ts
    participant S as useCheckerStore

    UI->>R: run(textA) [jobId = 1]
    R->>W: postMessage({ type: "parse", jobId: 1, rawText: textA })
    W-->>R: { type: "progress", jobId: 1, pct: 35 }
    R-->>S: setProcessing(true, 35)

    Note over UI,R: User pastes newer batch before Job 1 finishes
    UI->>R: run(textB) [jobId = 2]
    R->>W: postMessage({ type: "parse", jobId: 2, rawText: textB })

    W-->>R: { type: "complete", jobId: 1, result: A }
    R-xR: Ignore (1 !== 2)

    W-->>R: { type: "progress", jobId: 2, pct: 100 }
    W-->>R: { type: "complete", jobId: 2, result: B }
    R-->>S: setParseResult(B, "worker")
```

---

## Hydration-Safe Zero-FOUC Theme Flow (No `suppressHydrationWarning`)

```mermaid
flowchart LR
    SSR[Static HTML Shell<br/>light defaults, clean &lt;html&gt;] --> HeadScript[Inline &lt;head&gt; script<br/>checks localStorage]
    HeadScript -->|theme !== dark| PaintLight[Instant Light Paint]
    HeadScript -->|theme === dark| InjectStyle[Injects &lt;style id='fs-theme-preload'&gt;<br/>Never mutates &lt;html&gt; attributes]
    InjectStyle --> PaintDark[Instant Dark Paint<br/>Zero FOUC]
    PaintLight --> Hydrate[React 19 Hydrates<br/>0 Attribute Mismatch]
    PaintDark --> Hydrate
    Hydrate --> MountEffect[ThemeProvider useEffect<br/>applies .dark class & removes preload tag]
```

**Why this matters:** Third-party theme libraries mutate `document.documentElement.className` and `style.colorScheme` *before* hydration, forcing `suppressHydrationWarning` on `<html>`. By pre-painting dark tokens via a temporary `<style>` node inside `<head>`, server and client `<html>` attributes match **100% byte-for-byte**.

---

## Batch State Machine

```mermaid
stateDiagram-v2
    [*] --> Empty
    Empty --> SyncParsing: input < 1,000 lines
    Empty --> WorkerParsing: input >= 1,000 lines
    SyncParsing --> Ready: < 5ms
    WorkerParsing --> WorkerParsing: progress chunk (2,500 lines)
    WorkerParsing --> Ready: complete (jobId matches)
    WorkerParsing --> FallbackParsing: Worker unavailable / error
    FallbackParsing --> Ready: chunked complete
    Ready --> SyncParsing: edit / 1-click fix / Fix All (< 1,000)
    Ready --> WorkerParsing: upload / 5k sample (>= 1,000)
    Ready --> Empty: Clear
```

---

## Canonical File Ownership Matrix

| Responsibility | Canonical Owner | Key Exports / Guarantee |
| --- | --- | --- |
| **MCA Ruleset & Tables** | `src/core/cin-engine/lookups.ts` | `RULESET_VERSION`, `REFERENCE_DATASET_VERSION`, `ROC_CODE_LIST` (47), `COMPANY_TYPE_LIST` (12), `NIC_DIVISIONS`, `CIN_SEGMENTS_META` |
| **Line Parser & Diagnostics** | `src/core/cin-engine/parser.ts` | `sanitizeLine`, `validateIdentifier` (total, never throws, `badRanges` clamped, `searchIndex`) |
| **Batch Engine & Auto-Fix** | `src/core/cin-engine/batch.ts` | `parseBatch`, `replaceLineInBatch`, `applyAllAutoFixes`, `computeBatchSummary` |
| **Smart File Ingest** | `src/core/ingest/fileParser.ts` | `parseCsvLine`, `parseUploadedText` (`10 MB` / `100,000`-line guardrails) |
| **Hardened CSV Export** | `src/core/export/csvExporter.ts` | `neutralizeFormulaCell`, `escapeCsvCell`, `exportRowsToCsv` (UTF-8 BOM + CWE-1236) |
| **Execution Router** | `src/lib/batchRunner.ts` | `BatchRunner` (`< 1,000` sync / Worker / chunked fallback + `jobId` cancel) |
| **Client State** | `src/store/useCheckerStore.ts` | Zustand v5 store — atomic selectors only, no `localStorage` persistence of `rows[]` |
| **Brand Logo** | `src/components/layout/BrandLogo.tsx` | Single source backed by `public/logo-dark.png` (no duplicate SVGs/icons) |
| **Semantic Pills** | `src/components/ui/StatusBadge.tsx` | Unified `Valid`, `Invalid`, `WARN`, `DUP`, `2026`, `Legacy`, `Regional RoC` variants |
| **Theme Provider** | `src/components/layout/ThemeProvider.tsx` | Hydration-safe `ThemeProvider` + `useTheme()` |

---

## Failure Modes, Resilience & Security

| Failure Mode / Threat | Mitigation in Code |
| --- | --- |
| **Web Worker unavailable / crash** | `BatchRunner` catches errors, terminates broken worker, falls back to chunked `setTimeout(0)` loop. |
| **Stale Worker race condition** | Monotonic `jobId` drops any out-of-order response. |
| **Pathological Unicode input** | `validateIdentifier` is total and clamps every `badRange` to `[0, normalized.length]` (verified via `fast-check`). |
| **Huge file upload (OOM / tab freeze)** | `parseUploadedText` warns on `> 10 MB` and truncates cleanly at `100,000` lines. |
| **CSV formula injection (CWE-1236)** | `neutralizeFormulaCell` prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'`. |
| **XSS via character underlining** | `CodeHighlighter` renders plain JSX `<mark>`/`<span>` slices — zero `dangerouslySetInnerHTML`. |
| **Render / route errors** | `ErrorBoundary`, `app/error.tsx`, `app/global-error.tsx`, and `app/not-found.tsx`. |
| **Client data privacy** | 100% browser-local execution — pasted client lists never leave the device. |

---

## Version 2 (V2) Target Blueprint — Live MCA Master Data Enrichment *(Not Built in V1)*

> **Scope Boundary:** None of the backend packages below are installed in V1. V2 is justified **only** when `filesure.in` introduces **I/O-bound live MCA Master Data enrichment** (*Active / Strike Off / Paid-up Capital / Directors*), persistent team audit trails, and metered B2B API keys.

```mermaid
flowchart LR
    subgraph Client ["Browser (V1 Static Core Reused)"]
        UI[FileSure UI] --> Core[src/core/cin-engine/<br/>Pre-flight Filter & Dedup]
    end

    Core -->|Only structurally valid,<br/>deduplicated IDs| API[Fastify 5 API Gateway<br/>Zod · API Keys · Rate Limit]

    subgraph Backend ["V2 Cloud Backend (Planned)"]
        API --> Cache[(Valkey / Redis<br/>TTL Cache + Lua Quota<br/>Single-Flight Coalescing)]
        API --> Queue[[BullMQ Async Queue<br/>Bounded Fan-out · DLQ]]
        API --> DB[(PostgreSQL + Drizzle ORM<br/>UUIDv7 · Job State Machine<br/>Audit Trails)]
        Queue --> MCA[Licensed Official MCA<br/>Master Data Adapter]
        Queue --> DB
        Queue --> R2[(Cloudflare R2<br/>Signed Bulk CSV/XLSX)]
        API -.-> Logs[Pino Structured Logs<br/>requestId · jobId · Redaction]
    end
```

See [docs/adr/002-v2-live-mca-enrichment.md](docs/adr/002-v2-live-mca-enrichment.md) for full V2 design rationale and compliance rules.
