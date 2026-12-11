// Fictional demo data, generated from a fixed seed so every reset is identical.
import { DEMO_SEED, SCALE_VERSION, SCORED_ITEMS, type ScoredItemId } from '../config';
import { containsCrisisPhrase } from '../lib/crisis';
import { addDays, parseDateKey, toDateKey } from '../lib/dates';
import { generateKeyCode } from '../lib/keys';
import { mulberry32, seededRandomInt } from '../lib/rng';
import type { AccessKey, AppState, ClientRecord, DeviceState, Entry, EventMarker } from './types';

const NARRATIVES = [
  'Worked a full shift. Made soup for dinner and watched a movie.',
  'Rainy day. Stayed in and finished a jigsaw puzzle.',
  'Went for a walk after lunch. Tired by the evening.',
  'Busy morning with errands. Called a friend in the afternoon.',
  'Slept in. Cleaned the kitchen and did two loads of laundry.',
  'Disagreement with a coworker about the schedule. We talked it through later.',
  'Tried the breathing exercise before a meeting.',
  'Long day. Skipped lunch and was very hungry by dinner.',
  'Fixed the leaky faucet. Read a few chapters of a book.',
  'Woke up around 3am and took a while to fall back asleep.',
  'Cooked a new recipe. It turned out okay.',
  'Spent the afternoon repotting plants.',
  'Car would not start this morning. Got a ride to work.',
  'Quiet day. Not much to report.',
  'Went to the grocery store and the pharmacy.',
  'Had a headache most of the afternoon.',
  'Played board games in the evening.',
  'Worked late to finish a project.',
  'Took the dog on a long walk.',
  'Wrote in my journal for ten minutes before bed.',
  'Felt on edge before an appointment, calmer afterward.',
  'Watched the game and made popcorn.',
  'Paid bills and sorted the mail.',
  'Returned books to the library.',
  'Did a short stretching routine in the morning.',
  'Rearranged the living room furniture.',
  'Too much coffee today. Hard to settle down at night.',
  'Baked bread for the first time.',
];

const FLAGGED_NARRATIVE =
  "Hard day at work and I couldn't focus. Some days it feels like I don't want to be here.";

interface RecordPlan {
  days: number;
  completion: number;
  /** Typical 0-4 rating per item for this fictional record (hours for hoursSlept). */
  base: Partial<Record<ScoredItemId, number>> & { hoursSlept: number };
  /** Chance of a yes on the substance-use item on any given day. */
  substance: number;
  flaggedDaysAgo?: number;
  reissueDaysAgo?: number;
  /** Seeded "Session" markers every N days, counting back from today. */
  sessionEveryDays?: number;
}

const PLANS: RecordPlan[] = [
  {
    days: 90,
    completion: 0.85,
    base: { depressedMood: 1.2, anhedonia: 1, anxious: 2, worry: 2.2, irritable: 1, lowEnergy: 1.5, highEnergy: 0.3, appetite: 0.8, concentration: 1.5, sleepProblems: 1.5, hoursSlept: 7 },
    substance: 0.08,
    sessionEveryDays: 14,
  },
  {
    days: 60,
    completion: 0.5,
    base: { depressedMood: 1, anhedonia: 0.8, anxious: 1.2, worry: 1, irritable: 1.8, lowEnergy: 1, highEnergy: 1.2, appetite: 0.8, concentration: 1.6, sleepProblems: 1.8, hoursSlept: 6.5 },
    substance: 0.3,
    reissueDaysAgo: 20,
  },
  {
    days: 30,
    completion: 0.9,
    base: { depressedMood: 2.2, anhedonia: 2, anxious: 1.5, worry: 1.5, irritable: 1.2, lowEnergy: 2.3, highEnergy: 0.2, appetite: 1.8, concentration: 2, sleepProblems: 2.2, hoursSlept: 6 },
    substance: 0.1,
    flaggedDaysAgo: 12,
    sessionEveryDays: 7,
  },
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function emptyDevice(): DeviceState {
  return { disclosureAcceptedAt: null, session: null, pin: null, reminderTime: null, failedAttempts: 0, lockedUntil: null };
}

export function buildSeedState(now: Date = new Date(), seed: number = DEMO_SEED): AppState {
  const rand = mulberry32(seed);
  const randInt = seededRandomInt(rand);
  const id = (prefix: string) => `${prefix}_${generateKeyCode(randInt).toLowerCase()}`;
  const today = toDateKey(now);

  /** A plausible evening timestamp on `date`, never later than now. */
  const stamp = (date: string, hourFrom = 18) => {
    const d = parseDateKey(date);
    d.setHours(hourFrom + randInt(5), randInt(60), randInt(60));
    return (d > now ? now : d).toISOString();
  };

  const records: ClientRecord[] = [];
  const keys: AccessKey[] = [];
  const entries: Entry[] = [];
  const markers: EventMarker[] = [];

  for (const plan of PLANS) {
    const start = addDays(today, -(plan.days - 1));
    const createdAt = stamp(addDays(start, -1), 9);
    const record: ClientRecord = { id: id('rec'), createdAt };
    records.push(record);

    const firstKey: AccessKey = {
      id: id('key'),
      code: generateKeyCode(randInt),
      recordId: record.id,
      status: 'active',
      createdAt,
      redeemedAt: stamp(start, 8),
      revokedAt: null,
      reissuedFromKeyId: null,
    };
    keys.push(firstKey);

    if (plan.reissueDaysAgo !== undefined) {
      const day = addDays(today, -plan.reissueDaysAgo);
      firstKey.status = 'revoked';
      firstKey.revokedAt = stamp(day, 9);
      keys.push({
        id: id('key'),
        code: generateKeyCode(randInt),
        recordId: record.id,
        status: 'active',
        createdAt: firstKey.revokedAt,
        redeemedAt: stamp(day, 15),
        revokedAt: null,
        reissuedFromKeyId: firstKey.id,
      });
    }

    if (plan.sessionEveryDays) {
      for (let back = 3; back < plan.days; back += plan.sessionEveryDays) {
        const date = addDays(today, -back);
        markers.push({ id: id('mrk'), recordId: record.id, date, label: 'Session', createdAt: stamp(date, 9) });
      }
    }

    const flaggedDate = plan.flaggedDaysAgo !== undefined ? addDays(today, -plan.flaggedDaysAgo) : null;
    const level: Record<ScoredItemId, number> = Object.fromEntries(
      SCORED_ITEMS.map((i) => [i.id, plan.base[i.id] ?? 1]),
    ) as Record<ScoredItemId, number>;
    for (let i = 0; i < plan.days; i++) {
      const date = addDays(start, i);
      // Values drift a little day to day around the record's baseline; random, not a storyline.
      for (const item of SCORED_ITEMS) {
        const base = plan.base[item.id] ?? 1;
        const pull = (base - level[item.id]) * 0.15;
        level[item.id] = clamp(level[item.id] + pull + (rand() - 0.5) * (item.severity ? 0.9 : 1.2), item.min, item.max);
      }
      const answered = rand() < plan.completion;
      if (!answered && date !== flaggedDate) continue;

      const narrative =
        date === flaggedDate ? FLAGGED_NARRATIVE : rand() < 0.7 ? NARRATIVES[randInt(NARRATIVES.length)] : '';
      const createdAt = stamp(date);
      entries.push({
        id: id('ent'),
        recordId: record.id,
        date,
        createdAt,
        updatedAt: createdAt,
        scaleVersion: SCALE_VERSION,
        scores: Object.fromEntries(
          SCORED_ITEMS.map((item) => [
            item.id,
            item.severity
              ? clamp(Math.round(level[item.id] + (rand() - 0.5) * 1.2), item.min, item.max)
              : clamp(Math.round(level[item.id] * 2) / 2, item.min, item.max),
          ]),
        ) as Record<ScoredItemId, number>,
        answers: { substanceUse: rand() < plan.substance, copingSkill: rand() < 0.55 },
        narrative,
        flagged: containsCrisisPhrase(narrative),
      });
    }
  }

  // One unredeemed key, on a new record, for demonstrating the linking flow.
  const newRecord: ClientRecord = { id: id('rec'), createdAt: stamp(addDays(today, -1), 9) };
  records.push(newRecord);
  keys.push({
    id: id('key'),
    code: generateKeyCode(randInt),
    recordId: newRecord.id,
    status: 'unredeemed',
    createdAt: newRecord.createdAt,
    redeemedAt: null,
    revokedAt: null,
    reissuedFromKeyId: null,
  });

  const providerCode = `DEMO-${generateKeyCode(randInt).slice(0, 4)}`;

  return { schema: 1, practice: { providerCode }, records, keys, entries, markers, device: emptyDevice() };
}
