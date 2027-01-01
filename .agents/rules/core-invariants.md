---
trigger: always_on
description: Core engineering invariants for FileSure's CIN & LLPIN Batch Checker.
---

# FileSure CIN Checker — Core Invariants

> **Doctrine:** Build the smallest, clearest, fastest, safest, most deterministic client-side checker for `filesure.in`—every shared domain rule defined once in `src/core/cin-engine/`, zero speculative abstractions, every meaningful behavior tested, and zero runtime backend dependency.

## 1. Read Before Modify
Always read the full contents of every target file before editing. Never speculate from filenames alone.

## 2. Verify Before Done
A task is incomplete until applicable deterministic checks pass:
1. `npm run typecheck` (L0 — strict TypeScript, zero errors)
2. `npm run lint` (L0 — ESLint, zero warnings)
3. `npm run test` (L1 — Vitest unit + `fast-check` property tests)
4. `npm run test:e2e` (L2 — Playwright desktop + mobile, required for UI/V2 changes)
5. `npm run build` (Static export `./out` succeeds with zero errors)

## 3. Secrets — Absolute Prohibition
Never read, display, log, or commit `.env*`, `*.key`, `*.pem`, `id_rsa*`, or `credentials*`.

## 4. Pure Domain Engine Boundary
- `src/core/cin-engine/` MUST have zero imports from `react`, `react-dom`, `next`, DOM globals, or Web Worker APIs.
- All MCA code tables, segment parsers, sanitization rules, OCR heuristics, and error formatting live exclusively inside `src/core/cin-engine/`. UI components consume typed results and never duplicate validation regexes.

## 5. Error Integrity & Root Cause Discipline
- Never swallow errors silently or return fake valid statuses on malformed input.
- Never collapse CIN validation into a single opaque regex.
- Never throw uncaught exceptions from the parser on arbitrary Unicode or pathological strings.

## 6. Zero Cleverness Tax & Scope Discipline
- Prefer explicit, typed primitives over speculative wrappers.
- Only modify files inside the current task's explicit scope; avoid opportunistic edits to unrelated files.

## 7. Two-Attempt Escalation Rule
If a compiler, test, or build error is not resolved after **2 consecutive attempts**, stop immediately, preserve working state, report the exact diagnostics, and escalate for human review.

## 8. Non-Interactive Shell Discipline
Run all terminal commands with non-interactive flags. Never run destructive commands (`rm -rf`, `git push --force`, `git reset --hard`) without explicit human approval.
