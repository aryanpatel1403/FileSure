'use client';

import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

interface RouteErrorProps {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}

export default function RouteErrorPage({ error, reset }: RouteErrorProps) {
  useEffect(() => {
    console.error('[RouteError]', error);
  }, [error]);

  return (
    <section
      role="alert"
      aria-labelledby="route-error-title"
      className="mx-auto flex min-h-[60vh] w-full max-w-135 flex-col items-center justify-center px-6 py-16 text-center"
    >
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-error-edge bg-error-soft text-error">
        <AlertTriangle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>

      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-error">
        Unexpected Error
      </p>

      <h1
        id="route-error-title"
        className="mt-2 text-[22px] font-semibold tracking-tight text-ink sm:text-[26px]"
      >
        Something went wrong
      </h1>

      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        We couldn’t render this view. Your pasted CINs and LLPINs are processed strictly in your
        browser and were never sent to a server.
      </p>

      {(error.message || error.digest) && (
        <div className="mt-4 w-full rounded-xl border border-edge-soft bg-elevated px-3.5 py-2.5 text-left font-mono text-[11px] text-ink-muted">
          <p className="break-words">{error.message || 'Unhandled rendering exception'}</p>
          {error.digest && <p className="mt-1 opacity-75">Ref: {error.digest}</p>}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-10.5 items-center gap-2 rounded-xl bg-cta px-4 text-xs font-medium text-cta-fg transition-colors hover:bg-cta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </button>

        <Link
          href="/"
          className="inline-flex min-h-10.5 items-center gap-2 rounded-xl border border-edge bg-elevated px-4 text-xs font-medium text-ink transition-colors hover:border-edge-strong hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Checker
        </Link>
      </div>
    </section>
  );
}
