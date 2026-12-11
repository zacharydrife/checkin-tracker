import { LocalStorageDataStore, MemoryStorage } from '../src/data/localStorageStore';
import { SCORED_ITEMS } from '../src/config';
import type { EntryInput } from '../src/data/types';

/** Local noon on 2026-12-10 unless overridden. */
export const at = (y = 2026, m = 12, d = 10, h = 12, min = 0, s = 0) => new Date(y, m - 1, d, h, min, s);

export function freshStore(now = at()) {
  return new LocalStorageDataStore(new MemoryStorage(), now);
}

/** A complete valid score set: 1 on every 0-4 item, 7 hours slept. */
export function scores(overrides: Partial<EntryInput['scores']> = {}): EntryInput['scores'] {
  const base = Object.fromEntries(SCORED_ITEMS.map((i) => [i.id, i.severity ? 1 : 7])) as EntryInput['scores'];
  return { ...base, ...overrides };
}

export function input(narrative = '', overrides: Partial<EntryInput['scores']> = {}): EntryInput {
  return { scores: scores(overrides), answers: { substanceUse: false, copingSkill: true }, narrative };
}

export function unredeemedKey(store: LocalStorageDataStore) {
  const key = store.listKeys().find((k) => k.status === 'unredeemed');
  if (!key) throw new Error('seed has no unredeemed key');
  return key;
}
