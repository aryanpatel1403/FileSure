'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'filesure-theme';
const PRELOAD_STYLE_ID = 'fs-theme-preload';

interface ThemeContextValue {
  readonly theme: ThemeMode;
  readonly resolvedTheme: ThemeMode;
  readonly setTheme: (next: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  resolvedTheme: 'light',
  setTheme: () => {},
});

function readStoredTheme(): ThemeMode {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyThemeToDom(mode: ThemeMode): void {
  document.documentElement.classList.toggle('dark', mode === 'dark');
  document.getElementById(PRELOAD_STYLE_ID)?.remove();
}

/**
 * Hydration-safe ThemeProvider:
 * - SSR and initial client render stay `'light'` so `<html>` attributes match 1:1.
 * - Pre-paint dark mode is painted via `<style id="fs-theme-preload">` in `app/layout.tsx`.
 * - Post-hydration effect reconciles `.dark` onto `<html>` and cleans up the preload tag.
 */
export function ThemeProvider({ children }: { readonly children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');

  useEffect(() => {
    const sync = () => {
      const stored = readStoredTheme();
      applyThemeToDom(stored);
      setThemeState(stored);
    };
    sync();

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next: ThemeMode = event.newValue === 'dark' ? 'dark' : 'light';
      applyThemeToDom(next);
      setThemeState(next);
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeToDom(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme: theme, setTheme }),
    [theme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
