// Arithmetic only: counts, averages, rolling averages, reshaping. No interpretation.
import type { ScoredItemId } from '../config';
import type { Entry } from '../data/types';
import { daysInclusive, eachDay, monthBounds } from './dates';

export interface Completion {
  answered: number;
  days: number;
  /** answered / days, or null when the period has no days. */
  rate: number | null;
}

/** Days with an entry out of days in [start, end], inclusive. */
export function completion(entries: readonly Entry[], start: string, end: string): Completion {
  const days = daysInclusive(start, end);
  const dates = new Set(entries.filter((e) => e.date >= start && e.date <= end).map((e) => e.date));
  return { answered: dates.size, days, rate: days === 0 ? null : dates.size / days };
}

export interface SeriesPoint {
  date: string;
  value: number | null;
}

/** One point per calendar day. Missed days are null so charts draw gaps. */
export function dailySeries(entries: readonly Entry[], item: ScoredItemId, start: string, end: string): SeriesPoint[] {
  const byDate = new Map(entries.map((e) => [e.date, e.scores[item]]));
  return eachDay(start, end).map((date) => ({ date, value: byDate.get(date) ?? null }));
}

/**
 * Trailing rolling average over `window` calendar days, computed only on days
 * that have a value, from the values entered in that window. Missed days stay null.
 */
export function rollingAverage(series: readonly SeriesPoint[], window = 7): (number | null)[] {
  return series.map((p, i) => {
    if (p.value === null) return null;
    const vals = series
      .slice(Math.max(0, i - window + 1), i + 1)
      .map((q) => q.value)
      .filter((v): v is number => v !== null);
    return mean(vals);
  });
}

export function mean(values: readonly number[]): number | null {
  return values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length;
}

export type OverlayRow = { day: number } & { [month: string]: number | null };

/** Rows for days 1..31; each selected month is a column, null where no entry. */
export function monthOverlay(entries: readonly Entry[], item: ScoredItemId, months: readonly string[]): OverlayRow[] {
  const byDate = new Map(entries.map((e) => [e.date, e.scores[item]]));
  const rows: OverlayRow[] = [];
  for (let day = 1; day <= 31; day++) {
    const row = { day } as OverlayRow;
    for (const m of months) {
      const { end } = monthBounds(m);
      const date = `${m}-${String(day).padStart(2, '0')}`;
      row[m] = date <= end ? (byDate.get(date) ?? null) : null;
    }
    rows.push(row);
  }
  return rows;
}

/** Distinct "YYYY-MM" months that contain at least one entry, ascending. */
export function monthsWithEntries(entries: readonly Entry[]): string[] {
  return [...new Set(entries.map((e) => e.date.slice(0, 7)))].sort();
}

/**
 * Days in [start, end] with an entry whose rating is at or above `threshold`.
 * A count under a disclosed rule; it does not judge whether any criterion is met.
 */
export function daysAtOrAbove(entries: readonly Entry[], item: ScoredItemId, threshold: number, start: string, end: string) {
  const inRange = entries.filter((e) => e.date >= start && e.date <= end);
  return { count: inRange.filter((e) => e.scores[item] >= threshold).length, answered: inRange.length };
}
