import { describe, expect, it } from 'vitest';
import type { Entry } from '../src/data/types';
import { scores } from './helpers';
import { completion, dailySeries, monthOverlay, monthsWithEntries, rollingAverage } from '../src/lib/stats';
import { addDays } from '../src/lib/dates';
import { freshStore } from './helpers';

const entry = (date: string, value: number): Entry => ({
  id: date,
  recordId: 'r',
  date,
  createdAt: '',
  updatedAt: '',
  scaleVersion: 1,
  scores: scores({ depressedMood: value }),
  answers: { substanceUse: false, copingSkill: false },
  narrative: '',
  flagged: false,
});

describe('completion-rate math', () => {
  it('counts answered days out of days in the period, inclusive', () => {
    const entries = ['2026-12-01', '2026-12-03', '2026-12-10', '2026-11-30', '2026-12-11'].map((d) => entry(d, 5));
    expect(completion(entries, '2026-12-01', '2026-12-10')).toEqual({ answered: 3, days: 10, rate: 0.3 });
  });

  it('handles empty and single-day periods', () => {
    expect(completion([], '2026-12-01', '2026-12-31')).toEqual({ answered: 0, days: 31, rate: 0 });
    expect(completion([entry('2026-12-05', 5)], '2026-12-05', '2026-12-05')).toEqual({ answered: 1, days: 1, rate: 1 });
    expect(completion([], '2026-12-05', '2026-12-04')).toEqual({ answered: 0, days: 0, rate: null });
  });

  it('counts across a daylight-saving change correctly', () => {
    expect(completion([], '2026-11-01', '2026-11-30').days).toBe(30);
    expect(completion([], '2026-03-01', '2026-03-31').days).toBe(31);
  });

  it('seeded records land near their target completion rates', () => {
    const store = freshStore();
    const [a, b, c] = store.listRecords();
    const rate = (id: string, days: number) => {
      const end = store.listEntries(id).at(-1)!.date;
      return completion(store.listEntries(id), addDays(end, -(days - 1)), end).answered / days;
    };
    expect(rate(a.id, 90)).toBeGreaterThan(0.75);
    expect(rate(a.id, 90)).toBeLessThan(0.95);
    expect(rate(b.id, 60)).toBeGreaterThan(0.35);
    expect(rate(b.id, 60)).toBeLessThan(0.65);
    expect(rate(c.id, 30)).toBeGreaterThan(0.8);
  });
});

describe('daily series and rolling average', () => {
  it('leaves missed days as null gaps', () => {
    const s = dailySeries([entry('2026-12-01', 4), entry('2026-12-03', 6)], 'depressedMood', '2026-12-01', '2026-12-04');
    expect(s).toEqual([
      { date: '2026-12-01', value: 4 },
      { date: '2026-12-02', value: null },
      { date: '2026-12-03', value: 6 },
      { date: '2026-12-04', value: null },
    ]);
  });

  it('averages the values entered in the trailing 7 days, only on answered days', () => {
    const entries = [1, 2, 3, 5, 9].map((d, i) => entry(`2026-12-0${d}`, [2, 4, 6, 8, 10][i]));
    const s = dailySeries(entries, 'depressedMood', '2026-12-01', '2026-12-09');
    const r = rollingAverage(s, 7);
    expect(r[0]).toBe(2);
    expect(r[1]).toBe(3);
    expect(r[2]).toBe(4);
    expect(r[3]).toBeNull();
    expect(r[4]).toBe(5);
    // Dec 9 window is Dec 3..9: values 6, 8, 10.
    expect(r[8]).toBe(8);
  });
});

describe('month overlay data shaping', () => {
  const entries = [entry('2026-10-01', 3), entry('2026-10-31', 7), entry('2026-11-15', 5), entry('2026-02-28', 9)];

  it('makes one row per day 1..31 with a column per month', () => {
    const rows = monthOverlay(entries, 'depressedMood', ['2026-10', '2026-11']);
    expect(rows).toHaveLength(31);
    expect(rows[0]).toEqual({ day: 1, '2026-10': 3, '2026-11': null });
    expect(rows[14]).toEqual({ day: 15, '2026-10': null, '2026-11': 5 });
    expect(rows[30]).toEqual({ day: 31, '2026-10': 7, '2026-11': null });
  });

  it('leaves days past the end of a short month empty', () => {
    const rows = monthOverlay(entries, 'depressedMood', ['2026-02']);
    expect(rows[27]['2026-02']).toBe(9);
    expect(rows[28]['2026-02']).toBeNull();
    expect(rows[30]['2026-02']).toBeNull();
  });

  it('lists months that have entries, in order', () => {
    expect(monthsWithEntries(entries)).toEqual(['2026-02', '2026-10', '2026-11']);
  });
});
