import { eachDay, formatDate, parseDateKey } from '../lib/dates';

/**
 * One square per calendar day: filled if an entry exists, empty if not.
 * A count, not a judgment, so it is the same color whatever was entered.
 */
export function DayMarks({
  answered,
  start,
  end,
  today,
  notBefore,
  layout = 'strip',
  size = 'md',
}: {
  answered: ReadonlySet<string>;
  start: string;
  end: string;
  /** Days after this are drawn as not yet reached. */
  today?: string;
  /** Days before this (e.g. before the record was linked) are drawn as not applicable. */
  notBefore?: string | null;
  layout?: 'strip' | 'month';
  size?: 'sm' | 'md' | 'lg';
}) {
  const days = eachDay(start, end);
  const reached = days.filter((d) => (!today || d <= today) && (!notBefore || d >= notBefore));
  const count = reached.filter((d) => answered.has(d)).length;
  // Monday-first calendar: blank cells before the 1st.
  const lead = layout === 'month' ? (parseDateKey(start).getDay() + 6) % 7 : 0;

  return (
    <div
      className={`daymarks ${layout} ${size}`}
      role="img"
      aria-label={`${count} of ${reached.length} days with a check-in`}
    >
      {layout === 'month' &&
        ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={`h${i}`} className="dm-head" aria-hidden>
            {d}
          </span>
        ))}
      {Array.from({ length: lead }, (_, i) => (
        <span key={`b${i}`} className="dm-blank" aria-hidden />
      ))}
      {days.map((d) => {
        const state =
          (today && d > today) || (notBefore && d < notBefore) ? 'future' : answered.has(d) ? 'on' : 'off';
        return (
          <span
            key={d}
            className={`dm ${state}${d === today ? ' today' : ''}`}
            title={`${formatDate(d)}: ${state === 'on' ? 'check-in' : state === 'future' ? 'not counted' : 'no check-in'}`}
          >
            {layout === 'month' ? parseDateKey(d).getDate() : null}
          </span>
        );
      })}
    </div>
  );
}
