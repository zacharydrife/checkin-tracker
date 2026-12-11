import { useState } from 'react';
import { SCORED_ITEMS } from '../../config';
import { useStore } from '../../data';
import { formatDate, formatTimestamp, toDateKey } from '../../lib/dates';
import { maskRecordId } from '../../lib/keys';
import { recordStartDate } from '../../lib/records';
import { dailySeries, rollingAverage } from '../../lib/stats';
import { ItemChart } from './ItemChart';
import { FlaggedPinned, NarrativeLog } from './NarrativeLog';
import { Summary } from './Summary';

export function PrintReport({
  recordId,
  initialStart,
  initialEnd,
  onBack,
}: {
  recordId: string;
  initialStart: string;
  initialEnd: string;
  onBack: () => void;
}) {
  const store = useStore();
  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const [showAvg, setShowAvg] = useState(false);
  const entries = store.listEntries(recordId);
  const markers = store.listMarkers(recordId);
  const min = recordStartDate(store.listKeys(), entries, recordId) ?? undefined;
  const max = toDateKey(new Date());
  const valid = start <= end;
  const inPeriod = entries.filter((e) => e.date >= start && e.date <= end);
  const markersInPeriod = markers.filter((m) => m.date >= start && m.date <= end);

  return (
    <div className="stack">
      <div className="row spread no-print">
        <button className="linklike" onClick={onBack}>
          ← Back to record
        </button>
        <div className="row">
          <label className="row small">
            From <input type="date" value={start} min={min} max={end} onChange={(e) => setStart(e.target.value)} style={{ width: 'auto' }} />
          </label>
          <label className="row small">
            To <input type="date" value={end} min={start} max={max} onChange={(e) => setEnd(e.target.value)} style={{ width: 'auto' }} />
          </label>
          <label className="row small">
            <input type="checkbox" checked={showAvg} onChange={(e) => setShowAvg(e.target.checked)} />
            7-day rolling average
          </label>
          <button className="btn" onClick={() => window.print()} disabled={!valid}>
            Print
          </button>
        </div>
      </div>

      {!valid ? (
        <p className="error">The start date must be on or before the end date.</p>
      ) : (
        <div className="report stack">
          <header>
            <h1>Check-in report: {maskRecordId(recordId)}</h1>
            <div className="muted small">
              {formatDate(start)} – {formatDate(end)} · Generated {formatTimestamp(new Date().toISOString())}
            </div>
            <p className="small" style={{ marginTop: '0.5rem' }}>
              Values are as entered by the client. Narratives are reproduced word for word. Averages and counts are simple
              arithmetic.
            </p>
          </header>
          <Summary entries={entries} start={start} end={end} />
          <FlaggedPinned entries={inPeriod.filter((e) => e.flagged)} wholeRecord={false} />
          <div className="chart-grid">
            {SCORED_ITEMS.map((item) => {
              const series = dailySeries(entries, item.id, start, end);
              return (
                <ItemChart
                  key={item.id}
                  item={item}
                  series={series}
                  rolling={showAvg ? rollingAverage(series, 7) : null}
                  markers={markers}
                  width={680}
                  height={200}
                />
              );
            })}
          </div>
          {markersInPeriod.length > 0 && (
            <section>
              <h2>Event markers</h2>
              <ul className="small">
                {markersInPeriod.map((m) => (
                  <li key={m.id}>
                    {formatDate(m.date)}: {m.label}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2>Narrative log ({inPeriod.length})</h2>
            <NarrativeLog entries={inPeriod} newestFirst={false} />
          </section>
        </div>
      )}
    </div>
  );
}
