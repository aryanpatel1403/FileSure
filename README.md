# FileSure CIN & LLPIN Checker — V1 (Live)

Fast, private, browser-local validation and decoding for Indian **Corporate Identity Numbers (CINs)** and **LLP Identification Numbers (LLPINs)** — designed for Chartered Accountants, lawyers, and business owners on `filesure.in`.

- **Current Version:** **V1 (Live Static Export — `output: "export"` → `./out`)**
- **Next Milestone:** **V2 (Planned Live MCA Master Data Enrichment Blueprint)**
- **Ruleset:** `2026.02-mca-so4850e` (Companies Act, 2013 s. 7(3), LLP Act, 2008, MCA S.O. 4850(E) / S.O. 6112(E) eff. 16 Feb 2026)

---

## Architecture & Flowcharts

- **[ARCHITECTURE.md](ARCHITECTURE.md)** — Master system architecture (NowX-style layered diagrams, Mermaid end-to-end flowchart, Worker cancellation sequence, hydration-safe theme flow, ownership matrix, resilience matrix, and V2 blueprint)
- **[docs/architecture/CIN_VALIDATION_PIPELINE.md](docs/architecture/CIN_VALIDATION_PIPELINE.md)** — Detailed line-by-line sanitization, classification, 6-segment validation, warning, auto-fix, and duplicate-detection flowchart
- **[docs/adr/001-client-side-engine-and-web-worker.md](docs/adr/001-client-side-engine-and-web-worker.md)** — V1 client-side pure engine + Web Worker ADR
- **[docs/adr/002-v2-live-mca-enrichment.md](docs/adr/002-v2-live-mca-enrichment.md)** — V2 future live MCA enrichment blueprint

---

## Key Features (V1)

- **4 Static Routes + Error/404 Designs:**
  - **`/`** — Batch Checker (paste, drag-and-drop `.txt`/`.csv` with 20-row column auto-detect, `50,000+` row virtualized table/cards, Radix Row Inspector, 1-click LLPIN/space fixes, `Fix All`, `/?code=<ID>` share links, formula-safe CSV export)
  - **`/anatomy`** — Interactive 6-segment CIN explorer (`U62013MH2023PTC411571`), LLPIN breakdown, and comparison vs. FCRN, GSTIN, and PAN
  - **`/states`** — Searchable directory of all **47 MCA State/UT & RoC codes** (including legacy `OR/TG/UR`, regional `PN/TZ`, Feb 2026 split `DC/UW/MR/ME/WR`)
  - **`/types`** — All **12 MCA company classes** (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`)
- **Scale & Safety:** `< 1,000` lines sync (`< 5ms`); `>= 1,000` lines Web Worker (`2,500`-line chunks, progress stream, `jobId` cancel, chunked fallback); Zustand v5 atomic selectors; `@tanstack/react-table` v8 + `@tanstack/react-virtual` v3; UTF-8 BOM + CWE-1236 formula-safe CSV export with `ruleset_version`.
- **UI & Accessibility:** Official FileSure logo (`public/logo-dark.png`), Wispr Flow–style collapsible sidebar, hydration-safe Light/Dark dual theme (zero `suppressHydrationWarning`), `Inter` + `JetBrains Mono` (`tabular-nums`), Radix Dialog modals/drawers, keyboard shortcuts (`Ctrl+V`, `/`, `↑/↓`, `Enter`, `Esc`, `?`), and zero overflow at `375px`.

---

## Local Development & Verification

```bash
pnpm install        # Install dependencies
pnpm dev            # Local dev server
pnpm typecheck      # Strict TypeScript check (tsc --noEmit)
pnpm lint           # ESLint (--max-warnings=0)
pnpm test           # Vitest unit, fast-check property, and 10k-row perf tests
pnpm build          # Static export -> ./out
pnpm test:e2e       # Playwright Desktop (1440px) + Mobile (375px) E2E suite
```

---

## Free 1-Command Static Deployment

- **Vercel:** `npx vercel --prod`
- **Netlify:** `npx netlify-cli deploy --prod --dir=out`
- **GitHub Pages:** Deploy `./out` artifact via GitHub Actions

---

## Disclaimer

Structural validity confirms format conformance and embedded incorporation metadata only. It does **not** verify whether an entity is currently *Active*, *Strike Off*, *Dormant*, or *Under Liquidation* on MCA Master Data (`mca.gov.in`). All V1 processing runs locally in your browser.
