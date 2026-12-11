// Fictional demo data, generated from a fixed seed so every reset is identical.
import { DEMO_SEED, SCALE_VERSION } from '../config';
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
  base: { mood: number; stress: number; sleepQuality: number; hoursSlept: number };
  flaggedDaysAgo?: number;
  reissueDaysAgo?: number;
  /** Seeded "Session" markers every N days, counting back from today. */
  sessionEveryDays?: number;
}

const PLANS: RecordPlan[] = [
  { days: 90, completion: 0.85, base: { mood: 6, stress: 5, sleepQuality: 6, hoursSlept: 7 }, sessionEveryDays: 14 },
  { days: 60, completion: 0.5, base: { mood: 5, stress: 6, sleepQuality: 5, hoursSlept: 6.5 }, reissueDaysAgo: 20 },
  { days: 30, completion: 0.9, base: { mood: 5, stress: 6, sleepQuality: 5, hoursSlept: 6 }, flaggedDaysAgo: 12, sessionEveryDays: 7 },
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
    const level = { ...plan.base };
    for (let i = 0; i < plan.days; i++) {
      const date = addDays(start, i);
      // Values drift a little day to day; they are random, not a storyline.
      level.mood = clamp(level.mood + (rand() - 0.5) * 1.4, 2, 9);
      level.stress = clamp(level.stress + (rand() - 0.5) * 1.4, 2, 9);
      level.sleepQuality = clamp(level.sleepQuality + (rand() - 0.5) * 1.4, 2, 9);
      level.hoursSlept = clamp(level.hoursSlept + (rand() - 0.5) * 1.2, 4, 9.5);
      const answered = rand() < plan.completion;
      if (!answered && date !== flaggedDate) continue;

      const jitter = () => Math.round((rand() - 0.5) * 2);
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
        scores: {
          mood: clamp(Math.round(level.mood) + jitter(), 1, 10),
          stress: clamp(Math.round(level.stress) + jitter(), 1, 10),
          sleepQuality: clamp(Math.round(level.sleepQuality) + jitter(), 1, 10),
          hoursSlept: clamp(Math.round(level.hoursSlept * 2) / 2, 0, 14),
        },
        copingSkill: rand() < 0.55,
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
