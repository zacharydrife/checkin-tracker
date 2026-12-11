import {
  BINARY_ITEMS,
  DOMAINS,
  DSM_NOTE,
  ITEM_SOURCE_NOTE,
  REFERENCE_THRESHOLD,
  REFERENCE_WINDOW_DAYS,
  SCORED_ITEMS,
  SEVERITY_ANCHORS,
  SOURCES,
} from '../../config';
import type { Entry } from '../../data/types';
import { addDays } from '../../lib/dates';
import { completion, daysAtOrAbove, mean } from '../../lib/stats';

const fmt = (v: number | null) => (v === null ? '—' : v.toFixed(1));

/**
 * Counts and averages for a period, laid out against related DSM-5-TR criteria.
 * Arithmetic only: no criterion is marked as met.
 */
export function Summary({ entries, start, end }: { entries: Entry[]; start: string; end: string }) {
  const inPeriod = entries.filter((e) => e.date >= start && e.date <= end);
  const comp = completion(entries, start, end);
  const recentStart = addDays(end, -(REFERENCE_WINDOW_DAYS - 1));
  const recentFrom = recentStart < start ? start : recentStart;
  const threshold = `${SEVERITY_ANCHORS[REFERENCE_THRESHOLD]} or higher`;

  return (
    <>
      <div className="figures">
        <div className="figure">
          <div className="v">
            {comp.answered} <small>of {comp.days}</small>
          </div>
          <div className="l">Days with a check-in</div>
        </div>
        {BINARY_ITEMS.map((b) => (
          <div key={b.id} className="figure">
            <div className="v">
              {inPeriod.filter((e) => e.answers[b.id]).length} <small>of {inPeriod.length}</small>
            </div>
            <div className="l">{b.label}: yes</div>
          </div>
        ))}
      </div>
      <div className="table-scroll">
        <table className="dsm-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Related DSM-5-TR criteria</th>
              <th className="num">Average</th>
              <th className="num">Days {threshold}, this range</th>
              <th className="num">Days {threshold}, last {REFERENCE_WINDOW_DAYS}</th>
            </tr>
          </thead>
          {DOMAINS.map((d) => (
            <tbody key={d.id}>
              <tr className="group">
                <th colSpan={5} scope="colgroup">
                  {d.label}
                </th>
              </tr>
              {SCORED_ITEMS.filter((i) => i.domain === d.id).map((i) => {
                const avg = mean(inPeriod.map((e) => e.scores[i.id]));
                const range = daysAtOrAbove(entries, i.id, REFERENCE_THRESHOLD, start, end);
                const recent = daysAtOrAbove(entries, i.id, REFERENCE_THRESHOLD, recentFrom, end);
                return (
                  <tr key={i.id}>
                    <td style={{ fontWeight: 500 }}>{i.label}</td>
                    <td className="ref">{i.dsmRef}</td>
                    <td className="num">
                      {fmt(avg)}
                      {i.unit === 'h' ? ' h' : ''}
                    </td>
                    <td className="num">{i.severity ? `${range.count} of ${range.answered}` : '—'}</td>
                    <td className="num">{i.severity ? `${recent.count} of ${recent.answered}` : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          ))}
          <tbody>
            <tr className="group">
              <th colSpan={5} scope="colgroup">
                Other
              </th>
            </tr>
            {BINARY_ITEMS.map((b) => {
              const yes = inPeriod.filter((e) => e.answers[b.id]).length;
              const recent = inPeriod.filter((e) => e.date >= recentFrom);
              return (
                <tr key={b.id}>
                  <td style={{ fontWeight: 500 }}>{b.label}</td>
                  <td className="ref">{b.dsmRef ?? '—'}</td>
                  <td className="num">—</td>
                  <td className="num">
                    {yes} of {inPeriod.length} yes
                  </td>
                  <td className="num">
                    {recent.filter((e) => e.answers[b.id]).length} of {recent.length} yes
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="dsm-note">
        <p>
          {DSM_NOTE} Ratings run 0 to 4 ({SEVERITY_ANCHORS.join(', ')}). Counts are days with a rating of {REFERENCE_THRESHOLD} (
          {SEVERITY_ANCHORS[REFERENCE_THRESHOLD]}) or higher, out of days answered. {ITEM_SOURCE_NOTE}
        </p>
        <div className="sources">
          <h3>Sources</h3>
          <ul>
            {SOURCES.map((r) => (
              <li key={r.url}>
                {r.before}
                <i>{r.italic}</i>
                {r.after}
                <a href={r.url}>{r.url}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
