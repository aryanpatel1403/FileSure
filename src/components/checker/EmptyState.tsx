import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center sm:py-24">
      <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
        Paste CINs or LLPINs above, one per line — or try a sample batch.
      </p>
      <Link
        href="/anatomy"
        className="mt-3 inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        Explore CIN anatomy
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
