---
name: tanstack-virtual-table
description: High-scale batch results rendering using `@tanstack/react-table` v8, `@tanstack/react-virtual` v3 (50,000+ rows at 60fps), dedicated Web Worker offloading (`>= 1,000` lines) with `jobId` cancellation, Zustand UI state, and `768px` desktop-table / mobile-card switching. Load when building V2 table, worker, or store layers.
---

# TanStack Virtual Table & Web Worker Skill (V1 Live)

> **Scope:** Active in **V1 (Live Static Core)**. Powered by `src/lib/batchRunner.ts`, `src/workers/cin.worker.ts`, `src/store/useCheckerStore.ts`, `src/components/checker/VirtualizedTable.tsx`, and `src/components/checker/MobileCardList.tsx`.

## 1. Web Worker Offloading Threshold & `jobId` Cancellation
- **Below 1,000 non-empty lines:** Execute `parseBatch(text)` synchronously on the main thread (typically `< 5ms`) for zero message-serialization overhead and instant feedback.
- **`>= 1,000` non-empty lines:** Offload parsing to a dedicated module worker:
  ```ts
  const worker = new Worker(new URL('../workers/cin.worker.ts', import.meta.url));
  ```
- **Stale-Response Cancellation (`jobId`):**
  - Increment a monotonic `jobIdRef.current` on every new parse request.
  - Send `{ type: 'PARSE_BATCH', jobId, rawText, referenceYear }`.
  - Worker emits periodic `{ type: 'PROGRESS', jobId, processed, total }` chunks (e.g., every `1,000`–`2,500` lines) and finally `{ type: 'COMPLETE', jobId, result }`.
  - UI MUST ignore any message where `event.data.jobId !== jobIdRef.current`.
  - Terminate superseded workers or cancel in-flight jobs deterministically on unmount (`useEffect` cleanup).

## 2. Table & Virtualization Architecture (`50,000+` Rows at 60fps)
- Use **`@tanstack/react-table` v8** for typed column definitions, sorting, filtering (status, entity kind, listed, state/RoC, duplicates), and global search.
- Pair with **`@tanstack/react-virtual` v3** (`useVirtualizer`) on the **single scroll container**:
  - Fixed or reliably estimated row height (`estimateSize: () => 56`, `overscan: 10`).
  - Only render visible rows + overscan buffer; never mount 50,000 DOM `<tr>` nodes.
  - Compute stable row keys from original 1-based `lineNumber`.
  - Keep `tabular-nums` and explicit column widths/min-widths so scrolling causes zero layout jitter.
- **Sticky Header:** Keep column headers sticky inside the scroll viewport with opaque `bg-surface` backdrop and subtle bottom border.
- **Debounce Search:** Debounce text search by `150ms–250ms` (or use `useDeferredValue`) so typing stays buttery at 50,000 rows without hurting perceived instantness on small batches.

## 3. Responsive Switching (`768px` Breakpoint)
- **Desktop / Tablet (`>= 768px`, `md:`):** Render virtualized data table (`<table>` semantic structure or accessible `role="table"` with keyboard row selection).
- **Mobile (`< 768px`):** Render virtualized stacked **result cards** showing status pill, highlighted monospace identifier, entity type, state/RoC, year, company class, and inline error summary—never force horizontal table panning on a phone.
- Both views MUST read from the **same** filtered/sorted `table.getRowModel().rows` array so filters, counts, search, and row inspector stay perfectly synchronized.

## 4. State Ownership (Zustand)
- Keep UI filter/UI state in a small Zustand store (`src/store/checker-store.ts`): active filter pill, selected state code, search query, selected `lineNumber` for the slide-over Row Inspector drawer, and open modal state.
- Keep large parsed row arrays in a shallow ref/non-persisted store slice (never persist 50,000 rows into `localStorage`!).

## 5. Memory & Performance Hygiene
- Export CSV via `Blob` + `URL.createObjectURL` and immediately call `URL.revokeObjectURL` after triggering download.
- Never copy/clone full 50k-row arrays inside `.map()` per keystroke.
- Wrap heavy `renderHighlightedCode(normalized, badRanges)` cells cleanly with simple index slicing—no `dangerouslySetInnerHTML`.

## 6. Strictly Banned Patterns
- **NO** rendering unvirtualized `rows.map(...)` for `> 100` rows.
- **NO** accepting stale worker responses without `jobId` equality checks.
- **NO** persisting batch inputs/results to `localStorage` or sending them to analytics/network.
- **NO** `dangerouslySetInnerHTML` for error underlining or highlighting.
- **NO** importing React or DOM APIs inside `src/workers/cin.worker.ts`.
