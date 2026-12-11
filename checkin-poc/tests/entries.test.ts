import { describe, expect, it } from 'vitest';
import { SCALE_VERSION } from '../src/config';
import { at, freshStore, input, unredeemedKey } from './helpers';

describe('daily entries', () => {
  it('one entry per calendar day, editable the same day, new entry after midnight', () => {
    const store = freshStore();
    const k = unredeemedKey(store);
    store.saveTodayEntry(k.recordId, input('morning', { depressedMood: 3 }), at(2026, 12, 10, 8));
    store.saveTodayEntry(k.recordId, input('evening', { depressedMood: 0 }), at(2026, 12, 10, 23, 59, 59));
    let entries = store.listEntries(k.recordId);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ date: '2026-12-10', narrative: 'evening', scaleVersion: SCALE_VERSION });
    expect(entries[0].scores.depressedMood).toBe(0);

    store.saveTodayEntry(k.recordId, input('next day'), at(2026, 12, 11, 0, 0, 1));
    entries = store.listEntries(k.recordId);
    expect(entries.map((e) => e.date)).toEqual(['2026-12-10', '2026-12-11']);
    expect(entries[0].narrative).toBe('evening');
  });

  it('rejects out-of-range values and over-long narratives', () => {
    const store = freshStore();
    const k = unredeemedKey(store);
    expect(() => store.saveTodayEntry(k.recordId, input('', { depressedMood: 5 }), at())).toThrow();
    expect(() => store.saveTodayEntry(k.recordId, input('', { anxious: -1 }), at())).toThrow();
    expect(() => store.saveTodayEntry(k.recordId, input('', { worry: 2.5 }), at())).toThrow();
    expect(() =>
      store.saveTodayEntry(k.recordId, { ...input(''), answers: { substanceUse: true } as never }, at()),
    ).toThrow();
    expect(() => store.saveTodayEntry(k.recordId, input('', { hoursSlept: 7.25 }), at())).toThrow();
    expect(() => store.saveTodayEntry(k.recordId, input('x'.repeat(1001)), at())).toThrow();
    expect(() => store.saveTodayEntry(k.recordId, input('x'.repeat(1000), { hoursSlept: 14 }), at())).not.toThrow();
  });

  it('seed data is identical on every reset', () => {
    const now = at();
    const a = freshStore(now);
    const b = freshStore(now);
    b.resetDemoData(now);
    const dump = (s: typeof a) => JSON.stringify([s.getPractice(), s.listKeys(), s.listRecords().map((r) => s.listEntries(r.id))]);
    expect(dump(a)).toBe(dump(b));
  });
});
