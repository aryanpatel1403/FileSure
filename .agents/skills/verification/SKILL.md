---
name: verification
description: Deterministic verification hierarchy (L0–L2 + Static Build) for FileSure's CIN & LLPIN checker. Load when completing any implementation task or before committing/deploying.
---

# Verification Gate Skill

## Mandatory Rule
**No task is complete until every applicable verification command exits `0` and real output is inspected and reported.**

## Verification Levels

### L0 — Typecheck + Lint (Required for every code change)
```bash
npm run typecheck   # tsc --noEmit (strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes)
npm run lint        # eslint . --max-warnings=0
```

### L1 — Unit & Property-Based Tests (Required for engine/util changes)
```bash
npm run test        # vitest run (tests/unit/** + tests/property/**)
```

### L2 — End-to-End Responsive Verification (Required for UI, Worker, or V2 changes)
```bash
npm run build       # next build (must emit clean static ./out)
npm run test:e2e    # playwright test (Desktop 1440x900 + Mobile 375x812 against ./out)
```

### Static Export Sanity Check
Before deploying to GitHub Pages, Vercel, Netlify, or Cloudflare Pages, confirm:
- `./out/index.html` exists and renders without server runtime dependencies.
- Zero runtime `fetch('/api/...')` calls exist in built output.
- Legal disclaimer and sample batch work offline after initial page load.

## Output Reporting Format
Report real results concisely:
```markdown
### Verification Gate Results
- `typecheck`: PASS (0 errors)
- `lint`: PASS (0 errors, 0 warnings)
- `test`: PASS (N passed, 0 failed)
- `build`: PASS (static export ./out generated)
- `test:e2e`: PASS (Desktop 1440px + Mobile 375px) / NOT APPLICABLE (reason)
```

## Common Failures & Fast Fixes
| Failure | Likely Cause | Fix |
|---|---|---|
| `TS2322` with `undefined` on optional field | `exactOptionalPropertyTypes: true` | Omit optional property instead of assigning `undefined` |
| `TS2532` / `TS18048` on array/map lookup | `noUncheckedIndexedAccess: true` | Narrow with explicit `if (!entry) return ...` guard |
| `next build` export failure | `next/image` without `unoptimized: true` or SSR-only API | Remove SSR APIs; keep `images: { unoptimized: true }` |
| Mobile horizontal overflow in E2E | Unconstrained table or wide non-wrapping container | Switch `< 768px` to stacked cards; verify `min-w-0` on flex children |
