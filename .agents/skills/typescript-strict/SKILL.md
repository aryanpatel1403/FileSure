---
name: typescript-strict
description: Strict TypeScript modeling (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), discriminated unions, zero `any`, and pure functional domain design for FileSure's CIN & LLPIN engine. Load when authoring types, parser interfaces, or refactors.
---

# Strict TypeScript & Pure Domain Design Skill

> **Target:** Compile-time exhaustiveness and zero runtime surprises across `src/core/cin-engine/`, Web Worker boundaries, and React components.

## 1. Required `tsconfig.json` Flags
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitOverride": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true
  }
}
```

## 2. Canonical Result Shape (Discriminated Unions)
Model outcomes so invalid access is unrepresentable and UI `switch` statements are exhaustive:

```ts
export type BadRange = readonly [start: number, end: number]; // 0-based, end-exclusive

export type ValidationErrorCode =
  | 'EMPTY_AFTER_SANITIZE'
  | 'INVALID_LENGTH'
  | 'INTERNAL_WHITESPACE'
  | 'NON_ASCII_OR_INVALID_CHAR'
  | 'INVALID_LISTING_STATUS'
  | 'INVALID_NIC_CODE'
  | 'INVALID_STATE_ROC_CODE'
  | 'INVALID_INCORP_YEAR'
  | 'INVALID_COMPANY_TYPE'
  | 'INVALID_REGISTRATION_NO'
  | 'LLPIN_MISSING_HYPHEN'
  | 'LLPIN_INVALID_FORMAT';

export interface DiagnosticError {
  readonly code: ValidationErrorCode;
  readonly segment: string;
  readonly positions: string; // 1-based human label, e.g. "Pos 7–8"
  readonly message: string;
  readonly hint?: string; // Actionable fix / OCR suggestion
  readonly badRanges: readonly BadRange[];
}

export interface CinDecodedFields {
  readonly listingStatus: 'L' | 'U';
  readonly listingLabel: 'Listed' | 'Unlisted';
  readonly nicCode: string;
  readonly nicDivisionHint: string;
  readonly stateCode: string;
  readonly stateName: string;
  readonly rocOffice: string;
  readonly isLegacyCode: boolean;
  readonly isFeb2026Split: boolean;
  readonly yearOfIncorporation: number;
  readonly companyTypeCode: string;
  readonly companyTypeLabel: string;
  readonly registrationNumber: string;
}
```

- Because `exactOptionalPropertyTypes: true` is active, omit optional keys (`hint`) rather than passing `hint: undefined`.
- Return immutable `readonly` arrays and objects from every engine function.

## 3. Pure Functional Engine Rules
- Every function in `src/core/cin-engine/` MUST be deterministic for a given `(input, options)` pair.
- **Dynamic Year Injection for Testability:** Accept an optional `referenceYear?: number` parameter defaulting to `new Date().getFullYear()` so tests remain deterministic across calendar rollovers while runtime always checks the live current year.
- **Zero Side Effects:** No module-level mutable caches, no `console.log`, no DOM calls, no throwing on malformed user input.
- **Lookup Maps:** Type static tables (`ROC_CODES`, `COMPANY_TYPE_CODES`, `NIC_DIVISIONS`) with `as const satisfies Readonly<Record<string, ...>>` and perform lookups safely under `noUncheckedIndexedAccess` (`const info = ROC_CODES[code]; if (!info) ...`).

## 4. Worker Boundary Validation
Validate incoming `postMessage` payloads with explicit runtime type guards (no blind `as WorkerResponse` casts) before updating UI state.

## 5. Strictly Banned Patterns
- **NO** `any`, `Function`, `object`, or `@ts-ignore` (use `@ts-expect-error` with an explanatory comment only if forced by a third-party d.ts bug).
- **NO** non-null assertions (`!`) on indexed lookups or parsed substrings.
- **NO** enums with runtime emit—use string literal unions and `as const` objects.
- **NO** implicit `any` in callbacks, map handlers, or worker event listeners.
