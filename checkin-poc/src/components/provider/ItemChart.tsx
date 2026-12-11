import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ScoredItem } from '../../config';
import type { EventMarker } from '../../data/types';
import { formatDate, formatShortDate } from '../../lib/dates';
import type { SeriesPoint } from '../../lib/stats';
import { useChartColors } from '../../hooks/useChartColors';

export function axisTicks(item: ScoredItem): number[] {
  const step = item.max - item.min <= 9 ? 3 : 2;
  const ticks: number[] = [];
  for (let v = item.min; v <= item.max; v += step) ticks.push(v);
  return ticks;
}

const fmt = (v: number | null | undefined) => (v === null || v === undefined ? '—' : Number.isInteger(v) ? String(v) : v.toFixed(1));

interface Row {
  date: string;
  value: number | null;
  avg: number | null;
}

function ChartTooltip({ active, payload, item, showAvg, markers }: {
  active?: boolean;
  payload?: { payload: Row }[];
  item: ScoredItem;
  showAvg: boolean;
  markers: EventMarker[];
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  const here = markers.filter((m) => m.date === row.date);
  return (
    <div className="card small" style={{ padding: '0.5rem 0.7rem' }}>
      <div style={{ fontWeight: 600 }}>{formatDate(row.date)}</div>
      <div>{row.value === null ? 'No entry' : `${item.label}: ${fmt(row.value)}`}</div>
      {showAvg && row.avg !== null && <div className="muted">7-day average: {fmt(row.avg)}</div>}
      {here.map((m) => (
        <div key={m.id} className="muted">
          Marker: {m.label}
        </div>
      ))}
    </div>
  );
}

export function ItemChart({
  item,
  series,
  rolling,
  markers,
  width,
  height = 220,
}: {
  item: ScoredItem;
  series: SeriesPoint[];
  rolling: (number | null)[] | null;
  markers: EventMarker[];
  /** Fixed width for print; omit to fill the container. */
  width?: number;
  height?: number;
}) {
  const c = useChartColors();
  const data: Row[] = series.map((p, i) => ({ date: p.date, value: p.value, avg: rolling?.[i] ?? null }));
  const inRange = markers.filter((m) => series.length && m.date >= series[0].date && m.date <= series[series.length - 1].date);
  const sparse = series.length > 120;

  const chart = (
    <LineChart data={data} width={width} height={width ? height : undefined} margin={{ top: 18, right: 12, bottom: 0, left: -18 }}>
      <CartesianGrid stroke={c['--grid']} vertical={false} />
      <XAxis
        dataKey="date"
        tickFormatter={formatShortDate}
        minTickGap={28}
        tick={{ fill: c['--axis'], fontSize: 11 }}
        stroke={c['--grid']}
      />
      <YAxis
        domain={[item.min, item.max]}
        ticks={axisTicks(item)}
        tick={{ fill: c['--axis'], fontSize: 11 }}
        stroke={c['--grid']}
        allowDecimals
      />
      {inRange.map((m) => (
        <ReferenceLine
          key={m.id}
          x={m.date}
          stroke={c['--marker']}
          strokeDasharray="3 3"
          label={{ value: m.label, position: 'top', fill: c['--axis'], fontSize: 10 }}
        />
      ))}
      <Tooltip
        content={<ChartTooltip item={item} showAvg={rolling !== null} markers={inRange} />}
        cursor={{ stroke: c['--axis'], strokeWidth: 1 }}
        isAnimationActive={false}
      />
      <Line
        type="linear"
        dataKey="value"
        name={item.label}
        stroke={c['--series-1']}
        strokeWidth={2}
        dot={sparse ? false : { r: 2.5, fill: c['--series-1'], strokeWidth: 0 }}
        activeDot={{ r: 5, stroke: c['--surface'], strokeWidth: 2 }}
        connectNulls={false}
        isAnimationActive={false}
      />
      {rolling && (
        <Line
          type="linear"
          dataKey="avg"
          name="7-day average"
          stroke={c['--series-2']}
          strokeWidth={2}
          strokeDasharray="5 3"
          dot={false}
          activeDot={false}
          connectNulls={false}
          isAnimationActive={false}
        />
      )}
    </LineChart>
  );

  return (
    <figure style={{ margin: 0 }} className="card">
      <figcaption className="row spread" style={{ marginBottom: '0.25rem' }}>
        <h3 style={{ margin: 0 }}>{item.label}</h3>
        <span className="muted small">
          {item.min}–{item.max}
          {item.unit === 'h' ? ' hours' : ''}
        </span>
      </figcaption>
      {width ? (
        chart
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          {chart}
        </ResponsiveContainer>
      )}
      <div className="legend">
        <span>
          <i className="swatch" style={{ background: c['--series-1'] }} /> Entered value
        </span>
        {rolling && (
          <span>
            <i className="dash" style={{ borderColor: c['--series-2'] }} /> 7-day average
          </span>
        )}
        {inRange.length > 0 && (
          <span>
            <i className="dash" style={{ borderColor: c['--marker'], borderTopWidth: 1 }} /> Event marker
          </span>
        )}
        <span>Gaps are days with no entry.</span>
      </div>
    </figure>
  );
}
