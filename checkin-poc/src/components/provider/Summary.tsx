import { COPING_ITEM, SCORED_ITEMS } from '../../config';
import type { Entry } from '../../data/types';
import { daysInclusive } from '../../lib/dates';
import { pct } from '../../lib/records';
import { completion, mean } from '../../lib/stats';

const fmt = (v: number | null) => (v === null ? '—' : v.toFixed(1));

/** Counts and averages for a period. Arithmetic only. */
export function Summary({ entries, start, end }: { entries: Entry[]; start: string; end: string }) {
  const inPeriod = entries.filter((e) => e.date >= start && e.date <= end);
  const comp = completion(entries, start, end);
  const coping = inPeriod.filter((e) => e.copingSkill).length;
  return (
    <div className="stats">
      <div className="card stat">
        <div className="v">
          {comp.answered} / {daysInclusive(start, end)}
        </div>
        <div className="l">Days answered ({pct(comp.rate)})</div>
      </div>
      {SCORED_ITEMS.map((i) => (
        <div key={i.id} className="card stat">
          <div className="v">{fmt(mean(inPeriod.map((e) => e.scores[i.id])))}</div>
          <div className="l">Average {i.label.toLowerCase()}</div>
        </div>
      ))}
      <div className="card stat">
        <div className="v">
          {coping} / {inPeriod.length}
        </div>
        <div className="l">{COPING_ITEM.label}: yes</div>
      </div>
    </div>
  );
}
