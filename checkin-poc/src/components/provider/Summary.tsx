import { COPING_ITEM, SCORED_ITEMS } from '../../config';
import type { Entry } from '../../data/types';
import { completion, mean } from '../../lib/stats';

const fmt = (v: number | null) => (v === null ? '—' : v.toFixed(1));

/** Counts and averages for a period, as one ruled row of figures. Arithmetic only. */
export function Summary({ entries, start, end }: { entries: Entry[]; start: string; end: string }) {
  const inPeriod = entries.filter((e) => e.date >= start && e.date <= end);
  const comp = completion(entries, start, end);
  const coping = inPeriod.filter((e) => e.copingSkill).length;
  return (
    <div className="figures">
      <div className="figure">
        <div className="v">
          {comp.answered} <small>of {comp.days}</small>
        </div>
        <div className="l">Days with a check-in</div>
      </div>
      {SCORED_ITEMS.map((i) => (
        <div key={i.id} className="figure">
          <div className="v">{fmt(mean(inPeriod.map((e) => e.scores[i.id])))}</div>
          <div className="l">Average {i.label.toLowerCase()}</div>
        </div>
      ))}
      <div className="figure">
        <div className="v">
          {coping} <small>of {inPeriod.length}</small>
        </div>
        <div className="l">{COPING_ITEM.label}</div>
      </div>
    </div>
  );
}
