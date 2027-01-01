import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'sonner';

import { AppShell } from '@/src/components/layout/AppShell';
import { ThemeProvider } from '@/src/components/layout/ThemeProvider';

import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'CIN & LLPIN Checker — FileSure',
  description:
    'Validate and decode Indian 21-character CINs and LLPINs at scale. Instant segment-level diagnostics, all 47 MCA State/RoC codes including the Feb 2026 split, 12 company types, Web Worker batch processing, and 100% browser-local privacy.',
  keywords: [
    'CIN checker',
    'LLPIN validator',
    'MCA CIN decoder',
    'Indian company identity number',
    'RoC code lookup',
    'FileSure',
    'S.O. 4850(E)',
  ],
  icons: {
    icon: [{ url: '/filesure-icon.png', type: 'image/png' }],
    shortcut: '/filesure-icon.png',
    apple: '/filesure-icon.png',
  },
  openGraph: {
    title: 'CIN & LLPIN Checker — FileSure',
    description:
      'Built for Indian CAs, lawyers, and founders. Validate up to 50,000+ CINs and LLPINs privately in your browser.',
    type: 'website',
    siteName: 'FileSure',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F4F0' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' },
  ],
};

/**
 * Zero-FOUC dark-mode preload script that NEVER mutates `<html>` attributes,
 * avoiding React hydration mismatches without needing `suppressHydrationWarning`.
 * It injects a temporary `<style id="fs-theme-preload">` into `<head>` only when
 * dark mode is persisted, which `ThemeProvider` removes after hydration completes.
 */
const DARK_PRELOAD_SCRIPT = `(function(){try{if(localStorage.getItem('filesure-theme')!=='dark')return;var s=document.createElement('style');s.id='fs-theme-preload';s.textContent=':root{color-scheme:dark;--bg-shell:#141413;--bg-canvas:#1A1A19;--bg-elevated:#20201E;--bg-subtle:#262624;--border-canvas:#2A2A28;--border-elevated:#2E2E2B;--border-strong:#40403B;--text-primary:#F4F3EF;--text-secondary:#A6A49D;--text-muted:#8E8C85;--cta-bg:#F4F3EF;--cta-fg:#141413;--cta-hover:#E2E0D9;--accent-teal:#2DD4BF;--accent-teal-soft:#132A27;--accent-teal-border:#1E4C46;--accent-error:#FB7185;--accent-error-soft:#2A161B;--accent-error-border:#55232E;--accent-amber-soft:#332410;--accent-amber-border:#66491A;--accent-amber-ink:#FCD34D;--accent-info:#38BDF8;--accent-info-soft:#122633;--accent-info-border:#1E4761;}';document.head.appendChild(s);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: DARK_PRELOAD_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-shell font-sans text-ink antialiased transition-colors duration-150">
        <ThemeProvider>
          <AppShell>{children}</AppShell>
          <Toaster
            position="bottom-right"
            toastOptions={{
              className:
                '!border !border-edge !bg-cta !text-cta-fg !text-xs !font-medium !rounded-xl',
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
