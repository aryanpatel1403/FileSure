FileSure CIN & LLPIN Batch Checker — Complete Information-Gathering & Master Specification
Document Scope: End-to-end domain research, MCA regulatory rules, system architecture, tech stack trade-offs, UI/UX design system, testing strategy, and submission checklist for building the FileSure CIN & LLPIN Checker (V1 Minimal Core, V2 Fully Established, and Phase 3 Production Blueprint).
Target Audience: Indian Chartered Accountants (CAs), corporate lawyers, company secretaries, and business owners using filesure.in.
Last Updated: 2027-01-01

1. Project Brief & Assessment Rubric
   The objective is to build a public, free-hosted web application where a user pastes a list of Indian Corporate Identity Numbers (CINs) and LLP Identification Numbers (LLPINs)—one per line—and immediately receives structured validation and decoding for each entry:
   Valid or Invalid (and if invalid, the exact segment-level reason and character position)
   Entity Type (Company or LLP)
   Listing Status (Listed, Unlisted, or N/A for LLP)
   State / RoC Jurisdiction
   Year of Incorporation
   Company Type (Public, Private, One Person Company, Government Company, Section 8, etc.)
   Evaluation Dimension
   Weight
   What Reviewers & Automated Checks Measure
   AI Steering
   35 pts
   Structured AGENTS.md, modular skills, ADRs, doc-to-code honesty, real exported ai-chats/\*.md showing trade-off reasoning and catching AI mistakes.
   System Architecture
   20 pts
   Fitness for purpose, zero over-engineering, clean layer separation (src/core/), 60fps performance on large inputs, failure-mode handling.
   Functionality
   20 pts
   100% MCA format accuracy (all 47 RoC codes, 12 company classes, LLPIN rules), dirty Excel paste handling, duplicate tracking, accurate diagnostics.
   Presentation
   15 pts
   Zero-instruction clarity on first load, clear handling of empty, wrong, and very long inputs, smooth laptop + mobile experience.
   Design
   10 pts
   Calm financial-trust visual hierarchy, typography, spacing, contrast, and responsive polish suitable for filesure.in.

2. Indian MCA Regulatory & Domain Specification
   2.1 Corporate Identity Number (CIN)
   Allotted by the Registrar of Companies (RoC) under Section 7(3) of the Companies Act, 2013 (and mandated on letterheads, invoices, and official publications under Section 12(3)). Every CIN is exactly 21 alphanumeric characters divided into 6 fixed positional segments:
   Positions (1-Based)
   Length
   Segment
   Validation Rule & Notes
   1
   1 letter
   Listing Status
   L (Listed on a recognised Indian stock exchange) or U (Unlisted).
   2–6
   5 digits
   Industry (NIC) Code
   Digits 0–9 only. Represents the company's primary economic activity under India's National Industrial Classification. Both NIC-2004 (e.g., 72900) and NIC-2008 (e.g., 62013) appear in live MCA records.
   7–8
   2 letters
   State / RoC Code
   Must match one of the 47 valid MCA State/UT & RoC jurisdiction codes listed in Section 2.2.
   9–12
   4 digits
   Year of Incorporation
   Digits 0–9 only. Valid range: 1850 to the current calendar year computed dynamically (new Date().getFullYear()). Never hardcode the upper bound.
   13–15
   3 letters
   Company Type / Class
   Must match one of the 12 valid MCA company class codes listed in Section 2.3.
   16–21
   6 digits
   Registration Number
   Digits 0–9 only. Sequential registration number allotted by the jurisdictional RoC.

Real-World Reference Examples:
L17110MH1973PLC019786 — Listed (L), Textiles NIC (17110), Maharashtra / RoC Mumbai (MH), Incorporated 1973, Public Limited Company (PLC), Serial 019786 (Reliance Industries Ltd.).
U62013MH2023PTC411571 — Unlisted (U), Computer Programming NIC (62013), Maharashtra / RoC Mumbai (MH), Incorporated 2023, Private Limited Company (PTC), Serial 411571 (FileSure India Private Limited).
2.2 All 47 Valid MCA State & RoC Jurisdiction Codes (Positions 7–8)
Characters 7–8 identify the Registrar of Companies (RoC) jurisdiction rather than only the geographic state. Omitting legacy, regional, or 2026 split codes causes false negatives on valid Indian companies.
Category
Codes & Jurisdictions
Standard States & UTs (34)
AN (Andaman & Nicobar), AP (Andhra Pradesh), AR (Arunachal Pradesh), AS (Assam), BR (Bihar), CH (Chandigarh), CT (Chhattisgarh), DD (Daman & Diu), DL (Delhi), DN (Dadra & Nagar Haveli), GA (Goa), GJ (Gujarat), HP (Himachal Pradesh), HR (Haryana), JH (Jharkhand), JK (Jammu & Kashmir), KA (Karnataka), KL (Kerala), LD (Lakshadweep), LH (Ladakh), MH (Maharashtra), ML (Meghalaya), MN (Manipur), MP (Madhya Pradesh), MZ (Mizoram), NL (Nagaland), PB (Punjab), PY (Puducherry), RJ (Rajasthan), SK (Sikkim), TN (Tamil Nadu), TR (Tripura), UP (Uttar Pradesh), WB (West Bengal)
Current + Legacy Dual Pairs (6)
OD (Odisha — current) / OR (Odisha — legacy); TS (Telangana — current) / TG (Telangana — legacy); UT (Uttarakhand — current) / UR (Uttarakhand — legacy)
Dedicated Regional RoCs (2)
PN (Maharashtra — RoC Pune), TZ (Tamil Nadu — RoC Coimbatore)
Feb 2026 MCA RoC Split (5)
Effective 16 Feb 2026 under MCA Notification S.O. 4850(E): DC (Delhi — RoC Delhi-II), UW (Uttar Pradesh — RoC UP-II, Noida), MR (Maharashtra — RoC Mumbai-II, Navi Mumbai), ME (Maharashtra — RoC Nagpur), WR (West Bengal — RoC Kolkata-II)

2.3 All 12 MCA Company Type / Ownership Codes (Positions 13–15)
Code
Full Legal Classification
Typical Usage & Notes
PTC
Private Limited Company
Most common entity type; unlisted in practice.
PLC
Public Limited Company
Can be either Listed (L) or Unlisted (U).
OPC
One Person Company
Single-shareholder company introduced under the Companies Act, 2013.
NPL
Not-for-Profit Company (Section 8)
Charitable, educational, or social-purpose licensed company.
GOI
Government of India Company
Central Government holds 51% or more equity.
SGC
State Government Company
State Government holds 51% or more equity.
FTC
Subsidiary of a Foreign Company
Indian private subsidiary of a foreign body corporate.
FLC
Financial Lease Company (Public)
Specialized public financial leasing institution.
GAP
General Association (Public)
Public association/chamber registered under special provisions.
GAT
General Association (Private)
Private association registered under special provisions.
ULL
Public Company with Unlimited Liability
Public company without limited liability cap.
ULT
Private Company with Unlimited Liability
Private company without limited liability cap.

2.4 LLP Identification Number (LLPIN)
Allotted under the Limited Liability Partnership Act, 2008:
Canonical Format: AAA-1234 (7 alphanumeric characters formatted with a hyphen, 8 characters total: 3 uppercase letters A–Z, one hyphen -, and 4 digits 0–9).
Metadata Boundary: LLPINs do not encode listing status, state, incorporation year, or company class. Display explicit labels (N/A or Not encoded in LLPIN) rather than ambiguous empty dashes.
Common Formatting Error: Users frequently omit the hyphen (AAA1234). Detect this specifically as a malformed LLPIN, report "Missing hyphen after the first 3 letters (expected AAA-1234)", and offer a 1-click fix without silently mutating input during parsing.
2.5 Identifier Disambiguation & Legal Boundaries
Identifier
Issued By
Format
What It Identifies
CIN
MCA (RoC)
21 chars
Companies incorporated under the Companies Act
LLPIN
MCA (RoC)
AAA-1234
Limited Liability Partnerships under the LLP Act, 2008
FCRN
MCA
6 chars (F#####)
Foreign companies with a place of business in India
GSTIN
GSTN / CBIC
15 chars
GST-registered business entity per state
PAN
Income Tax Dept.
10 chars
Taxpaying individual or entity
DIN
MCA
8 digits
Individual company director (not an entity)
Challan CIN
Collecting Bank
Varies
Tax payment receipt (unrelated to Corporate Identity Number)

Mandatory Domain Caveats:
Structural Validity ≠ Live Status: A valid CIN proves format conformance and incorporation metadata only—it does not verify whether the entity is currently Active, Strike Off, Dormant, Amalgamated, or Under Liquidation on MCA Master Data.
CIN Mutability: A company's CIN changes when it lists or delists (U ↔ L), converts class (PTC ↔ PLC), or shifts its registered office across states/RoCs.
2.6 Dirty-Input Hygiene, Diagnostics & Semantic Warnings
Dirty Clipboard Tolerance: Silently strip zero-width/BOM Unicode (\u200B–\u200D, \uFEFF), surrounding quotes, trailing commas/semicolons, normalize lowercase to uppercase, handle \r\n and \n, skip blank lines, and preserve original 1-based line numbers. Never silently rewrite an invalid identifier into a valid one.
Multi-Error Segment Diagnostics: Never rely on a single opaque regex. Slice and validate all 6 CIN segments independently so a broken CIN reports every error at once with 1-based character positions (Pos 7–8, Pos 13–15), exact length deltas, badRanges for inline crimson character underlining, and OCR typo hints (O vs 0, I vs 1 inside numeric segments).
Duplicate Tracking: Flag repeated identifiers via a frequency set without dropping rows, and surface total duplicates in batch stats.
Non-Fatal Semantic Warnings (warnings[]): Keep valid: boolean strictly structural, while surfacing CA-relevant anomaly warnings for:
L (Listed) combined with PTC or OPC (private/one-person companies do not list equity on Indian exchanges).
OPC with an incorporation year < 2013 (pre-Companies Act, 2013).
Legacy state codes (OR, TG, UR) noting current MCA equivalents (OD, TS, UT). 3. System Architecture & Tech Stack Strategy
3.1 The Principal Engineer Principle: Zero Over-Engineering in V1/V2
CIN and LLPIN decoding is 100% deterministic, stateless, pure computation. Putting Fastify, BullMQ, Valkey, PostgreSQL, Drizzle ORM, Pino, and Cloudflare R2 in front of a string parser adds network latency, cold starts, database limits, and hosting cost for work a browser Web Worker finishes in milliseconds at $0 infrastructure cost while keeping sensitive client CIN lists completely private on the user's device.
3.2 Tech Stack Matrix (Use Now vs. Defer to Phase 3)
Layer
V1 / V2 Choice
Rationale
Framework
Next.js (App Router, output: "export")
Static HTML pre-rendering for all routes; free deployment on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
Language
TypeScript (strict mode)
strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes; discriminated unions; zero any.
Styling
Tailwind CSS v4 + clsx + tailwind-merge
CSS-first @theme tokens; zero runtime CSS-in-JS overhead.
State Management
Zustand v5 (atomic selectors)
~1KB, handles immutable 50k-row array references cleanly, updates directly from Web Worker callbacks.
URL / Share State
Native URLSearchParams (/?code=<ID>)
Enables shareable single-ID deep links without dynamic routes that break static export.
Data Grid & Scale
@tanstack/react-table v8 + @tanstack/react-virtual v3
Headless sorting/filtering + flat ~35 DOM nodes at 60fps for 50,000–100,000 rows.
Concurrency
Web Worker (>= 1,000 lines)
< 1,000 lines run synchronously (< 5ms); >= 1,000 lines run chunked off the main thread with monotonic jobId cancellation and graceful fallback.
UI Primitives & UX
Radix Dialog, next-themes, sonner, lucide-react
WCAG-accessible drawer/modals, zero-FOUC Light/Dark mode, crisp toasts, hairline icons.
Testing & Lint
Vitest, fast-check, Playwright, Biome
Unit + Unicode fuzzing + < 150ms 10k-row benchmark + desktop/mobile E2E.
Intentionally Excluded
Redux, TanStack Query, Framer Motion, MUI/AntD, zod in hot loop
Avoids unnecessary bundle bloat and ceremony; zero remote APIs in V1/V2.
Deferred to Phase 3 ADR
Fastify, BullMQ, Valkey, PostgreSQL (Drizzle ORM, UUIDv7), Pino, Cloudflare R2
Justified only for I/O-bound live MCA Master Data enrichment (Active/Strike Off status), shared team audit trails, and B2B API keys (api.filesure.in).

3.3 Core Architectural Invariants & Security Hygiene
Single Source of Truth (src/core/cin-engine/): 100% pure TypeScript with zero React, DOM, or Node-only imports; exports RULESET_VERSION and REFERENCE_DATASET_VERSION for audit reproducibility.
Precomputed Search Index: Build a flat lowercase searchIndex string once per row inside the parser/worker so keystroke filtering across 50,000 rows runs in < 15ms (paired with React useDeferredValue).
Smart Multi-Column CSV Ingestion: When a CA drops a .csv file, scan the first 20 rows to auto-detect the CIN/LLPIN column by header name or pattern density; show a soft OOM guardrail for files > 10 MB or > 100,000 lines.
Hardened CSV Export: Emit RFC-4180 CSV with UTF-8 BOM (\uFEFF) for clean Microsoft Excel rendering, and neutralize CSV formula injection by prefixing cells starting with =, +, -, @, \t, or \r with '.
Graceful Degradation: Wrap the workspace in a React Error Boundary and fall back automatically from Web Worker to chunked main-thread execution if a restricted browser blocks Workers.
3.4 Two-Version Delivery Scope
Milestone
Scope
Version 1 — Minimal Production Core
Pure TS src/core/cin-engine/ (all 47 RoCs, 12 classes, LLPIN, segment diagnostics, 1-click LLPIN fix) + Vitest & fast-check suite + clean 4-route Wispr Flow sidebar UI in Light & Dark mode + /?code= deep links + static export deploy.
Version 2 — Fully Established
Chunked Web Worker (>= 1,000 lines) + Zustand v5 + @tanstack/react-table & @tanstack/react-virtual (50k+ rows at 60fps) + Radix accessible Row Inspector + smart .txt/.csv drag-and-drop ingest + formula-safe UTF-8 CSV export + semantic warnings + 1-click "Fix All Auto-Fixable" + Playwright responsive E2E + GitHub Actions CI.
Phase 3 — Production Blueprint (ADR Only)
Fastify + Pino + Valkey + BullMQ + PostgreSQL/Drizzle + Cloudflare R2 for live MCA API enrichment and persisted compliance audit logs, reusing src/core/cin-engine/ as the pre-flight validator.

4. Information Architecture & Visual Design System
   4.1 Four Dedicated Static Routes (Why Separate Routes Beat #hash Anchors)
   Using four fixed static routes eliminates scroll-jumping, keeps / distraction-free, gives each screen its own SEO metadata, and drives sidebar active state cleanly via usePathname() with zero static-export penalty:
   Sidebar Item
   Route
   Purpose
   Checker
   /
   Distraction-free batch paste/drop validator, inline KPI strip, underline filter tabs, results table/cards, and in-page Row Inspector Drawer.
   CIN Anatomy
   /anatomy
   Interactive 6-segment CIN breakdown (using FileSure's CIN U62013MH2023PTC411571), LLPIN rules, and Indian business ID comparison table.
   State & RoC Codes
   /states
   Searchable table of all 47 MCA codes with category filters (All 47, Feb 2026 Split, Legacy Pairs, Regional RoCs).
   Company Types
   /types
   Clean 3-column card grid (1-column on mobile) of all 12 MCA company classes.

Shareable single-entity links use /?code=<IDENTIFIER> on / (handled via URLSearchParams) so they work reliably on any static host.
4.2 Visual Language (Wispr Flow–Inspired Warm Editorial SaaS)
Token / Element
Warm Paper Light Mode (Default)
Matte Charcoal Dark Mode
Outer Frame / Sidebar Shell
#F5F4F0 (Warm Alabaster)
#141413 (Deep Matte Carbon)
Main Workspace Canvas (rounded-2xl)
#FFFFFF with 1px #E8E6E0 border
#1A1A19 with 1px #2A2A28 border
Elevated Sub-Cards / Active Pills
#FAF9F6 / #EAE8E1
#222220 / #262624
Primary / Muted Text
#1A1918 / #6E6C66
#F4F3EF / #9C9A94
Valid / Brand Accent
Deep Forest Teal #165B54
Soft Teal #2DD4BF / #14B8A6
Invalid / Error Semantic
Muted Crimson #BE123C on #FFF1F2
Soft Rose #FB7185 on #2A161B
Warning / Keycap Accent
Warm Amber #F5A623 (used sparingly)
Warm Amber #F5A623

Typography: Clean Inter (tracking-tight, medium/semibold) for all UI headings, navigation, and body copy (avoiding tall condensed serif display fonts); JetBrains Mono (font-variant-numeric: tabular-nums) for all CINs, LLPINs, code badges, and counts.
Zero-Clutter Discipline on /: No empty 0 / 0 / 0 / 0 right-hand summary box, no giant anatomy wall on /, flat 1px hairline borders, and a single subtle muted footer disclaimer.
Responsive & Accessible Craft: Collapsible 220px left sidebar on desktop (>= 1024px) → slide-over mobile drawer + stacked Entity Cards (< 768px, zero horizontal scroll, >= 44×44px tap targets), bottom-sheet Row Inspector on mobile, keyboard shortcuts (Ctrl/Cmd+V, /, ↑/↓, Enter, Esc), aria-live="polite" batch updates, and WCAG >= 4.5:1 contrast in both themes. 5. AI Steering, Quality Gates & Submission Readiness
5.1 AI-Ready Repository Structure
AGENTS.md: Root steering contract defining layer boundaries (src/core/ purity, Web Worker threshold, atomic Zustand selectors, CSV formula-injection defense) and mandatory verification commands.
.agents/skills/: Modular skill files (Next.js App Router, Tailwind v4, strict TypeScript, TanStack Table/Virtual, Testing/QA, MCA Domain)—selectively inheriting frontend/steering patterns from connexia-core while explicitly excluding all backend/infrastructure skills.
ARCHITECTURE.md: Strictly separates Implemented Live Architecture (V1/V2) from Phase 3 Production Blueprint (Not Deployed) to guarantee 100% doc-to-code truth.
docs/adr/: 001-client-side-engine-and-web-worker.md and 002-phase3-live-mca-enrichment.md.
5.2 Four-Layer Automated Verification & Pre-Submission Checklist
Typecheck & Lint: npm run typecheck (0 errors) + Biome/ESLint (0 warnings, zero any or dead code).
Unit, Property & Performance Tests: Vitest covering all 47 RoC codes, 12 classes, LLPIN rules, semantic warnings, auto-fixes, smart CSV ingest, and CSV formula-injection escaping + fast-check Unicode fuzzing & round-trip generation + < 150ms 10,000-row benchmark.
Static Build & Responsive E2E: npm run build producing clean static out/ (/, /anatomy, /states, /types, 404.html) + Playwright passing on Desktop (1440×900) and Mobile (375×812).
Submission Package:
Live public URL deployed on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.
Public GitHub repository containing a root-level ai-chats/ folder with all real exported conversations saved as readable .md files (never PDFs or screenshots).
Public Share links (verified in Incognito, up to 10, one per line) matching the exported chats.
5–7 minute walkthrough video demonstrating the live app, tracing one CIN end-to-end, explaining key decisions (and why no backend was used in V1/V2), and showing real AI mistakes caught and fixed.
