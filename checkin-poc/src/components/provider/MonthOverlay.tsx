import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SCORED_ITEMS, type ScoredItemId } from '../../config';
import type { Entry } from '../../data/types';
import { formatMonth } from '../../lib/dates';
import { monthOverlay, monthsWithEntries } from '../../lib/stats';
import { seriesColor, useChartColors } from '../../hooks/useChartColors';
import { axisTicks } from './ItemChart';

const MAX_MONTHS = 6;

export function MonthOverlay({ entries }: { entries: Entry[] }) {
  const c = useChartColors();
  const available = useMemo(() => monthsWithEntries(entries), [entries]);
  const [itemId, setItemId] = useState<ScoredItemId>('mood');
  const [months, setMonths] = useState<string[]>(() => available.slice(-2));
  const [asTable, setAsTable] = useState(false);
  const item = SCORED_ITEMS.find((i) => i.id === itemId)!;
  const selected = available.filter((m) => months.includes(m));
  const rows = monthOverlay(entries, itemId, selected);
  // Color follows the month, not its position in the selection.
  const colorOf = (m: string) => seriesColor(c, available.indexOf(m));

  const toggle = (m: string) =>
    setMonths((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : cur.length >= MAX_MONTHS ? cur : [...cur, m]));

  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>Month over month</h2>
          <p className="quiet small">One item, several months, lined up by day of the month.</p>
        </div>
        <div className="toolbar">
          <label className="check">
            Item
            <select value={itemId} onChange={(e) => setItemId(e.target.value as ScoredItemId)} style={{ width: 'auto' }}>
              {SCORED_ITEMS.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.label}
                </option>
              ))}
            </select>
          </label>
          <button className="btn secondary small" onClick={() => setAsTable((t) => !t)} disabled={selected.length < 2}>
            {asTable ? 'Show chart' : 'Show table'}
          </button>
        </div>
      </div>
      <div className="sheet sheet-pad">
      <div className="chips" role="group" aria-label="Months" style={{ marginBottom: '1rem' }}>
        {available.map((m) => (
          <label key={m} className="chip">
            <input type="checkbox" checked={months.includes(m)} onChange={() => toggle(m)} />
            <i className="swatch" style={{ background: colorOf(m) }} />
            {formatMonth(m)}
          </label>
        ))}
      </div>
      {available.length < 2 ? (
        <p className="quiet">This record needs check-ins in at least two months.</p>
      ) : selected.length < 2 ? (
        <p className="quiet">Select two or more months to compare.</p>
      ) : asTable ? (
        <div style={{ overflowX: 'auto' }}>
          <table className="small">
            <thead>
              <tr>
                <th>Day</th>
                {selected.map((m) => (
                  <th key={m}>{formatMonth(m)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.day}>
                  <td>{r.day}</td>
                  {selected.map((m) => (
                    <td key={m}>{r[m] ?? '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 16, left: -18 }}>
              <CartesianGrid stroke={c['--grid']} vertical={false} />
              <XAxis
                dataKey="day"
                type="number"
                domain={[1, 31]}
                ticks={[1, 5, 10, 15, 20, 25, 31]}
                tick={{ fill: c['--axis'], fontSize: 11 }}
                stroke={c['--grid']}
                label={{ value: 'Day of month', position: 'insideBottomRight', offset: -2, fill: c['--axis'], fontSize: 11 }}
              />
              <YAxis domain={[item.min, item.max]} ticks={axisTicks(item)} tick={{ fill: c['--axis'], fontSize: 11 }} stroke={c['--grid']} />
              <Tooltip
                isAnimationActive={false}
                labelFormatter={(d) => `Day ${d}`}
                formatter={(v, name) => [v ?? 'No entry', formatMonth(String(name))]}
                contentStyle={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 10, fontSize: 13 }}
              />
              {selected.map((m) => (
                <Line
                  key={m}
                  dataKey={m}
                  name={m}
                  stroke={colorOf(m)}
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: colorOf(m), strokeWidth: 0 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <div className="legend">
            {selected.map((m) => (
              <span key={m}>
                <i className="swatch" style={{ background: colorOf(m) }} /> {formatMonth(m)}
              </span>
            ))}
            <span className="gap-note">{item.label}, values as entered. Gaps are days with no check-in.</span>
          </div>
        </>
      )}
      </div>
    </section>
  );
}
