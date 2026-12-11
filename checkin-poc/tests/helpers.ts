import { LocalStorageDataStore, MemoryStorage } from '../src/data/localStorageStore';
import type { EntryInput } from '../src/data/types';

/** Local noon on 2026-12-10 unless overridden. */
export const at = (y = 2026, m = 12, d = 10, h = 12, min = 0, s = 0) => new Date(y, m - 1, d, h, min, s);

export function freshStore(now = at()) {
  return new LocalStorageDataStore(new MemoryStorage(), now);
}

export function input(narrative = '', overrides: Partial<EntryInput['scores']> = {}): EntryInput {
  return { scores: { mood: 5, stress: 5, sleepQuality: 5, hoursSlept: 7, ...overrides }, copingSkill: true, narrative };
}

export function unredeemedKey(store: LocalStorageDataStore) {
  const key = store.listKeys().find((k) => k.status === 'unredeemed');
  if (!key) throw new Error('seed has no unredeemed key');
  return key;
}
