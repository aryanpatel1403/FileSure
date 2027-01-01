'use client';

import { Moon, Sun } from 'lucide-react';

import { cn } from '@/src/lib/cn';

import { useTheme } from './ThemeProvider';

interface ThemeToggleProps {
  readonly variant?: 'icon' | 'row' | 'drawer-row';
  readonly collapsed?: boolean;
  readonly onAfterToggle?: () => void;
}

export function ThemeToggle({
  variant = 'icon',
  collapsed = false,
  onAfterToggle,
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const handleToggle = () => {
    setTheme(isDark ? 'light' : 'dark');
    onAfterToggle?.();
  };

  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-label={label}
        title={label}
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        {isDark ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={collapsed ? (isDark ? 'Light mode' : 'Dark mode') : undefined}
      className={cn(
        'flex w-full items-center rounded-lg font-medium text-ink-secondary transition-colors hover:bg-subtle/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal',
        variant === 'drawer-row' ? 'min-h-11 gap-2.5 px-3 text-sm' : 'min-h-9.5 text-[13px]',
        variant === 'row' && (collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'),
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      )}
      {!collapsed && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
