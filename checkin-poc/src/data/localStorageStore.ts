import { BINARY_ITEMS, NARRATIVE_ITEM, REDEEM_LOCKOUT_MS, REDEEM_MAX_FAILED_ATTEMPTS, SCALE_VERSION, SCORED_ITEMS } from '../config';
import { containsCrisisPhrase } from '../lib/crisis';
import { monthKeyOf, toDateKey } from '../lib/dates';
import { generateKeyCode, normalizeKeyInput, normalizeProviderCode } from '../lib/keys';
import type { DataStore } from './dataStore';
import { buildSeedState } from './seed';
import type { AccessKey, AppState, Entry, EntryInput, RedeemFailure, RedeemResult } from './types';

/** The subset of the Web Storage API this store needs, so tests can pass a fake. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

// v2: DSM-5-TR aligned items (scale version 2). Older demo data is replaced by a fresh seed.
export const STORAGE_KEY = 'checkin-poc:state:v2';

export function validateEntryInput(input: EntryInput): void {
  for (const item of SCORED_ITEMS) {
    const v = input.scores[item.id];
    const onStep = Number.isInteger((v - item.min) / item.step);
    if (typeof v !== 'number' || v < item.min || v > item.max || !onStep) {
      throw new Error(`${item.label} must be between ${item.min} and ${item.max} in steps of ${item.step}`);
    }
  }
  for (const item of BINARY_ITEMS) {
    if (typeof input.answers?.[item.id] !== 'boolean') throw new Error(`${item.label} needs a yes or no answer`);
  }
  if (input.narrative.length > NARRATIVE_ITEM.maxLength) {
    throw new Error(`Narrative is limited to ${NARRATIVE_ITEM.maxLength} characters`);
  }
}

const newId = (prefix: string) => `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;

export class LocalStorageDataStore implements DataStore {
  private state: AppState;
  private version = 0;
  private listeners = new Set<() => void>();

  constructor(private storage: KeyValueStorage, now: Date = new Date()) {
    this.state = this.load() ?? buildSeedState(now);
    this.persist();
  }

  private load(): AppState | null {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AppState;
      return parsed?.schema === 1 ? parsed : null;
    } catch {
      return null;
    }
  }

  private persist() {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  private commit() {
    this.persist();
    this.version++;
    this.listeners.forEach((l) => l());
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getVersion() {
    return this.version;
  }

  resetDemoData(now: Date = new Date()) {
    this.state = buildSeedState(now);
    this.commit();
  }

  // ---- Provider side ----

  getPractice() {
    return { ...this.state.practice };
  }

  listRecords() {
    return [...this.state.records];
  }

  listKeys() {
    return [...this.state.keys];
  }

  private issueKey(recordId: string, now: Date, reissuedFromKeyId: string | null): AccessKey {
    const existing = new Set(this.state.keys.map((k) => k.code));
    let code = generateKeyCode();
    while (existing.has(code)) code = generateKeyCode();
    const key: AccessKey = {
      id: newId('key'),
      code,
      recordId,
      status: 'unredeemed',
      createdAt: now.toISOString(),
      redeemedAt: null,
      revokedAt: null,
      reissuedFromKeyId,
    };
    this.state.keys.push(key);
    return key;
  }

  createRecordWithKey(now: Date = new Date()) {
    const recordId = newId('rec');
    this.state.records.push({ id: recordId, createdAt: now.toISOString() });
    const key = this.issueKey(recordId, now, null);
    this.commit();
    return { ...key };
  }

  private findKey(keyId: string) {
    const key = this.state.keys.find((k) => k.id === keyId);
    if (!key) throw new Error(`Unknown key ${keyId}`);
    return key;
  }

  revokeKey(keyId: string, now: Date = new Date()) {
    const key = this.findKey(keyId);
    if (key.status !== 'revoked') {
      key.status = 'revoked';
      key.revokedAt = now.toISOString();
      this.commit();
    }
    return { ...key };
  }

  reissueKey(recordId: string, now: Date = new Date()) {
    if (!this.state.records.some((r) => r.id === recordId)) throw new Error(`Unknown record ${recordId}`);
    const current = this.state.keys.filter((k) => k.recordId === recordId && k.status !== 'revoked');
    for (const k of current) {
      k.status = 'revoked';
      k.revokedAt = now.toISOString();
    }
    const previous = current.at(-1) ?? this.state.keys.filter((k) => k.recordId === recordId).at(-1) ?? null;
    const key = this.issueKey(recordId, now, previous?.id ?? null);
    this.commit();
    return { ...key };
  }

  listEntries(recordId: string) {
    return this.state.entries.filter((e) => e.recordId === recordId).sort((a, b) => a.date.localeCompare(b.date));
  }

  listMarkers(recordId: string) {
    return this.state.markers.filter((m) => m.recordId === recordId).sort((a, b) => a.date.localeCompare(b.date));
  }

  addMarker(recordId: string, date: string, label: string, now: Date = new Date()) {
    const marker = { id: newId('mrk'), recordId, date, label: label.trim().slice(0, 40), createdAt: now.toISOString() };
    this.state.markers.push(marker);
    this.commit();
    return { ...marker };
  }

  removeMarker(markerId: string) {
    this.state.markers = this.state.markers.filter((m) => m.id !== markerId);
    this.commit();
  }

  // ---- Client device side ----

  getDevice() {
    return { ...this.state.device };
  }

  acceptDisclosure(now: Date = new Date()) {
    this.state.device.disclosureAcceptedAt = now.toISOString();
    this.commit();
  }

  redeemKey(providerCode: string, keyInput: string, now: Date = new Date()): RedeemResult {
    const device = this.state.device;

    if (device.lockedUntil) {
      if (now.getTime() < Date.parse(device.lockedUntil)) {
        return { ok: false, reason: 'locked', lockedUntil: device.lockedUntil, attemptsRemaining: 0 };
      }
      device.lockedUntil = null;
      device.failedAttempts = 0;
    }

    const fail = (reason: RedeemFailure): RedeemResult => {
      device.failedAttempts++;
      if (device.failedAttempts >= REDEEM_MAX_FAILED_ATTEMPTS) {
        device.lockedUntil = new Date(now.getTime() + REDEEM_LOCKOUT_MS).toISOString();
      }
      this.commit();
      return {
        ok: false,
        reason,
        lockedUntil: device.lockedUntil,
        attemptsRemaining: Math.max(0, REDEEM_MAX_FAILED_ATTEMPTS - device.failedAttempts),
      };
    };

    if (normalizeProviderCode(providerCode) !== this.state.practice.providerCode) return fail('wrong_provider_code');
    const code = normalizeKeyInput(keyInput);
    const key = this.state.keys.find((k) => k.code === code);
    if (!key) return fail('unknown_key');
    if (key.status === 'revoked') return fail('revoked');
    if (key.status === 'active') return fail('already_used');

    key.status = 'active';
    key.redeemedAt = now.toISOString();
    device.failedAttempts = 0;
    device.lockedUntil = null;
    device.session = { recordId: key.recordId, keyId: key.id, linkedAt: now.toISOString() };
    // A new link starts a new device session, so it needs its own PIN.
    device.pin = null;
    this.commit();
    return { ok: true, recordId: key.recordId, keyId: key.id };
  }

  getActiveSession() {
    const session = this.state.device.session;
    if (!session) return null;
    const key = this.state.keys.find((k) => k.id === session.keyId);
    return key?.status === 'active' ? { ...session } : null;
  }

  setPin(pin: string) {
    if (!/^\d{4}$/.test(pin)) throw new Error('PIN must be 4 digits');
    this.state.device.pin = pin;
    this.commit();
  }

  verifyPin(pin: string) {
    return this.state.device.pin !== null && this.state.device.pin === pin;
  }

  setReminder(time: string | null) {
    this.state.device.reminderTime = time;
    this.commit();
  }

  getEntryForDate(recordId: string, date: string) {
    const e = this.state.entries.find((x) => x.recordId === recordId && x.date === date);
    return e ? { ...e, scores: { ...e.scores }, answers: { ...e.answers } } : null;
  }

  saveTodayEntry(recordId: string, input: EntryInput, now: Date = new Date()) {
    validateEntryInput(input);
    const date = toDateKey(now);
    const flagged = containsCrisisPhrase(input.narrative);
    const stamp = now.toISOString();
    let entry: Entry | undefined = this.state.entries.find((e) => e.recordId === recordId && e.date === date);
    if (entry) {
      Object.assign(entry, {
        scores: { ...input.scores },
        answers: { ...input.answers },
        narrative: input.narrative,
        updatedAt: stamp,
        scaleVersion: SCALE_VERSION,
        // Once flagged, an entry stays flagged even if edited, so the provider still sees it.
        flagged: entry.flagged || flagged,
      });
    } else {
      entry = {
        id: newId('ent'),
        recordId,
        date,
        createdAt: stamp,
        updatedAt: stamp,
        scaleVersion: SCALE_VERSION,
        scores: { ...input.scores },
        answers: { ...input.answers },
        narrative: input.narrative,
        flagged,
      };
      this.state.entries.push(entry);
    }
    this.commit();
    return { entry: { ...entry }, flagged };
  }

  countEntriesInMonth(recordId: string, monthKey: string) {
    return this.state.entries.filter((e) => e.recordId === recordId && monthKeyOf(e.date) === monthKey).length;
  }
}

export class MemoryStorage implements KeyValueStorage {
  private map = new Map<string, string>();
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.map.set(key, value);
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
}
