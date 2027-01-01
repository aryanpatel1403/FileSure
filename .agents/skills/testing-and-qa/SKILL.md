---
name: testing-and-qa
description: Testing standards for FileSure's CIN & LLPIN checker using Vitest unit tests, `fast-check` property-based fuzzing, and Playwright responsive E2E tests (Desktop 1440px + Mobile 375px). Load when writing or reviewing tests, fixtures, or QA plans.
---

# Testing & QA Skill (Vitest + fast-check + Playwright)

> **Target:** Deterministic proof of parser correctness, zero crashes on adversarial Unicode/large inputs, and verified UX across phone and laptop viewports.

## 1. Canonical Test Layout
Place all test suites under `tests/` (never mixed inside `src/core/cin-engine/`):

```text
tests/
├── unit/        # Vitest black-box unit tests (CIN, LLPIN, sanitization, duplicates, OCR hints, badRanges)
├── property/    # fast-check fuzzing & round-trip property tests
├── e2e/         # Playwright tests (Desktop 1440x900 + Mobile 375x812)
└── fixtures/    # Sample dirty Excel/PDF/Unicode batches & real public CIN/LLPIN examples
```

## 2. Vitest Unit Test Requirements (`tests/unit/`)
Every change to `src/core/cin-engine/` MUST cover:
1. **Valid Real-World CINs:** Including FileSure's real CIN (`U62013MH2023PTC411571`), a listed company (`L17110MH1973PLC019786`), OPC, Section 8 (`NPL`), Government (`GOI`, `SGC`), Foreign subsidiary (`FTC`), legacy codes (`OR`, `TG`, `UR`), regional RoCs (`PN`, `TZ`), and all 5 Feb 2026 split codes (`DC`, `UW`, `MR`, `ME`, `WR`).
2. **All 47 RoC Codes & All 12 Company Classes:** Parameterized loop verifying every single code decodes with non-empty label/office metadata.
3. **Dynamic Incorporation Year:** Test `1850` (valid), `1849` (invalid), `referenceYear` (valid), `referenceYear + 1` (invalid)—never hardcode `2026` as the upper bound!
4. **Multi-Error Independence:** A single CIN with errors in Pos 1, Pos 7–8, Pos 9–12, AND Pos 13–15 MUST report **all 4 errors simultaneously** with accurate 1-based positions and exact `badRanges`.
5. **LLPIN Rules:** Valid `AAA-1234`, lowercase `aaa-1234`, missing hyphen `AAA1234` (exact hint), invalid length, non-digits in last 4 chars, and explicit `"Not encoded"` / `"N/A"` semantics for listing/state/year/class.
6. **Dirty-Input Hygiene:** BOM (`\uFEFF`), zero-width chars (`\u200B–\u200D`), smart/straight quotes, trailing commas/semicolons, `\r\n` vs `\n`, blank lines skipped while preserving original 1-based `lineNumber`.
7. **Duplicates & OCR Hints:** Exact duplicate flagging + counts; `O`/`0` and `I`/`1` swap hints in numeric segments; internal spaces; exact length deltas ("2 characters short" / "1 extra character").

## 3. Property-Based Fuzzing (`tests/property/` with `fast-check`)
Require at least these invariants:
- **Totality (Never Throw):** For arbitrary Unicode strings (`fc.string()`, `fc.fullUnicodeString()`), `parseIdentifier` and `parseBatch` never throw and always return a well-formed typed result.
- **Valid CIN Round-Trip:** Generating valid CINs from `(L|U, 5 digits, valid RoC code, 1850..referenceYear, valid class code, 6 digits)` ALWAYS yields `isValid === true`, `errors.length === 0`, and decoded fields matching the generator inputs exactly.
- **`badRanges` Bounds Safety:** For every error returned across arbitrary strings, every `[start, end]` satisfies `0 <= start <= end <= normalized.length`.
- **Idempotent Normalization:** Sanitizing an already-normalized identifier yields the identical string.

## 4. Playwright Responsive E2E (`tests/e2e/`)
Test against the built static export (`./out` served locally) across **two mandatory viewports**:
- **Desktop:** `1440×900`
- **Mobile:** `375×812`

Required scenarios:
1. **Empty State:** Zero horizontal overflow; clear first-time UX without instructions; sample loader CTA works in 1 click.
2. **Error Diagnostics:** Invalid multi-error CIN + missing-hyphen LLPIN show exact inline error messages and red character highlighting (`badRanges`).
3. **High-Volume Batch (`5,000` rows):** Renders smoothly without freezing, KPI counts match deterministically, filter/search updates rows cleanly (V2 verifies worker progress + virtual scroll).
4. **Mobile Card Layout:** At `375×812`, `document.documentElement.scrollWidth <= window.innerWidth` and stacked cards render with readable identifiers and >= 44px touch targets.
5. **Accessibility Basics:** Keyboard tab order reaches primary controls, theme toggle updates contrast cleanly, modals/drawers dismiss with `Escape`.

## 5. Determinism & Quality Rules
- Assert exact counts (`expect(summary.invalid).toBe(2)`), never loose truthy checks.
- Regression tests for bugs must fail before the fix and pass after.
- Clean up timers, workers, and Playwright contexts cleanly.
- Never use `it.skip` or delete failing tests to silence failures.
