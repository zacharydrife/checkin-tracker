import { describe, expect, it } from 'vitest';
import { CRISIS_PHRASES } from '../src/config';
import { containsCrisisPhrase, findCrisisPhrases } from '../src/lib/crisis';
import { at, freshStore, input, unredeemedKey } from './helpers';

describe('crisis phrase matching', () => {
  it('matches every configured phrase, case-insensitively', () => {
    for (const p of CRISIS_PHRASES) {
      expect(containsCrisisPhrase(`Today ${p.toUpperCase()} was on my mind`)).toBe(true);
    }
  });

  it('treats a typographic apostrophe the same as a plain one', () => {
    expect(findCrisisPhrases('I don’t want to be here')).toEqual(["don't want to be here"]);
  });

  it('does not match ordinary text', () => {
    expect(containsCrisisPhrase('Went for a walk and made dinner.')).toBe(false);
    expect(containsCrisisPhrase('')).toBe(false);
  });

  it('uses only the phrase list it is given', () => {
    expect(containsCrisisPhrase('alpha beta', ['beta'])).toBe(true);
    expect(containsCrisisPhrase('alpha beta', ['gamma'])).toBe(false);
  });
});

describe('flagging on save', () => {
  it('saves the entry word for word and marks it flagged', () => {
    const store = freshStore();
    const k = unredeemedKey(store);
    const text = 'Long week.  I keep thinking about Self-Harm.\nStill went to work.';
    const { entry, flagged } = store.saveTodayEntry(k.recordId, input(text), at(2026, 12, 10, 21));
    expect(flagged).toBe(true);
    expect(entry.flagged).toBe(true);
    const stored = store.listEntries(k.recordId);
    expect(stored).toHaveLength(1);
    expect(stored[0].narrative).toBe(text);
  });

  it('does not flag ordinary entries', () => {
    const store = freshStore();
    const k = unredeemedKey(store);
    expect(store.saveTodayEntry(k.recordId, input('Baked bread.'), at()).flagged).toBe(false);
  });

  it('an edited entry stays flagged once flagged', () => {
    const store = freshStore();
    const k = unredeemedKey(store);
    store.saveTodayEntry(k.recordId, input('no reason to live'), at(2026, 12, 10, 9));
    const { entry } = store.saveTodayEntry(k.recordId, input('Edited.'), at(2026, 12, 10, 10));
    expect(entry.flagged).toBe(true);
    expect(entry.narrative).toBe('Edited.');
  });

  it('seed data contains exactly one flagged entry, on the third record', () => {
    const store = freshStore();
    const records = store.listRecords();
    const flagged = records.flatMap((r) => store.listEntries(r.id).filter((e) => e.flagged));
    expect(flagged).toHaveLength(1);
    expect(flagged[0].recordId).toBe(records[2].id);
  });
});
