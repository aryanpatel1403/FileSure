# Product Scope: Version 1 (Live) vs. Version 2 (Planned)

> **Target Product:** **FileSure CIN & LLPIN Batch Checker** (`filesure.in`)  
> **Primary Users:** Indian Chartered Accountants (CAs), Company Secretaries (CS), corporate lawyers, and business owners.

---

## Version 1 — Live Production Core (Built & Verified Today)

Zero-backend Next.js 16 static export (`output: "export"` → `./out`), deployable free on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

- **4 Static Routes + Fallbacks:** `/` (Checker), `/anatomy` (CIN & LLPIN Anatomy), `/states` (47 MCA State & RoC Codes), `/types` (12 Company Types), plus designed `not-found.tsx`, `error.tsx`, and `global-error.tsx`.
- **Pure Domain Core (`src/core/`):**
  - Independent 6-segment CIN validator (`RULESET_VERSION: "2026.02-mca-so4850e"`), all **47 RoC codes** (incl. Feb 2026 split `DC/UW/MR/ME/WR`, legacy `OR/TG/UR`, regional `PN/TZ`), all **12 company classes**, dynamic incorporation year (`1850` to current year), NIC-2004/2008 hints.
  - LLPIN (`AAA-1234`) validation + missing-hyphen auto-fix + explicit `"Not encoded"` values.
  - Dirty-input hygiene, duplicate tracking, OCR hints (`O`↔`0`, `I`/`l`↔`1`), non-blocking semantic warnings (`L`+`PTC`/`OPC`, `OPC` < `2013`, legacy state codes), `badRanges` crimson underlining, precomputed `searchIndex`.
  - Smart `.txt`/`.csv` ingest with 20-row column auto-detection (`10 MB` / `100,000`-line guardrails).
  - Hardened RFC-4180 CSV exporter with UTF-8 BOM, CWE-1236 formula-injection defense, and `ruleset_version`.
- **Scale & UX:** Adaptive execution router (`< 1,000` sync / `>= 1,000` Web Worker w/ `2,500`-line chunks, `jobId` cancel, main-thread fallback), Zustand v5 atomic selectors, `@tanstack/react-table` v8 + `@tanstack/react-virtual` v3 (`52px` desktop rows / stacked mobile cards), Radix Dialog Row Inspector (`/?code=` share link, 1-click fix, `Fix All`), `Sonner` toasts, hydration-safe Light/Dark theming, official `public/logo-dark.png` FileSure logo.
- **Verification & CI:** Vitest unit + `fast-check` property fuzzing + `10,000`-row `< 150ms` perf test + Playwright E2E (`1440×900` + `375×812`, zero hydration errors, 404 design) + `.github/workflows/ci.yml`.

---

## Version 2 — Planned Backend Live MCA Enrichment (Not Built in V1)

- Live MCA Master Data enrichment (*Active*, *Strike Off*, *Dormant*, *Under Liquidation*, legal name, paid-up capital, directors, charges).
- Fastify 5 API Gateway + Valkey/Redis cache & Lua rate limiting + BullMQ async queues + PostgreSQL (Drizzle ORM, UUIDv7) + Cloudflare R2 signed bulk exports + Pino structured logs.
- Team workspaces, audit trails, and metered B2B API keys.

See [ARCHITECTURE.md](../../ARCHITECTURE.md) and [ADR-002](../adr/002-v2-live-mca-enrichment.md) for the V2 blueprint.
