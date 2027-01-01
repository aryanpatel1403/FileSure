---
name: nextjs-app-router
description: Next.js 16 App Router conventions with static export (`output: "export"`), Server vs. "use client" boundaries, metadata/SEO API, and font optimization for FileSure's zero-backend CIN & LLPIN checker. Load before editing app/, layout.tsx, page.tsx, or next.config.ts.
---

# Next.js App Router & Static Export Skill

> **Target:** Static-first Next.js 16 App Router architecture deployable free on Vercel, Netlify, Cloudflare Pages, or GitHub Pages (`./out`).

## 1. Installed Baseline Check
Before editing routes or config, verify the installed Next.js version in `package.json` (`next 16.x`) and consult `node_modules/next/dist/docs/` for any API changes. Do not rely on outdated Next.js 12/13/14 idioms.

## 2. Static Export Mandate (`output: "export"`)
`next.config.ts` MUST configure static export for both V1 and V2:

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
```

- For GitHub Pages subpath hosting (optional deployment target), read an optional `NEXT_PUBLIC_BASE_PATH` or `basePath` env at build time only—never hardcode broken root-relative asset paths.
- Keep `trailingSlash: false` unless a static host requires otherwise.

## 3. Server vs. `"use client"` Boundaries
- **Server Components by Default:** `app/layout.tsx` and `app/page.tsx` MUST remain Server Components (no `'use client'` at route root).
- **Push `'use client'` to Interactive Leaves:** Add `'use client'` only to components that hold state, attach event listeners, access `window`/`navigator.clipboard`, spawn Web Workers, or read uploaded files.
- **No Blocking CPU in RSC:** Static HTML renders the shell, heading, SEO metadata, and initial empty-state skeleton instantly.

## 4. Metadata, Fonts & Zero-CLS Shell
- Export typed `metadata: Metadata` from `app/layout.tsx` with title, description, canonical `filesure.in` Open Graph tags, Twitter card, and structured keywords (Indian CIN checker, LLPIN validator, MCA RoC code lookup).
- Load `Inter` and `JetBrains_Mono` via `next/font/google` with `variable: '--font-inter'` and `variable: '--font-jetbrains-mono'`, `display: 'swap'`, attaching CSS variables to `<html>`.
- Include a no-flash theme initialization script (or `suppressHydrationWarning` on `<html>`) when implementing the light/dark theme toggle so dark mode never flashes white on reload.

## 5. Strictly Banned Patterns
- **NO** Pages Router (`pages/`, `getStaticProps`, `getServerSideProps`, `next/head`).
- **NO** API routes (`app/api/**`), Route Handlers requiring Node runtime, Middleware, or Server Actions (`'use server'`).
- **NO** `cookies()`, `headers()`, dynamic `searchParams` server reads, or `export const dynamic = 'force-dynamic'`.
- **NO** `next/image` optimization assumptions without `images: { unoptimized: true }`.
- **NO** importing `src/core/cin-engine/` through a React hook wrapper when a pure function call or Worker message suffices.
