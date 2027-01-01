'use client';

import { Keyboard, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/src/lib/cn';

import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS, isNavItemActive } from './nav-items';
import { ThemeToggle } from './ThemeToggle';

interface SidebarProps {
  readonly collapsed: boolean;
  readonly onToggleCollapsed: () => void;
  readonly onOpenShortcuts: () => void;
}

export function Sidebar({ collapsed, onToggleCollapsed, onOpenShortcuts }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'hidden shrink-0 flex-col bg-shell py-4 transition-[width] duration-150 lg:sticky lg:top-0 lg:flex lg:h-screen',
        collapsed ? 'w-17 px-2.5' : 'w-55 px-3',
      )}
    >
      <div
        className={cn(
          'mb-6 flex items-center',
          collapsed ? 'flex-col gap-2.5' : 'justify-between px-1.5',
        )}
      >
        <Link
          href="/"
          aria-label="FileSure home"
          className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <BrandLogo compact={collapsed} />
        </Link>

        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(item, pathname);
          return (
            <Link
              key={item.id}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-9.5 items-center rounded-lg text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal',
                collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5',
                active
                  ? 'bg-subtle text-ink'
                  : 'text-ink-secondary hover:bg-subtle/60 hover:text-ink',
              )}
            >
              <Icon
                className={cn('h-4 w-4 shrink-0', active ? 'text-ink' : 'text-ink-muted')}
                strokeWidth={active ? 2 : 1.75}
                aria-hidden="true"
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex flex-col gap-1 border-t border-edge pt-3">
        <ThemeToggle variant="row" collapsed={collapsed} />

        <button
          type="button"
          onClick={onOpenShortcuts}
          aria-label="Open keyboard shortcuts"
          title={collapsed ? 'Shortcuts (?)' : undefined}
          className={cn(
            'flex min-h-9.5 w-full items-center rounded-lg text-[13px] font-medium text-ink-secondary transition-colors hover:bg-subtle/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal',
            collapsed ? 'justify-center px-0' : 'justify-between px-2.5',
          )}
        >
          <span className="flex items-center gap-2.5">
            <Keyboard className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            {!collapsed && <span>Shortcuts</span>}
          </span>
          {!collapsed && (
            <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-edge bg-canvas px-1 font-mono text-[10px] text-ink-muted">
              ?
            </kbd>
          )}
        </button>
      </div>
    </aside>
  );
}

interface MobileDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onOpenShortcuts: () => void;
}

export function MobileDrawer({ open, onClose, onOpenShortcuts }: MobileDrawerProps) {
  const pathname = usePathname();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-xs lg:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      <div
        className="flex h-full w-66 max-w-[82vw] flex-col bg-shell p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" onClick={onClose} aria-label="FileSure home" className="inline-flex items-center">
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-secondary hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item, pathname);
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal',
                  active
                    ? 'bg-subtle text-ink'
                    : 'text-ink-secondary hover:bg-subtle/60 hover:text-ink',
                )}
              >
                <Icon
                  className={cn('h-4 w-4 shrink-0', active ? 'text-ink' : 'text-ink-muted')}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 flex flex-col gap-1 border-t border-edge pt-3">
          <ThemeToggle variant="drawer-row" onAfterToggle={onClose} />
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenShortcuts();
            }}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-ink-secondary hover:bg-subtle/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <Keyboard className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Shortcuts</span>
          </button>
        </div>
      </div>
    </div>
  );
}
