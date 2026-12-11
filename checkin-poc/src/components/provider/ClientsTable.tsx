import { useState } from 'react';
import { addDays, formatDate } from '../../lib/dates';
import { pct } from '../../lib/records';
import { DayMarks } from '../DayMarks';
import { Icon } from '../Icon';
import { RecordName } from '../RecordName';
import { defaultOrder, type RecordRow } from './recordRows';

type Sort = 'default' | 'last' | 'completion';

export function ClientsTable({
  rows,
  today,
  onOpen,
  sortable = false,
  compact = false,
}: {
  rows: RecordRow[];
  today: string;
  onOpen: (recordId: string) => void;
  sortable?: boolean;
  /** Fewer columns, for the overview. */
  compact?: boolean;
}) {
  const [sort, setSort] = useState<Sort>('default');
  const sorted = rows.slice().sort((a, b) => {
    if (sort === 'last') return (b.last?.date ?? '').localeCompare(a.last?.date ?? '');
    if (sort === 'completion') return (b.comp30?.rate ?? -1) - (a.comp30?.rate ?? -1);
    return defaultOrder(a, b);
  });
  const stripStart = addDays(today, -29);
  const head = (id: Sort, label: string) =>
    sortable ? (
      <button onClick={() => setSort(sort === id ? 'default' : id)} aria-sort={sort === id ? 'descending' : undefined}>
        {label}
        {sort === id && ' ↓'}
      </button>
    ) : (
      label
    );

  if (rows.length === 0) return <p className="empty">No records match.</p>;

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Record</th>
            {!compact && <th>Key</th>}
            <th>Last 30 days</th>
            <th>{head('completion', 'Completion')}</th>
            {!compact && <th>{head('last', 'Last check-in')}</th>}
            <th>Flagged</th>
            {!compact && (
              <th>
                <span className="visually-hidden">Open</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr
              key={r.id}
              className={`open-row${r.flagged > 0 ? ' flagged' : ''}`}
              onClick={() => onOpen(r.id)}
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onOpen(r.id)}
            >
              <td style={{ fontWeight: 600 }}>
                <RecordName id={r.id} />
              </td>
              {!compact && <td>{r.key ? <span className={`status ${r.key.status}`}>{r.key.status}</span> : '—'}</td>}
              <td>
                {r.start ? (
                  <div className="completion">
                    <DayMarks answered={r.dates} start={stripStart} end={today} notBefore={r.start} size="sm" />
                  </div>
                ) : (
                  <span className="faint small">{compact ? 'Not linked yet' : 'Waiting for the client to link'}</span>
                )}
              </td>
              <td className="small">
                {r.comp30 ? (
                  <>
                    <b style={{ fontWeight: 600 }}>{pct(r.comp30.rate)}</b>
                    {!compact && (
                      <span className="faint">
                        {' '}
                        {r.comp30.answered} of {r.comp30.days} days
                      </span>
                    )}
                  </>
                ) : (
                  <span className="faint">—</span>
                )}
              </td>
              {!compact && (
                <td className="small">{r.last ? formatDate(r.last.date) : <span className="faint">None yet</span>}</td>
              )}
              <td>
                {r.flagged > 0 ? (
                  <span className="flag-tag">
                    <Icon name="flag" size={15} /> {r.flagged}
                  </span>
                ) : (
                  <span className="faint">0</span>
                )}
              </td>
              {!compact && (
                <td style={{ color: 'var(--ink-3)' }}>
                  <Icon name="chevron" size={16} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
