'use client';

import { useEffect, useState } from 'react';

import { ShortcutsModal } from '../ui/ShortcutsModal';

import { MobileHeader } from './MobileHeader';
import { MobileDrawer, Sidebar } from './Sidebar';
import { SiteFooter } from './SiteFooter';

const SIDEBAR_STORAGE_KEY = 'filesure-sidebar-collapsed';

interface AppShellProps {
  readonly children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    const syncCollapsed = () => {
      try {
        setCollapsed(localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1');
      } catch {
        // Ignore storage restrictions
      }
    };
    syncCollapsed();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable === true;

      if (!inEditable && event.key === '?') {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
      } else if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <>
      <div className="flex min-h-screen flex-col bg-shell lg:flex-row">
        <MobileHeader onOpenMenu={() => setMobileMenuOpen(true)} />

        <Sidebar
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
          onOpenShortcuts={() => setShortcutsOpen(true)}
        />

        <MobileDrawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onOpenShortcuts={() => setShortcutsOpen(true)}
        />

        <main className="flex min-w-0 flex-1 flex-col px-2 pb-2 lg:py-3 lg:pl-0 lg:pr-3">
          <div className="flex min-h-[calc(100vh-60px)] flex-1 flex-col rounded-2xl border border-edge bg-canvas transition-colors duration-150 lg:min-h-[calc(100vh-24px)]">
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </div>
        </main>
      </div>

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </>
  );
}
