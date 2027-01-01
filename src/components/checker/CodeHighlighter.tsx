import type { BadRange, DiagnosticError } from '@/src/core/cin-engine';
import { cn } from '@/src/lib/cn';

interface CodeHighlighterProps {
  readonly value: string;
  readonly errors?: readonly DiagnosticError[];
  readonly className?: string;
}

function mergeOverlappingRanges(ranges: readonly BadRange[], maxLen: number): BadRange[] {
  const valid = ranges
    .map(([start, end]): BadRange => [
      Math.max(0, Math.min(start, maxLen)),
      Math.max(0, Math.min(end, maxLen)),
    ])
    .filter(([start, end]) => end > start)
    .sort((a, b) => a[0] - b[0]);

  const merged: BadRange[] = [];
  for (const [start, end] of valid) {
    const prev = merged[merged.length - 1];
    if (prev && start <= prev[1]) {
      merged[merged.length - 1] = [prev[0], Math.max(prev[1], end)];
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

export function CodeHighlighter({ value, errors = [], className }: CodeHighlighterProps) {
  const allRanges: BadRange[] = [];
  for (const err of errors) {
    for (const range of err.badRanges) {
      allRanges.push(range);
    }
  }

  const merged = mergeOverlappingRanges(allRanges, value.length);
  if (merged.length === 0) {
    return <span className={cn('font-mono tabular-nums', className)}>{value}</span>;
  }

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (let i = 0; i < merged.length; i++) {
    const range = merged[i];
    if (!range) continue;
    const [start, end] = range;

    if (start > cursor) {
      parts.push(<span key={`ok-${i}`}>{value.slice(cursor, start)}</span>);
    }
    parts.push(
      <mark
        key={`bad-${i}`}
        className="rounded-xs bg-error-soft px-px font-semibold text-error underline decoration-error decoration-2 underline-offset-2"
      >
        {value.slice(start, end)}
      </mark>,
    );
    cursor = end;
  }

  if (cursor < value.length) {
    parts.push(<span key="ok-tail">{value.slice(cursor)}</span>);
  }

  return <span className={cn('font-mono tabular-nums', className)}>{parts}</span>;
}
