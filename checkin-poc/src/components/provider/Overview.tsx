import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '../../data';
import { addDays, eachDay, formatDate, formatShortDate, toDateKey } from '../../lib/dates';
import { findCrisisPhrases } from '../../lib/crisis';
import { pct } from '../../lib/records';
import { useChartColors } from '../../hooks/useChartColors';
import { Icon } from '../Icon';
import { RecordName } from '../RecordName';
import { ClientsTable } from './ClientsTable';
import { caseloadCompletion, recordRows } from './recordRows';

export function when(iso: string, today: string) {
  const d = toDateKey(new Date(iso));
  const t = new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (d === today) return `Today, ${t}`;
  if (d === addDays(today, -1)) return `Yesterday, ${t}`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function Overview({
  onOpen,
  onGo,
}: {
  onOpen: (recordId: string, tab?: 'journal') => void;
  onGo: (page: 'clients' | 'flagged' | 'keys') => void;
}) {
  const store = useStore();
  const c = useChartColors();
  const today = toDateKey(new Date());
  const rows = recordRows(store, today);
  const active = rows.filter((r) => r.key?.status === 'active');
  const checkedToday = active.filter((r) => r.dates.has(today)).length;
  const week = caseloadCompletion(rows, today, 7);
  const flagged = rows.flatMap((r) => r.entries.filter((e) => e.flagged)).sort((a, b) => b.date.localeCompare(a.date));
  const waiting = store.listKeys().filter((k) => k.status === 'unredeemed').length;

  const days = eachDay(addDays(today, -29), today);
  const perDay = days.map((date) => ({ date, count: rows.filter((r) => r.dates.has(date)).length }));
  const recent = rows
    .flatMap((r) => r.entries)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Overview</h1>
          <p className="sub">{formatDate(today)}. Counts only; open a record to see what was entered.</p>
        </div>
      </div>

      <div className="kpis">
        <button className="kpi" onClick={() => onGo('clients')}>
          <span className="k">
            <Icon name="users" size={16} /> Active records
          </span>
          <span className="v">{active.length}</span>
          <span className="d">of {rows.length} records</span>
        </button>
        <div className="kpi">
          <span className="k">
            <Icon name="check" size={16} /> Checked in today
          </span>
          <span className="v">
            {checkedToday} <small>of {active.length}</small>
          </span>
          <span className="d">active records</span>
        </div>
        <div className="kpi">
          <span className="k">
            <Icon name="calendar" size={16} /> Last 7 days
          </span>
          <span className="v">{pct(week.rate)}</span>
          <span className="d">
            {week.answered} of {week.days} record-days answered
          </span>
        </div>
        <button className={`kpi${flagged.length ? ' attention' : ''}`} onClick={() => onGo('flagged')}>
          <span className="k">
            <Icon name="flag" size={16} /> Flagged entries
          </span>
          <span className="v">{flagged.length}</span>
          <span className="d">contain a listed phrase</span>
        </button>
        <button className="kpi" onClick={() => onGo('keys')}>
          <span className="k">
            <Icon name="key" size={16} /> Keys waiting
          </span>
          <span className="v">{waiting}</span>
          <span className="d">issued, not yet redeemed</span>
        </button>
      </div>

      <div className="grid two">
        <section className="panel">
          <div className="panel-head">
            <h2>Check-ins per day</h2>
            <span className="hint">Records with a check-in, last 30 days</span>
          </div>
          <div className="panel-body" style={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height="100%" minHeight={240}>
              <BarChart data={perDay} margin={{ top: 8, right: 8, bottom: 0, left: -24 }} barCategoryGap={2}>
                <CartesianGrid stroke={c['--grid']} vertical={false} />
                <XAxis dataKey="date" tickFormatter={formatShortDate} minTickGap={24} tick={{ fill: c['--axis'], fontSize: 11 }} stroke={c['--grid']} />
                <YAxis allowDecimals={false} domain={[0, Math.max(1, rows.length)]} tick={{ fill: c['--axis'], fontSize: 11 }} stroke={c['--grid']} />
                <Tooltip
                  cursor={{ fill: c['--grid'] }}
                  isAnimationActive={false}
                  labelFormatter={(d) => formatDate(String(d))}
                  formatter={(v) => [`${v} of ${rows.length} records`, 'Check-ins']}
                  contentStyle={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 13 }}
                />
                <Bar dataKey="count" fill={c['--chart-value']} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Flagged entries</h2>
            {flagged.length > 0 && (
              <button className="text-btn small" onClick={() => onGo('flagged')}>
                Read all <Icon name="chevron" size={14} />
              </button>
            )}
          </div>
          {flagged.length === 0 ? (
            <p className="empty small">No entries contain a listed phrase.</p>
          ) : (
            <ul className="activity">
              {flagged.slice(0, 5).map((e) => (
                <li key={e.id}>
                  <span className="dot flag">
                    <Icon name="flag" size={14} />
                  </span>
                  <span className="small">
                    <button onClick={() => onOpen(e.recordId, 'journal')}>
                      <RecordName id={e.recordId} />
                    </button>
                    <span className="faint" style={{ display: 'block' }}>
                      Phrase: {findCrisisPhrases(e.narrative).join(', ') || 'removed in a later edit'}
                    </span>
                  </span>
                  <span className="t">{formatDate(e.date)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid two">
        <section className="panel">
          <div className="panel-head">
            <h2>Records</h2>
            <button className="text-btn small" onClick={() => onGo('clients')}>
              All records <Icon name="chevron" size={14} />
            </button>
          </div>
          <div className="panel-body flush">
            <ClientsTable rows={rows} today={today} onOpen={onOpen} compact />
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Recent activity</h2>
          </div>
          <ul className="activity">
            {recent.map((e) => (
              <li key={e.id}>
                <span className={`dot${e.flagged ? ' flag' : ''}`}>
                  <Icon name={e.flagged ? 'flag' : 'check'} size={14} />
                </span>
                <span className="small">
                  <button onClick={() => onOpen(e.recordId)}>
                    <RecordName id={e.recordId} />
                  </button>{' '}
                  {e.updatedAt !== e.createdAt ? 'changed a check-in' : 'checked in'}
                </span>
                <span className="t">{when(e.updatedAt, today)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
