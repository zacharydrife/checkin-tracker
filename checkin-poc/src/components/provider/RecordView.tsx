import { useState } from 'react';
import { SCORED_ITEMS } from '../../config';
import { useStore } from '../../data';
import { formatDate, toDateKey } from '../../lib/dates';
import { maskRecordId } from '../../lib/keys';
import { currentKey, PERIODS, periodRange, recordStartDate, type Period } from '../../lib/records';
import { dailySeries, rollingAverage } from '../../lib/stats';
import { ItemChart } from './ItemChart';
import { Markers } from './Markers';
import { MonthOverlay } from './MonthOverlay';
import { FlaggedPinned, NarrativeLog } from './NarrativeLog';
import { Summary } from './Summary';

export function RecordView({
  recordId,
  onBack,
  onReport,
}: {
  recordId: string;
  onBack: () => void;
  onReport: (start: string, end: string) => void;
}) {
  const store = useStore();
  const [period, setPeriod] = useState<Period>('30');
  const [showAvg, setShowAvg] = useState(false);
  const [newestFirst, setNewestFirst] = useState(false);

  const today = toDateKey(new Date());
  const entries = store.listEntries(recordId);
  const markers = store.listMarkers(recordId);
  const keys = store.listKeys();
  const key = currentKey(keys, recordId);
  const recordStart = recordStartDate(keys, entries, recordId);
  const { start, end } = periodRange(period, today, recordStart);
  const inPeriod = entries.filter((e) => e.date >= start && e.date <= end);

  return (
    <div className="stack">
      <div className="row spread">
        <div>
          <button className="linklike small" onClick={onBack}>
            ← All records
          </button>
          <h1 style={{ marginTop: '0.25rem' }}>{maskRecordId(recordId)}</h1>
          <div className="muted small">
            Key status: {key ? <span className={`badge ${key.status}`}>{key.status}</span> : '—'}
            {recordStart && ` · In use since ${formatDate(recordStart)}`}
          </div>
        </div>
        <div className="row">
          <div className="seg" role="group" aria-label="Date range">
            {PERIODS.map((p) => (
              <button key={p.id} className={period === p.id ? 'on' : ''} onClick={() => setPeriod(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
          <label className="row small">
            <input type="checkbox" checked={showAvg} onChange={(e) => setShowAvg(e.target.checked)} />
            7-day rolling average
          </label>
          <button className="btn ghost" onClick={() => onReport(start, end)}>
            Print report
          </button>
        </div>
      </div>

      <p className="muted small" style={{ margin: 0 }}>
        {formatDate(start)} – {formatDate(end)}
      </p>
      <Summary entries={entries} start={start} end={end} />

      <FlaggedPinned entries={entries.filter((e) => e.flagged)} />

      <div className="chart-grid">
        {SCORED_ITEMS.map((item) => {
          const series = dailySeries(entries, item.id, start, end);
          return (
            <ItemChart key={item.id} item={item} series={series} rolling={showAvg ? rollingAverage(series, 7) : null} markers={markers} />
          );
        })}
      </div>

      <MonthOverlay entries={entries} />
      <Markers recordId={recordId} />

      <section className="stack">
        <div className="row spread">
          <h2 style={{ margin: 0 }}>Narrative log ({inPeriod.length})</h2>
          <div className="seg" role="group" aria-label="Order">
            <button className={!newestFirst ? 'on' : ''} onClick={() => setNewestFirst(false)}>
              Oldest first
            </button>
            <button className={newestFirst ? 'on' : ''} onClick={() => setNewestFirst(true)}>
              Newest first
            </button>
          </div>
        </div>
        <NarrativeLog entries={inPeriod} newestFirst={newestFirst} />
      </section>
    </div>
  );
}
