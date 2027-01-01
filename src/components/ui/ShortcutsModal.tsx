'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface ShortcutsModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['Ctrl', 'V'], label: 'Focus batch input & paste from clipboard (⌘V on Mac)' },
  { keys: ['/'], label: 'Jump to inline search filter' },
  { keys: ['↑', '↓'], label: 'Navigate visible results rows' },
  { keys: ['Enter'], label: 'Open Row Inspector for highlighted row' },
  { keys: ['Esc'], label: 'Close Inspector Drawer or this modal' },
  { keys: ['?'], label: 'Toggle keyboard shortcuts help' },
] as const;

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-edge bg-canvas p-5 text-ink focus:outline-none">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Ergonomics
              </p>
              <Dialog.Title className="text-lg font-semibold tracking-tight">
                Keyboard shortcuts
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close shortcuts dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-edge text-ink-secondary transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="sr-only">
            Keyboard shortcuts for navigating and inspecting CIN and LLPIN results.
          </Dialog.Description>

          <ul className="divide-y divide-edge-soft">
            {SHORTCUTS.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="text-ink-secondary">{item.label}</span>
                <span className="flex shrink-0 items-center gap-1">
                  {item.keys.map((key) => (
                    <kbd
                      key={key}
                      className="inline-flex min-w-6.5 items-center justify-center rounded-md border border-amber-edge bg-amber-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-ink"
                    >
                      {key}
                    </kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-xs text-ink-muted">
            Press <span className="font-mono text-ink">?</span> anywhere outside the text box to
            reopen this guide.
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
