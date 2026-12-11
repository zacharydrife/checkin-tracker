// Single configuration file for the demo. Item wording, scale ranges, the
// scale version, crisis phrases and message, and billing price all live here.

/** Bump whenever item wording or ranges change. Stored on every entry. */
export const SCALE_VERSION = 2;

/*
 * Check-in items, grouped by the DSM-5-TR symptom domain each relates to.
 *
 * Several prompts are adapted from published instruments (see SOURCES below):
 *   anxious        GAD-7 item 1, word for word
 *   irritable      close paraphrase of GAD-7 item 6
 *   anhedonia      close paraphrase of PHQ-9 item 1
 *   depressedMood  close paraphrase of PHQ-9 item 2
 *   sleepProblems  close paraphrase of PHQ-9 item 3
 *   lowEnergy      close paraphrase of PHQ-9 item 4
 *   concentration  opens like PHQ-9 item 7 ("Trouble concentrating")
 * `worry` and `appetite` cover the same symptoms as GAD-7 item 2 and PHQ-9 item 5
 * but are worded independently. The remaining items are written for this demo.
 * The 0-4 anchor labels are those of the DSM-5-TR Level 1 Cross-Cutting Symptom
 * Measure. The item set as a whole is not that measure, the PHQ-9, or the GAD-7,
 * and it has not been validated. No total score is computed. `dsmRef` is a short
 * pointer for the clinician, not quoted criteria text.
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
/** Window for the "recent days" count, matching the common two-week duration in DSM-5-TR criteria (American Psychiatric Association, 2022). */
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

/** Shown with DSM_NOTE (record summary and print report): where item wording and anchors come from. */
export const ITEM_SOURCE_NOTE =
  "Some item wording is adapted from the PHQ-9 (items 1 to 4 and 7; Kroenke et al., 2001) and the GAD-7 (items 1 and 6; Spitzer et al., 2006). The 0 to 4 anchor labels follow the DSM-5-TR Level 1 Cross-Cutting Symptom Measure (American Psychiatric Association, 2022). Items are rated daily on that 0 to 4 scale, not over two weeks on the PHQ-9 and GAD-7's 0 to 3 scale, so no PHQ-9 or GAD-7 total is computed and their cutoffs do not apply.";

/** APA 7 references for every source the app draws on. `italic` is set in italics. */
export interface Reference {
  before: string;
  italic: string;
  after: string;
  url: string;
}

export const SOURCES: readonly Reference[] = [
  {
    before: 'American Psychiatric Association. (2022). ',
    italic: 'Diagnostic and statistical manual of mental disorders',
    after: ' (5th ed., text rev.). ',
    url: 'https://doi.org/10.1176/appi.books.9780890425787',
  },
  {
    before: 'Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. ',
    italic: 'Journal of General Internal Medicine, 16',
    after: '(9), 606–613. ',
    url: 'https://doi.org/10.1046/j.1525-1497.2001.016009606.x',
  },
  {
    before:
      'Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). A brief measure for assessing generalized anxiety disorder: The GAD-7. ',
    italic: 'Archives of Internal Medicine, 166',
    after: '(10), 1092–1097. ',
    url: 'https://doi.org/10.1001/archinte.166.10.1092',
  },
];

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
