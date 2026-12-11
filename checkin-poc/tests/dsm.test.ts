import { describe, expect, it } from 'vitest';
import { BINARY_ITEMS, DOMAINS, REFERENCE_THRESHOLD, SCALE_VERSION, SCORED_ITEMS, SEVERITY_ANCHORS } from '../src/config';
import type { Entry } from '../src/data/types';
import { daysAtOrAbove } from '../src/lib/stats';
import { freshStore, scores } from './helpers';

describe('DSM-5-TR aligned item configuration', () => {
  it('every rated item has a domain, a criteria reference, and a 0-4 range', () => {
    const domains = new Set(DOMAINS.map((d) => d.id));
    for (const i of SCORED_ITEMS) {
      expect(domains.has(i.domain)).toBe(true);
      expect(i.dsmRef.trim()).not.toBe('');
      if (i.severity) expect([i.min, i.max, i.step]).toEqual([0, 4, 1]);
    }
    expect(SEVERITY_ANCHORS).toHaveLength(5);
  });

  it('item ids are unique and every domain has at least one item', () => {
    const ids = [...SCORED_ITEMS.map((i) => i.id), ...BINARY_ITEMS.map((b) => b.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of DOMAINS) expect(SCORED_ITEMS.some((i) => i.domain === d.id)).toBe(true);
  });

  it('the reference threshold is a point on the scale', () => {
    expect(REFERENCE_THRESHOLD).toBeGreaterThanOrEqual(0);
    expect(REFERENCE_THRESHOLD).toBeLessThanOrEqual(4);
  });
});

describe('days at or above the reference threshold', () => {
  const entry = (date: string, v: number): Entry => ({
    id: date,
    recordId: 'r',
    date,
    createdAt: '',
    updatedAt: '',
    scaleVersion: SCALE_VERSION,
    scores: scores({ depressedMood: v }),
    answers: { substanceUse: false, copingSkill: false },
    narrative: '',
    flagged: false,
  });
  const entries = [entry('2026-12-01', 0), entry('2026-12-02', 2), entry('2026-12-03', 4), entry('2026-12-05', 1), entry('2026-12-06', 3)];

  it('counts answered days with a rating at or above the threshold', () => {
    expect(daysAtOrAbove(entries, 'depressedMood', 2, '2026-12-01', '2026-12-06')).toEqual({ count: 3, answered: 5 });
  });

  it('respects the date range and does not count missed days', () => {
    expect(daysAtOrAbove(entries, 'depressedMood', 2, '2026-12-03', '2026-12-05')).toEqual({ count: 1, answered: 2 });
    expect(daysAtOrAbove(entries, 'depressedMood', 2, '2026-12-10', '2026-12-20')).toEqual({ count: 0, answered: 0 });
  });
});

describe('seed data for the new items', () => {
  it('every seeded entry has every item, in range, on the current scale version', () => {
    const store = freshStore();
    const all = store.listRecords().flatMap((r) => store.listEntries(r.id));
    expect(all.length).toBeGreaterThan(100);
    for (const e of all) {
      expect(e.scaleVersion).toBe(SCALE_VERSION);
      for (const i of SCORED_ITEMS) {
        const v = e.scores[i.id];
        expect(v).toBeGreaterThanOrEqual(i.min);
        expect(v).toBeLessThanOrEqual(i.max);
        expect(Number.isInteger((v - i.min) / i.step)).toBe(true);
      }
      for (const b of BINARY_ITEMS) expect(typeof e.answers[b.id]).toBe('boolean');
    }
  });
});
