import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CheckerWorkspace } from '@/src/components/checker/CheckerWorkspace';

export const metadata: Metadata = {
  title: 'CIN & LLPIN Batch Checker — FileSure',
  description:
    'Validate and decode Indian 21-character CINs and LLPINs privately in your browser. Supports all 47 MCA State/RoC codes, 12 company classes, CSV upload/export, and 50k+ rows.',
};

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-260 px-4 py-6 sm:px-8 sm:py-8" aria-busy="true">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-elevated" />
          <div className="mt-5 h-36 animate-pulse rounded-xl border border-edge-soft bg-elevated" />
        </div>
      }
    >
      <CheckerWorkspace />
    </Suspense>
  );
}
