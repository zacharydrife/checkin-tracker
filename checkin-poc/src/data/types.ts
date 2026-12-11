import type { BinaryItemId, ScoredItemId } from '../config';

export type KeyStatus = 'unredeemed' | 'active' | 'revoked';

export interface Practice {
  providerCode: string;
}

/** A client record. Identified only by its ID; no personal details are stored. */
export interface ClientRecord {
  id: string;
  createdAt: string;
}

export interface AccessKey {
  id: string;
  /** 16 characters, stored without separators. */
  code: string;
  recordId: string;
  status: KeyStatus;
  createdAt: string;
  redeemedAt: string | null;
  revokedAt: string | null;
  /** Set when this key was issued to replace an earlier key on the same record. */
  reissuedFromKeyId: string | null;
}

export interface EntryInput {
  scores: Record<ScoredItemId, number>;
  /** Yes/no items such as substance use and coping skill. */
  answers: Record<BinaryItemId, boolean>;
  narrative: string;
}

export interface Entry extends EntryInput {
  id: string;
  recordId: string;
  /** Local calendar date, "YYYY-MM-DD". One entry per record per date. */
  date: string;
  createdAt: string;
  updatedAt: string;
  scaleVersion: number;
  flagged: boolean;
}

export interface EventMarker {
  id: string;
  recordId: string;
  date: string;
  label: string;
  createdAt: string;
}

export interface DeviceSession {
  recordId: string;
  keyId: string;
  linkedAt: string;
}

/** State held by the client's device (in this demo, the same browser). */
export interface DeviceState {
  disclosureAcceptedAt: string | null;
  session: DeviceSession | null;
  pin: string | null;
  reminderTime: string | null;
  failedAttempts: number;
  lockedUntil: string | null;
}

export interface AppState {
  schema: 1;
  practice: Practice;
  records: ClientRecord[];
  keys: AccessKey[];
  entries: Entry[];
  markers: EventMarker[];
  device: DeviceState;
}

export type RedeemFailure = 'wrong_provider_code' | 'unknown_key' | 'already_used' | 'revoked' | 'locked';

export type RedeemResult =
  | { ok: true; recordId: string; keyId: string }
  | { ok: false; reason: RedeemFailure; lockedUntil: string | null; attemptsRemaining: number };

export interface SaveResult {
  entry: Entry;
  flagged: boolean;
}
