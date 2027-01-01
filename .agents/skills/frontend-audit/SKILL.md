---
name: frontend-audit
description: Audit frontend quality, 5-state UX completeness, React effect purity, keyboard focus/accessibility (WCAG 2.1 AA), and main-thread performance for FileSure's CIN & LLPIN checker. Load when reviewing pages, components, tables, drawers, or modals.
---

# Frontend Quality & 5-State UX Audit Skill

> **Target:** Zero blank screens, zero CLS, zero horizontal mobile overflow, clean effect purity, and full WCAG 2.1 AA compliance for CAs, lawyers, and business owners using `filesure.in`.

## 1. The 5-State UX Completeness Checklist
Every interactive view, table, drawer, or modal MUST intentionally handle all 5 states:

| State | Required Implementation | Pass Criteria |
|---|---|---|
| **1. Empty** | Clear hero/purpose copy + 1-click Sample Batch button + (V2) interactive 6-segment CIN Anatomy Explorer | Understandable in < 5 seconds with zero instructions |
| **2. Processing / Loading** | Instant result on `< 1,000` lines; inline progress bar & cancel affordance on `>= 1,000` lines (Web Worker) | Zero UI freeze, zero CLS |
| **3. Error / Invalid Input** | Exact segment-level diagnostics + red `badRanges` character underlining + actionable OCR/hyphen hints | Never crashes, never shows opaque "Invalid format" |
| **4. Success / Populated** | Clean desktop table (`>= 768px`) / stacked cards (`< 768px`) + KPI counts + legal disclaimer | Works on 375px phone and 1440px laptop |
| **5. Filtered-Empty / Copy Feedback** | Friendly "No matching rows" with "Reset filters" CTA; instant "Copied N rows" feedback | Clear recovery path + immediate feedback (`< 16ms`) |

## 2. React Quality & Effect Purity
- [ ] **No Unnecessary `useEffect`:** Derive filtered arrays, counts, and labels directly during render or with `useMemo`—never sync derived state inside `useEffect`.
- [ ] **Cleanup Guaranteed:** Cancel Web Worker jobs, revoke `ObjectURL` downloads, and remove keyboard/drag listeners in cleanup returns.
- [ ] **Push `'use client'` Down:** Route shell (`layout.tsx`, `page.tsx`) stays Server Component; interactive controls are isolated client leaves.
- [ ] **Single Source of Truth:** Desktop table and mobile card list read from the exact same filtered/sorted dataset.

## 3. Accessibility (WCAG 2.1 AA) Audit
- [ ] Semantic landmarks: `<header>`, `<main>`, `<nav>`, `<section>`, `<footer>`.
- [ ] Buttons are `<button type="button">`, never clickable `<div>` elements.
- [ ] Icon-only buttons (copy, clear, close drawer, theme toggle) carry explicit `aria-label` attributes.
- [ ] Modals & Inspector drawer trap keyboard focus, support `Tab`/`Shift+Tab`, restore focus on close, and dismiss on `Escape`.
- [ ] Live regions (`aria-live="polite"`) announce batch parse completion and clipboard copy confirmations.
- [ ] Color contrast >= **4.5:1** for body text/badges and >= **3:1** for large text/icons in **both** light and dark modes.
- [ ] Color is never the sole indicator of validity—pair icons + text labels (`Valid`, `Invalid`, `Duplicate`) with color.
- [ ] Mobile touch targets >= **44×44px**.

## 4. Main-Thread & Very-Long-Input Safety
- [ ] Virtualized rendering for large batches (V2: `@tanstack/react-virtual`).
- [ ] Safe handling of huge pasted text (e.g., 50,000+ lines) without crashing browser memory or freezing typing.
- [ ] Zero horizontal document overflow (`scrollWidth <= innerWidth`) at `375px` width.
