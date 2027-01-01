'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';

import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';

interface MobileHeaderProps {
  readonly onOpenMenu: () => void;
}

export function MobileHeader({ onOpenMenu }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-13 items-center justify-between bg-shell/95 px-2.5 backdrop-blur-sm lg:hidden">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <Link
          href="/"
          aria-label="FileSure home"
          className="inline-flex min-h-10 items-center rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <BrandLogo className="h-4.5" />
        </Link>
      </div>

      <ThemeToggle variant="icon" />
    </header>
  );
}
