import type { DataStore } from '../../data/dataStore';
import type { AccessKey, Entry } from '../../data/types';
import { addDays } from '../../lib/dates';
import { currentKey, periodRange, recordStartDate } from '../../lib/records';
import { completion, type Completion } from '../../lib/stats';

export interface RecordRow {
  id: string;
  key: AccessKey | undefined;
  start: string | null;
  entries: Entry[];
  dates: Set<string>;
  comp30: Completion | null;
  last: Entry | null;
  flagged: number;
}

/** Per-record counts for lists and the overview. Arithmetic only. */
export function recordRows(store: DataStore, today: string): RecordRow[] {
  const keys = store.listKeys();
  return store.listRecords().map((r) => {
    const entries = store.listEntries(r.id);
    const start = recordStartDate(keys, entries, r.id);
    const { start: from, end } = periodRange('30', today, start);
    return {
      id: r.id,
      key: currentKey(keys, r.id),
      start,
      entries,
      dates: new Set(entries.map((e) => e.date)),
      comp30: start ? completion(entries, from, end) : null,
      last: entries.at(-1) ?? null,
      flagged: entries.filter((e) => e.flagged).length,
    };
  });
}

/** Flagged first, then most recent check-in first. */
export function defaultOrder(a: RecordRow, b: RecordRow) {
  return Number(b.flagged > 0) - Number(a.flagged > 0) || (b.last?.date ?? '').localeCompare(a.last?.date ?? '');
}

/** Combined days answered over days in period, across records, for the last `days` days. */
export function caseloadCompletion(rows: RecordRow[], today: string, days: number): Completion {
  let answered = 0;
  let total = 0;
  for (const r of rows) {
    if (!r.start || r.key?.status !== 'active') continue;
    const from = addDays(today, -(days - 1));
    const c = completion(r.entries, from < r.start ? r.start : from, today);
    answered += c.answered;
    total += c.days;
  }
  return { answered, days: total, rate: total === 0 ? null : answered / total };
}
