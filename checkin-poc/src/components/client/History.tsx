import { COPING_ITEM, SCORED_ITEMS } from '../../config';
import { useStore } from '../../data';
import { formatMonth, monthKeyOf, parseDateKey } from '../../lib/dates';
import type { Entry } from '../../data/types';

export function History({ recordId }: { recordId: string }) {
  const store = useStore();
  const entries = store.listEntries(recordId).slice().reverse();

  if (entries.length === 0) {
    return (
      <>
        <h1 className="screen-title">Past days</h1>
        <p className="screen-lede">Your check-ins will appear here after you save the first one.</p>
      </>
    );
  }

  const byMonth = new Map<string, Entry[]>();
  for (const e of entries) {
    const m = monthKeyOf(e.date);
    byMonth.set(m, [...(byMonth.get(m) ?? []), e]);
  }

  return (
    <>
      <h1 className="screen-title">Past days</h1>
      {[...byMonth].map(([month, list]) => (
        <section key={month}>
          <h2 className="history-month">{formatMonth(month)}</h2>
          {list.map((e) => {
            const d = parseDateKey(e.date);
            return (
              <article key={e.id} className="day-row">
                <div className="day-num">
                  <div className="n">{d.getDate()}</div>
                  <div className="w">{d.toLocaleDateString(undefined, { weekday: 'short' })}</div>
                </div>
                <div>
                  <div className="readings">
                    {SCORED_ITEMS.map((i) => (
                      <span key={i.id}>
                        {i.label} <b>{e.scores[i.id]}</b>
                      </span>
                    ))}
                    <span>
                      {COPING_ITEM.label} <b>{e.copingSkill ? 'yes' : 'no'}</b>
                    </span>
                  </div>
                  {e.narrative && <p className="narrative">{e.narrative}</p>}
                </div>
              </article>
            );
          })}
        </section>
      ))}
    </>
  );
}
