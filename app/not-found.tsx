import { ArrowLeft, Compass, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page Not Found — FileSure',
  description: 'The requested page could not be found. Return to the FileSure CIN & LLPIN Checker.',
};

export default function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto flex min-h-[60vh] w-full max-w-135 flex-col items-center justify-center px-6 py-16 text-center"
    >
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-edge bg-elevated text-ink-muted">
        <Compass className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>

      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-teal tabular-nums">
        404 · Unavailable
      </p>

      <h1
        id="not-found-title"
        className="mt-2 text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]"
      >
        This page isn’t available
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        The link you followed may be outdated or mistyped. All validation tools live right in the
        sidebar — head back to the checker or look up MCA codes.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/"
          className="inline-flex min-h-10.5 items-center gap-2 rounded-xl bg-cta px-4 text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Checker
        </Link>

        <Link
          href="/states"
          className="inline-flex min-h-10.5 items-center gap-2 rounded-xl border border-edge bg-elevated px-4 text-xs font-medium text-ink transition-colors hover:border-edge-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <MapPin className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          State &amp; RoC Codes
        </Link>
      </div>
    </section>
  );
}
