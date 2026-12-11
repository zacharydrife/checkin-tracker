import { useStore } from '../../data';
import { formatDate, toDateKey } from '../../lib/dates';
import { maskRecordId } from '../../lib/keys';
import { currentKey, pct, periodRange, recordStartDate } from '../../lib/records';
import { completion } from '../../lib/stats';

export function RecordList({ onOpen }: { onOpen: (recordId: string) => void }) {
  const store = useStore();
  const today = toDateKey(new Date());
  const keys = store.listKeys();

  const rows = store
    .listRecords()
    .map((r) => {
      const entries = store.listEntries(r.id);
      const start = recordStartDate(keys, entries, r.id);
      const { start: from, end } = periodRange('30', today, start);
      return {
        id: r.id,
        key: currentKey(keys, r.id),
        comp: start ? completion(entries, from, end) : null,
        last: entries.at(-1)?.date ?? null,
        flagged: entries.filter((e) => e.flagged).length,
      };
    })
    // Records with flagged entries first, then most recent entry first.
    .sort((a, b) => Number(b.flagged > 0) - Number(a.flagged > 0) || (b.last ?? '').localeCompare(a.last ?? ''));

  return (
    <section className="card">
      <h2>Records</h2>
      <table>
        <thead>
          <tr>
            <th>Record</th>
            <th>Key status</th>
            <th>Completion, last 30 days</th>
            <th>Last entry</th>
            <th>Flag</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="clickable" onClick={() => onOpen(r.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(r.id)}>
              <td className="mono">{maskRecordId(r.id)}</td>
              <td>{r.key ? <span className={`badge ${r.key.status}`}>{r.key.status}</span> : '—'}</td>
              <td>{r.comp ? `${pct(r.comp.rate)} (${r.comp.answered} of ${r.comp.days} days)` : <span className="muted">Not linked yet</span>}</td>
              <td>{r.last ? formatDate(r.last) : <span className="muted">None</span>}</td>
              <td>{r.flagged > 0 ? <span className="flag">⚑ {r.flagged} flagged</span> : <span className="muted">—</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
