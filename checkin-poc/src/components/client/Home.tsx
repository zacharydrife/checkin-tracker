import { useStore } from '../../data';
import { formatMonth, monthBounds, monthKeyOf, parseDateKey, toDateKey } from '../../lib/dates';
import { recordStartDate } from '../../lib/records';
import { useNow } from '../../hooks/useNow';
import { DayMarks } from '../DayMarks';
import { STEPS } from './CheckInFlow';
import { Icon } from '../Icon';

const time = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export function Home({ recordId, onStart, onSettings }: { recordId: string; onStart: () => void; onSettings: () => void }) {
  const store = useStore();
  const today = toDateKey(useNow());
  const entries = store.listEntries(recordId);
  const todays = entries.find((e) => e.date === today);
  const month = monthKeyOf(today);
  const { start, end } = monthBounds(month);
  const count = store.countEntriesInMonth(recordId, month);
  const reminder = store.getDevice().reminderTime;
  const day = parseDateKey(today);

  return (
    <>
      <div>
        <p className="quiet">{day.toLocaleDateString(undefined, { weekday: 'long' })}</p>
        <p className="screen-title">{day.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</p>
      </div>

      {todays ? (
        <section className="today-card done">
          <div className="done-row">
            <span className="tick">
              <Icon name="check" size={16} />
            </span>
            Checked in at {time(todays.updatedAt)}
          </div>
          <p className="small quiet">You can change today's check-in until midnight.</p>
          <button className="btn secondary block" onClick={onStart}>
            <Icon name="pen" size={16} /> Change today's check-in
          </button>
        </section>
      ) : (
        <section className="today-card">
          <h2>Today's check-in</h2>
          <p>{STEPS.length} short screens. About two minutes.</p>
          <button className="btn block" onClick={onStart}>
            Start check-in
          </button>
        </section>
      )}

      <section className="card">
        <div className="card-title">
          <span>{formatMonth(month)}</span>
          <span>
            {count} check-in{count === 1 ? '' : 's'}
          </span>
        </div>
        <DayMarks
          answered={new Set(entries.map((e) => e.date))}
          start={start}
          end={end}
          today={today}
          notBefore={recordStartDate(store.listKeys(), entries, recordId)}
          layout="month"
        />
      </section>

      <section className="card" style={{ paddingTop: 0, paddingBottom: 0 }}>
        <button className="row-link" onClick={onSettings}>
          <span>
            <span style={{ display: 'block', fontWeight: 600 }}>Daily reminder</span>
            <span className="sub">{reminder ? `Daily reminder set for ${reminder}` : 'Not set'}</span>
          </span>
          <Icon name="chevron" size={16} />
        </button>
      </section>
    </>
  );
}
