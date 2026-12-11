// Single configuration file for the demo. Item wording, scale ranges, the
// scale version, crisis phrases and message, and billing price all live here.

/** Bump whenever item wording or ranges change. Stored on every entry. */
export const SCALE_VERSION = 1;

export type ScoredItemId = 'mood' | 'stress' | 'sleepQuality' | 'hoursSlept';

export interface ScoredItem {
  id: ScoredItemId;
  /** Short label used on charts and tables. */
  label: string;
  /** Question shown to the client. */
  prompt: string;
  min: number;
  max: number;
  step: number;
  lowAnchor?: string;
  highAnchor?: string;
  unit?: string;
}

export const SCORED_ITEMS: readonly ScoredItem[] = [
  {
    id: 'mood',
    label: 'Mood',
    prompt: 'Mood today',
    min: 1,
    max: 10,
    step: 1,
    lowAnchor: '1 = lowest',
    highAnchor: '10 = highest',
  },
  {
    id: 'stress',
    label: 'Stress',
    prompt: 'Stress today',
    min: 1,
    max: 10,
    step: 1,
    lowAnchor: '1 = lowest',
    highAnchor: '10 = highest',
  },
  {
    id: 'sleepQuality',
    label: 'Sleep quality',
    prompt: 'Sleep quality',
    min: 1,
    max: 10,
    step: 1,
    lowAnchor: '1 = lowest',
    highAnchor: '10 = highest',
  },
  {
    id: 'hoursSlept',
    label: 'Hours slept',
    prompt: 'Hours slept',
    min: 0,
    max: 14,
    step: 0.5,
    unit: 'h',
  },
];

export const COPING_ITEM = {
  label: 'Coping skill used',
  prompt: 'Used a coping skill today?',
} as const;

export const NARRATIVE_ITEM = {
  prompt: 'What happened today?',
  maxLength: 1000,
} as const;

/** Plain, case-insensitive substring match. No scoring or inference. */
export const CRISIS_PHRASES: readonly string[] = [
  'suicide',
  'kill myself',
  'end my life',
  'hurt myself',
  'self-harm',
  "don't want to be here",
  'no reason to live',
];

export const CRISIS_MESSAGE =
  'If you are in immediate danger, call 911. You can call or text 988 to reach the Suicide and Crisis Lifeline at any time. Your counselor does not see entries as they are submitted.';

/** Placeholder price, not a real rate. */
export const PRICE_PER_ACTIVE_KEY = 10;
export const CURRENCY = 'USD';

export const BANNER_TEXT = 'Demo. Fictional data only. Do not enter real client information.';

export const DISCLOSURE_POINTS: readonly string[] = [
  'This is a tracking tool, not therapy, and it does not give advice.',
  'Entries are not read as they are submitted. Your counselor reviews them at or before your next appointment.',
  'If you are in immediate danger, call 911. You can call or text 988 to reach the Suicide and Crisis Lifeline at any time.',
];

export const REMINDER_TEXT = 'Time for your daily check-in.';

export const REDEEM_MAX_FAILED_ATTEMPTS = 5;
export const REDEEM_LOCKOUT_MS = 60_000;

/** Excludes look-alike characters: 0/O, 1/I/L. */
export const KEY_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const KEY_LENGTH = 16;

/** Seed for the fictional demo data, so every reset produces the same demo. */
export const DEMO_SEED = 20261210;
