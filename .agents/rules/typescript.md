---
trigger: model_decision
description: Strict TypeScript conventions for FileSure CIN & LLPIN Batch Checker. Load when editing tsconfig.json, domain types, parser contracts, or component props.
---

# FileSure CIN Checker — TypeScript Rules

## 1. Required Compiler Strictness
Enforce all of the following in `tsconfig.json`:
- `strict: true`
- `noUncheckedIndexedAccess: true` (array/record lookups return `T | undefined`)
- `exactOptionalPropertyTypes: true` (`{ a?: string }` rejects `{ a: undefined }`)
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `noImplicitOverride: true`
- `isolatedModules: true`

## 2. Zero `any` Policy
- Never use `any` or unsafe `as unknown as T` casts to bypass narrowing.
- Use `unknown` at untrusted boundaries (file upload text, `postMessage` worker payloads, `localStorage`).

## 3. Domain Modeling Standards
- Prefer **discriminated unions** for parse outcomes (`kind: 'cin' | 'llpin' | 'unknown'`, `isValid: true | false`) so UI rendering is exhaustive (`switch` with `never` check).
- Use `readonly` arrays, tuples, and properties for all parser outputs and MCA lookup maps.
- Use `as const` and `satisfies` for static lookup tables (47 RoC codes, 12 company types, NIC divisions) to preserve literal union keys without losing shape checks.
- Export `BadRange = readonly [start: number, end: number]` (0-based, end-exclusive UTF-16 code-unit slice indices against the normalized string).
- Prefer explicit named types over inheritance.

## 4. Import Discipline
- Order imports: (1) Node/runtime types, (2) external packages, (3) `@/` internal absolute imports, (4) relative imports within the same module.
- Use `import type` for type-only imports (`verbatimModuleSyntax` friendly).
- Never import from `react`, `next/*`, or DOM libs inside `src/core/cin-engine/`.
