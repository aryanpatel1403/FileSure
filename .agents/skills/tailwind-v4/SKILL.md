---
name: tailwind-v4
description: Tailwind CSS v4 CSS-first styling (`@import "tailwindcss";` + `@theme`), semantic design tokens, Flow-inspired light/dark dual theme for filesure.in, Inter + JetBrains Mono typography, tabular-nums, WCAG >= 4.5:1 contrast, and 375px mobile safety. Load before editing globals.css, UI styles, or layout components.
---

# Tailwind CSS v4 & FileSure Design System Skill

> **Aesthetic Direction:** Combine **`filesure.in` financial trust clarity** with the calm, spacious, high-craft dual-theme workspace aesthetic inspired by the project's Flow UI reference: **warm alabaster/stone light mode** (`#F6F5F1` / `#FFFFFF` cards) and **soft obsidian dark mode** (`#141414` / `#1C1C1C` cards), clean hairline borders, generous rounded cards (`12px–16px`), crisp keycap-style monospace segment badges, subtle right-side KPI summary rail, and calm single-accent action hierarchy.

## 1. CSS-First Tailwind v4 Only
Use `@import "tailwindcss";` and `@theme` / `@theme inline` in `app/globals.css`.
- Define custom dark mode variant when supporting a manual theme toggle:
  ```css
  @custom-variant dark (&:where(.dark, .dark *));
  ```
- Define semantic CSS custom properties on `:root` (light mode default) and `.dark` (obsidian dark mode), then expose them via `@theme inline` so every utility class uses semantic tokens (`bg-canvas`, `bg-surface`, `text-ink`, `border-edge`, `text-valid`, `text-invalid`, `text-warning`, `bg-accent-soft`).

## 2. Semantic Token Palette (WCAG 2.1 AA >= 4.5:1 Verified)
Group tokens by **purpose**, never by raw hue names:

| Token | Light Mode (Default — Trust Financial) | Dark Mode (Obsidian Reference) | Usage |
|---|---|---|---|
| `--color-canvas` | `#F6F5F1` (warm alabaster) | `#141414` (soft obsidian) | App backdrop & sidebar canvas |
| `--color-surface` | `#FFFFFF` | `#1C1C1E` | Primary cards, table, drawers |
| `--color-surface-subtle` | `#EFECE6` | `#262629` | Active nav item, zebra tint, keycaps |
| `--color-edge` | `#E3DFD7` | `#2F2F33` | Hairline 1px borders & dividers |
| `--color-ink` | `#18181B` | `#F4F4F2` | Primary headings & identifiers |
| `--color-ink-muted` | `#52525B` | `#A1A1AA` | Secondary metadata, table headers |
| `--color-accent` | `#1E3A8A` (trust navy) | `#93C5FD` / `#F59E0B` subtle keycaps | Primary CTA, focus ring, active tab |
| `--color-valid` | `#15803D` (bg `#DCFCE7`) | `#4ADE80` (bg `#143321`) | Valid CIN/LLPIN status |
| `--color-invalid` | `#B91C1C` (bg `#FEE2E2`) | `#F87171` (bg `#3B1818`) | Invalid status & `badRanges` underline |
| `--color-warning` | `#B45309` (bg `#FEF3C7`) | `#FBBF24` (bg `#3A2A12`) | Duplicate row & OCR typo hints |
| `--color-info` | `#0369A1` (bg `#E0F2FE`) | `#38BDF8` (bg `#122B3B`) | LLP / non-encoded notices & RoC split tag |

Always verify rendered contrast >= **4.5:1** for body/badge text and >= **3:1** for large display text/icons in **both** light and dark modes.

## 3. Typography & Numeric Discipline
- **UI Sans:** `Inter` (`font-sans`) for headings, labels, error explanations, and prose.
- **Identifiers & Segments:** `JetBrains Mono` (`font-mono`) for CINs, LLPINs, line numbers, NIC codes, character ranges, and keycap segment pills.
- **Tabular Numerals:** Apply `tabular-nums` to ALL KPI counts, years, line numbers, parse durations, and registration numbers so columns stay laser-aligned.
- Keep identifier display legible on mobile (`text-[13px] sm:text-sm tracking-[0.02em]`) with `whitespace-nowrap` on CIN codes so 21 characters never wrap mid-code.

## 4. Layout & Responsive Rules (Zero Overflow at 375px)
- **Desktop (`>= 1024px`):** Clean calm chrome inspired by the Flow reference — slim left navigation rail (V2: Checker, Segment Guide, Reference Codes, Saved Samples; V1: compact top trust header), centered primary workspace (Input + Results), optional right-side KPI & Health rail (`~260–280px`) summarizing counts & quick actions.
- **Tablet (`768px–1023px`):** Collapsible rail, KPI strip stacked horizontally above results, table visible with horizontal scroll safety only if strictly required.
- **Mobile (`375px–767px`):** Zero horizontal page overflow (`overflow-x-hidden` is NOT a substitute for fixing width bugs). Switch desktop data table to stacked rounded result cards. All interactive controls and touch targets MUST be **>= 44×44px**.

## 5. Maintainable Utility Discipline
- Cut redundant utilities (`pt-4 pb-4` → `py-4`, `flex flex-row` → `flex`).
- Keep Tailwind class ordering consistent (layout → spacing → sizing → typography → visual → interactive).
- Use fixed variant maps (or `cva`) for shared design-system components (badges, buttons, cards) instead of accepting arbitrary style-overriding `className` props.
- Use smooth `150ms–200ms` transitions for drawer/modal/theme changes and respect `prefers-reduced-motion`.

## 6. Strictly Banned Patterns
- **NO** legacy `tailwind.config.js` / `tailwind.config.ts`.
- **NO** `@apply` to extract repeated component styles—extract React components instead.
- **NO** arbitrary magic pixel values (`p-[17px]`, `text-[13.5px]`) when a scale or `@theme` token fits.
- **NO** raw un-tokenized hex colors scattered through JSX components.
- **NO** dark-mode-only or low-contrast grey-on-cream placeholder text (`#A1A1AA` on `#F6F5F1` fails WCAG AA).
