import type {
  AccessKey,
  ClientRecord,
  DeviceSession,
  DeviceState,
  Entry,
  EntryInput,
  EventMarker,
  Practice,
  RedeemResult,
  SaveResult,
} from './types';

/**
 * The only way the UI reads or writes data. The demo implementation keeps
 * everything in localStorage; a production version would implement this same
 * interface against an authenticated API (methods would become async).
 *
 * Methods that depend on the current time take an optional `now` for testing.
 */
export interface DataStore {
  /** Change notifications for the UI. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Increments on every write. */
  getVersion(): number;
  resetDemoData(now?: Date): void;

  // Provider side
  getPractice(): Practice;
  listRecords(): ClientRecord[];
  listKeys(): AccessKey[];
  /** Creates a new record and an unredeemed key for it. */
  createRecordWithKey(now?: Date): AccessKey;
  revokeKey(keyId: string, now?: Date): AccessKey;
  /** Revokes the record's current key(s) and issues a new one on the same record. */
  reissueKey(recordId: string, now?: Date): AccessKey;
  listEntries(recordId: string): Entry[];
  listMarkers(recordId: string): EventMarker[];
  addMarker(recordId: string, date: string, label: string, now?: Date): EventMarker;
  removeMarker(markerId: string): void;

  // Client device side
  getDevice(): DeviceState;
  acceptDisclosure(now?: Date): void;
  redeemKey(providerCode: string, keyInput: string, now?: Date): RedeemResult;
  /** The device's session, or null if none or its key has since been revoked. */
  getActiveSession(): DeviceSession | null;
  setPin(pin: string): void;
  verifyPin(pin: string): boolean;
  setReminder(time: string | null): void;
  getEntryForDate(recordId: string, date: string): Entry | null;
  /** Creates or edits the entry for the current calendar day. */
  saveTodayEntry(recordId: string, input: EntryInput, now?: Date): SaveResult;
  countEntriesInMonth(recordId: string, monthKey: string): number;
}
