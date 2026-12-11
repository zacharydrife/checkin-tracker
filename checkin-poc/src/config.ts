// Single configuration file for the demo. Item wording, scale ranges, the
// scale version, crisis phrases and message, and billing price all live here.

/** Bump whenever item wording or ranges change. Stored on every entry. */
export const SCALE_VERSION = 2;

/*
 * Check-in items, grouped by the DSM-5-TR symptom domain each relates to.
 * Wording is original to this demo. It is not the DSM-5-TR Cross-Cutting Symptom
 * Measure, the PHQ-9, or the GAD-7, and it has not been validated. `dsmRef` is a
 * short pointer for the clinician, not quoted criteria text.
 */

export type DomainId = 'mood' | 'anxiety' | 'activation' | 'sleep';

export const DOMAINS: readonly { id: DomainId; label: string; intro: string }[] = [
  { id: 'mood', label: 'Mood', intro: 'How much did each of these bother you today?' },
  { id: 'anxiety', label: 'Anxiety and irritability', intro: 'How much did each of these bother you today?' },
  { id: 'activation', label: 'Energy, appetite, and focus', intro: 'How much did each of these bother you today?' },
  { id: 'sleep', label: 'Sleep', intro: 'About last night.' },
];

/** 0-4 severity scale used by every rated item. */
export const SEVERITY_ANCHORS = ['None', 'Slight', 'Mild', 'Moderate', 'Severe'] as const;

/**
 * Provider reference counts use "days rated at or above this value".
 * 2 = Mild. A disclosed counting rule, not a clinical cutoff.
 */
export const REFERENCE_THRESHOLD = 2;
/** Window for the "recent days" count, matching the common two-week duration in DSM-5-TR criteria. */
export const REFERENCE_WINDOW_DAYS = 14;

export type ScoredItemId =
  | 'depressedMood'
  | 'anhedonia'
  | 'anxious'
  | 'worry'
  | 'irritable'
  | 'lowEnergy'
  | 'highEnergy'
  | 'appetite'
  | 'concentration'
  | 'sleepProblems'
  | 'hoursSlept';

export interface ScoredItem {
  id: ScoredItemId;
  domain: DomainId;
  /** Short label used on charts and tables. */
  label: string;
  /** Question shown to the client. */
  prompt: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  /** Related DSM-5-TR criteria, as short references for the clinician. */
  dsmRef: string;
  /** False for counts like hours slept, where "at or above Mild" has no meaning. */
  severity: boolean;
}

const rated = (id: ScoredItemId, domain: DomainId, label: string, prompt: string, dsmRef: string): ScoredItem => ({
  id,
  domain,
  label,
  prompt,
  min: 0,
  max: 4,
  step: 1,
  dsmRef,
  severity: true,
});

export const SCORED_ITEMS: readonly ScoredItem[] = [
  rated('depressedMood', 'mood', 'Depressed mood', 'Feeling down, sad, or hopeless', 'MDD A1; PDD A'),
  rated('anhedonia', 'mood', 'Loss of interest', 'Little interest or pleasure in things', 'MDD A2'),
  rated('anxious', 'anxiety', 'Anxiety', 'Feeling nervous, anxious, or on edge', 'GAD A; Panic disorder'),
  rated('worry', 'anxiety', 'Worry', 'Worry that was hard to control', 'GAD A, B'),
  rated('irritable', 'anxiety', 'Irritability', 'Feeling irritable or easily angered', 'GAD C4; Manic/hypomanic episode A'),
  rated('lowEnergy', 'activation', 'Low energy', 'Tired or low on energy', 'MDD A6; GAD C2'),
  rated('highEnergy', 'activation', 'Elevated energy', 'Unusually energetic, talkative, or driven', 'Manic/hypomanic episode A, B'),
  rated('appetite', 'activation', 'Appetite change', 'Eating much more or much less than usual', 'MDD A3'),
  rated('concentration', 'activation', 'Concentration', 'Trouble concentrating or making decisions', 'MDD A8; GAD C3; Manic episode B5'),
  rated('sleepProblems', 'sleep', 'Sleep problems', 'Trouble falling asleep, staying asleep, or sleeping too much', 'MDD A4; GAD C6; Insomnia disorder A'),
  {
    id: 'hoursSlept',
    domain: 'sleep',
    label: 'Hours slept',
    prompt: 'Hours slept',
    min: 0,
    max: 14,
    step: 0.5,
    unit: 'h',
    dsmRef: 'MDD A4; Manic episode B2 (decreased need for sleep)',
    severity: false,
  },
];

export type BinaryItemId = 'substanceUse' | 'copingSkill';

export const BINARY_ITEMS: readonly { id: BinaryItemId; label: string; prompt: string; dsmRef: string | null }[] = [
  { id: 'substanceUse', label: 'Alcohol or drug use', prompt: 'Did you use alcohol or other drugs today?', dsmRef: 'Substance-related disorders' },
  { id: 'copingSkill', label: 'Coping skill used', prompt: 'Did you use a coping skill today?', dsmRef: null },
];

export const DSM_NOTE =
  'Self-reported daily ratings, shown as entered with counts and averages. DSM-5-TR references point to related criteria for the clinician. The software does not assess whether any criterion is met and does not suggest a diagnosis.';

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

/** Where the demo's Home and Back buttons lead. */
export const SITE_URL = 'https://zacharyrife.com/';
export const WRITEUP_URL = 'https://zacharyrife.com/research/checkin-tracker/';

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
