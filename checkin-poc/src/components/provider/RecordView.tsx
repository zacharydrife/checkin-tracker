import { useState } from 'react';
import { SCORED_ITEMS } from '../../config';
import { useStore } from '../../data';
import { formatDate, toDateKey } from '../../lib/dates';

import { RecordName } from '../RecordName';
import { currentKey, PERIODS, periodRange, recordStartDate, type Period } from '../../lib/records';
import { dailySeries, rollingAverage } from '../../lib/stats';
import { DayMarks } from '../DayMarks';
import { Icon } from '../Icon';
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
  const flagged = entries.filter((e) => e.flagged);

  return (
    <>
      <button className="text-btn small" onClick={onBack} style={{ marginBottom: '0.75rem' }}>
        <Icon name="back" size={16} /> All records
      </button>
      <div className="work-head">
        <div>
          <h1>
            <RecordName id={recordId} />
          </h1>
          <p className="sub">
            {key && <span className={`status ${key.status}`}>Key {key.status}</span>}
            {recordStart && <span className="faint">&ensp;In use since {formatDate(recordStart)}</span>}
          </p>
        </div>
        <div className="toolbar">
          <div className="seg" role="group" aria-label="Date range">
            {PERIODS.map((p) => (
              <button key={p.id} aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
          <label className="check">
            <input type="checkbox" checked={showAvg} onChange={(e) => setShowAvg(e.target.checked)} />
            7-day rolling average
          </label>
          <button className="btn secondary small" onClick={() => onReport(start, end)}>
            <Icon name="printer" size={16} /> Print report
          </button>
        </div>
      </div>

      <div className="period">
        <div className="range">
          {formatDate(start)} to {formatDate(end)}
        </div>
        <DayMarks answered={new Set(entries.map((e) => e.date))} start={start} end={end} />
      </div>

      <Summary entries={entries} start={start} end={end} />

      {flagged.length > 0 && (
        <div className="section">
          <FlaggedPinned entries={flagged} />
        </div>
      )}

      <div className="section charts">
        {SCORED_ITEMS.map((item) => {
          const series = dailySeries(entries, item.id, start, end);
          return (
            <ItemChart key={item.id} item={item} series={series} rolling={showAvg ? rollingAverage(series, 7) : null} markers={markers} />
          );
        })}
      </div>

      <MonthOverlay entries={entries} />
      <Markers recordId={recordId} />

      <section className="section">
        <div className="section-head">
          <h2>
            Narrative log <span className="faint" style={{ fontWeight: 400 }}>{inPeriod.length} check-ins</span>
          </h2>
          <div className="seg" role="group" aria-label="Order">
            <button aria-pressed={!newestFirst} onClick={() => setNewestFirst(false)}>
              Oldest first
            </button>
            <button aria-pressed={newestFirst} onClick={() => setNewestFirst(true)}>
              Newest first
            </button>
          </div>
        </div>
        <NarrativeLog entries={inPeriod} newestFirst={newestFirst} />
      </section>
    </>
  );
}
