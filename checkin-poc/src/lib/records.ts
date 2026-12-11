import type { AccessKey, Entry } from '../data/types';
import { addDays, toDateKey } from './dates';

/** First day the record was in use: its earliest key redemption or entry. Null if never linked. */
export function recordStartDate(keys: readonly AccessKey[], entries: readonly Entry[], recordId: string): string | null {
  const dates = [
    ...keys.filter((k) => k.recordId === recordId && k.redeemedAt).map((k) => toDateKey(new Date(k.redeemedAt!))),
    ...entries.filter((e) => e.recordId === recordId).map((e) => e.date),
  ].sort();
  return dates[0] ?? null;
}

/** The record's newest key that is not revoked, or else its newest key. */
export function currentKey(keys: readonly AccessKey[], recordId: string): AccessKey | undefined {
  const mine = keys.filter((k) => k.recordId === recordId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return mine.filter((k) => k.status !== 'revoked').at(-1) ?? mine.at(-1);
}

export type Period = '30' | '90' | 'all';
export const PERIODS: { id: Period; label: string }[] = [
  { id: '30', label: '30 days' },
  { id: '90', label: '90 days' },
  { id: 'all', label: 'All' },
];

/** Period ending today, never starting before the record was in use. */
export function periodRange(period: Period, today: string, recordStart: string | null): { start: string; end: string } {
  const begin = recordStart ?? today;
  if (period === 'all') return { start: begin, end: today };
  const start = addDays(today, -(Number(period) - 1));
  return { start: start < begin ? begin : start, end: today };
}

export const pct = (rate: number | null) => (rate === null ? '—' : `${Math.round(rate * 100)}%`);
