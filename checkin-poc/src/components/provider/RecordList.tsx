import { useStore } from '../../data';
import { addDays, formatDate, toDateKey } from '../../lib/dates';
import { maskRecordId } from '../../lib/keys';
import { RecordName } from '../RecordName';
import { currentKey, periodRange, recordStartDate } from '../../lib/records';
import { completion } from '../../lib/stats';
import { DayMarks } from '../DayMarks';
import { Icon } from '../Icon';

export function RecordList({ onOpen }: { onOpen: (recordId: string) => void }) {
  const store = useStore();
  const today = toDateKey(new Date());
  const keys = store.listKeys();
  const stripStart = addDays(today, -29);

  const rows = store
    .listRecords()
    .map((r) => {
      const entries = store.listEntries(r.id);
      const start = recordStartDate(keys, entries, r.id);
      const { start: from, end } = periodRange('30', today, start);
      return {
        id: r.id,
        key: currentKey(keys, r.id),
        start,
        dates: new Set(entries.map((e) => e.date)),
        comp: start ? completion(entries, from, end) : null,
        last: entries.at(-1)?.date ?? null,
        flagged: entries.filter((e) => e.flagged).length,
      };
    })
    // Records with flagged entries first, then most recent entry first.
    .sort((a, b) => Number(b.flagged > 0) - Number(a.flagged > 0) || (b.last ?? '').localeCompare(a.last ?? ''));

  return (
    <>
      <div className="work-head">
        <div>
          <h1>Records</h1>
          <p className="sub">Check-ins over the last 30 days. Open a record to review it before a session.</p>
        </div>
      </div>
      <div className="sheet table-scroll">
        <table>
          <thead>
            <tr>
              <th>Record</th>
              <th>Last 30 days</th>
              <th>Last check-in</th>
              <th>Key</th>
              <th>Flagged</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className={`open-row${r.flagged > 0 ? ' flagged' : ''}`}
                onClick={() => onOpen(r.id)}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onOpen(r.id)}
                aria-label={`Open ${maskRecordId(r.id)}`}
              >
                <td style={{ fontWeight: 600 }}>
                  <RecordName id={r.id} />
                </td>
                <td>
                  {r.comp ? (
                    <div className="completion">
                      {/* Days before the record was linked are drawn as not reached. */}
                      <DayMarks answered={r.dates} start={stripStart} end={today} notBefore={r.start} size="sm" />
                      <span className="frac">
                        {r.comp.answered} of {r.comp.days} days
                      </span>
                    </div>
                  ) : (
                    <span className="faint small">Waiting for the client to link</span>
                  )}
                </td>
                <td className="small">{r.last ? formatDate(r.last) : <span className="faint">None yet</span>}</td>
                <td>{r.key ? <span className={`status ${r.key.status}`}>{r.key.status}</span> : '—'}</td>
                <td>
                  {r.flagged > 0 ? (
                    <span className="flag-tag">
                      <Icon name="flag" size={16} /> {r.flagged}
                    </span>
                  ) : (
                    <span className="faint">0</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
