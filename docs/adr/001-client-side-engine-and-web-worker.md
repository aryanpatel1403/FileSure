# ADR-001: Client-Side Pure Engine, Static Export, and Adaptive Web Worker Router (V1 Live)

- **Status:** Accepted & Live (**Version 1**)
- **Date:** 2027-01-01
- **Aligned With:** [ARCHITECTURE.md](../../ARCHITECTURE.md)

---

## Context

FileSure's CIN & LLPIN Checker serves Indian CAs, lawyers, and founders pasting anywhere from 1 identifier to `50,000+` rows exported from Excel or CSV files.

Requirements:
1. Free static hosting (`output: "export"` → `./out`) on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
2. Zero network exposure of confidential client entity lists.
3. Sub-5ms response on small pastes and non-blocking `60fps` rendering on `5,000–50,000+` row batches.
4. Full auditability (`ruleset_version: "2026.02-mca-so4850e"`).

## Decision

1. **Pure TypeScript Core (`src/core/`):** Zero React, Next.js, or DOM imports across `cin-engine/`, `ingest/fileParser.ts`, and `export/csvExporter.ts`.
2. **Adaptive Execution Router (`src/lib/batchRunner.ts`):**
   - `< 1,000` non-empty lines → synchronous main-thread fast path (`< 5ms`).
   - `>= 1,000` lines → Web Worker (`src/workers/cin.worker.ts`) processing `2,500`-line chunks, streaming `{ type: "progress", jobId, pct }`, cancelling stale runs via monotonic `jobId`.
   - Automatic fallback to chunked `setTimeout(0)` main-thread parsing if Web Workers are unavailable or crash.
3. **Virtualized UI & Atomic State:**
   - `@tanstack/react-table` v8 + `@tanstack/react-virtual` v3 (`52px` desktop rows, stacked mobile cards `< 768px`).
   - Zustand v5 (`src/store/useCheckerStore.ts`) holding immutable `rows[]` reference with atomic selectors only (never persisted to `localStorage`).
   - `useDeferredValue(searchQuery)` paired with precomputed lowercase `searchIndex` per row.
4. **Hardened Local Export:**
   - `src/core/export/csvExporter.ts` emits RFC-4180 CSV with UTF-8 BOM (`\uFEFF`), `ruleset_version`, and CWE-1236 formula-injection neutralization (prefix leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'`).
5. **Hydration-Safe Dual Theme:**
   - Custom `ThemeProvider` + inline `<head>` `<style id="fs-theme-preload">` script avoids mutating `<html>` pre-hydration, eliminating React hydration warnings without `suppressHydrationWarning`.

## Consequences

- **Positive:** \$0 hosting cost, offline-ready privacy, `10,000` mixed rows parsed in `< 150ms`, zero main-thread lockups, zero backend attack surface.
- **Trade-off:** Structural validity cannot report live MCA Master Data status (*Active / Strike Off / Paid-up Capital*). Documented clearly in UI and scoped for **V2** in [002-v2-live-mca-enrichment.md](002-v2-live-mca-enrichment.md).
