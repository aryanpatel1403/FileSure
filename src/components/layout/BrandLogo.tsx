import Image from 'next/image';

import { cn } from '@/src/lib/cn';

interface BrandLogoProps {
  /** Renders `public/filesure-icon.png` when the desktop sidebar is collapsed. */
  readonly compact?: boolean;
  readonly className?: string;
}

/**
 * Canonical FileSure brand logo backed by `public/logo-dark.png` (wordmark)
 * and `public/filesure-icon.png` (collapsed mark & favicon).
 */
export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  if (compact) {
    return (
      <Image
        src="/filesure-icon.png"
        alt="FileSure"
        width={24}
        height={24}
        priority
        className={cn('h-6 w-6 shrink-0 select-none', className)}
      />
    );
  }

  return (
    <Image
      src="/logo-dark.png"
      alt="FileSure"
      width={135}
      height={20}
      priority
      className={cn('h-5 w-auto shrink-0 select-none', className)}
    />
  );
}
