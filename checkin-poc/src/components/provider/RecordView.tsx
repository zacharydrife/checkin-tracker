import { useState } from 'react';
import { DOMAINS, SCORED_ITEMS } from '../../config';
import { useStore } from '../../data';
import type { AccessKey } from '../../data/types';
import { formatDate, toDateKey } from '../../lib/dates';
import { formatKeyCode, maskRecordId } from '../../lib/keys';
import { currentKey, PERIODS, periodRange, recordStartDate, type Period } from '../../lib/records';
import { dailySeries, rollingAverage } from '../../lib/stats';
import { DayMarks } from '../DayMarks';
import { Icon } from '../Icon';
import { RecordName } from '../RecordName';
import { ItemChart } from './ItemChart';
import { Markers } from './Markers';
import { MonthOverlay } from './MonthOverlay';
import { FlaggedPinned, NarrativeLog } from './NarrativeLog';
import { Summary } from './Summary';

export type RecordTab = 'summary' | 'trends' | 'journal' | 'markers';

export function RecordView({
  recordId,
  initialTab = 'summary',
  onReport,
}: {
  recordId: string;
  initialTab?: RecordTab;
  onReport: (start: string, end: string) => void;
}) {
  const store = useStore();
  const [tab, setTab] = useState<RecordTab>(initialTab);
  const [period, setPeriod] = useState<Period>('30');
  const [showAvg, setShowAvg] = useState(false);
  const [newestFirst, setNewestFirst] = useState(true);
  const [issued, setIssued] = useState<AccessKey | null>(null);

  const today = toDateKey(new Date());
  const entries = store.listEntries(recordId);
  const markers = store.listMarkers(recordId);
  const keys = store.listKeys();
  const key = currentKey(keys, recordId);
  const recordStart = recordStartDate(keys, entries, recordId);
  const { start, end } = periodRange(period, today, recordStart);
  const inPeriod = entries.filter((e) => e.date >= start && e.date <= end);
  const flagged = entries.filter((e) => e.flagged);

  const reissue = () => {
    if (window.confirm(`Issue a new key for ${maskRecordId(recordId)}? Its current key stops working. Past check-ins stay on the record.`))
      setIssued(store.reissueKey(recordId));
  };

  const TABS: { id: RecordTab; label: string; count?: number }[] = [
    { id: 'summary', label: 'Summary' },
    { id: 'trends', label: 'Month over month' },
    { id: 'journal', label: 'Journal', count: inPeriod.length },
    { id: 'markers', label: 'Event markers', count: markers.length },
  ];

  const rangeControls = (
    <div className="toolbar">
      <div className="seg" role="group" aria-label="Date range">
        {PERIODS.map((p) => (
          <button key={p.id} aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>
            <RecordName id={recordId} />
          </h1>
          <p className="sub">
            {key && <span className={`status ${key.status}`}>Key {key.status}</span>}
            {recordStart ? <span className="faint">In use since {formatDate(recordStart)}</span> : <span className="faint">Not linked yet</span>}
          </p>
        </div>
        <div className="toolbar">
          <button className="btn secondary small" onClick={reissue}>
            <Icon name="key" size={16} /> Reissue key
          </button>
          <button className="btn small" onClick={() => onReport(start, end)}>
            <Icon name="printer" size={16} /> Print report
          </button>
        </div>
      </div>

      {issued && (
        <div className="new-key" role="status">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
            <strong>Replacement key for this record</strong>
            <button className="text-btn small" onClick={() => setIssued(null)}>
              Done
            </button>
          </div>
          <div className="code">{formatKeyCode(issued.code).replace(/-/g, ' ')}</div>
          <p className="quiet small">
            Give the client this key and the provider code <span className="code">{store.getPractice().providerCode}</span>. Past
            check-ins stay on the record.
          </p>
        </div>
      )}

      {flagged.length > 0 && tab !== 'journal' && (
        <div className="flag-banner" role="note">
          <Icon name="flag" />
          <span>
            {flagged.length} flagged {flagged.length === 1 ? 'entry' : 'entries'}
            <span className="why">&ensp;The narrative contains a phrase from the configured list.</span>
          </span>
          <button className="text-btn small" onClick={() => setTab('journal')}>
            Read in journal <Icon name="chevron" size={14} />
          </button>
        </div>
      )}

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
            {t.count !== undefined && <span className="count">{t.count}</span>}
          </button>
        ))}
      </div>

      {tab === 'summary' && (
        <>
          <div className="page-head">
            <p className="sub" style={{ margin: 0 }}>
              {formatDate(start)} to {formatDate(end)}
            </p>
            <div className="toolbar">
              {rangeControls}
              <label className="check">
                <input type="checkbox" checked={showAvg} onChange={(e) => setShowAvg(e.target.checked)} />
                7-day rolling average
              </label>
            </div>
          </div>
          <section className="panel">
            <div className="panel-head">
              <h2>Days with a check-in</h2>
              <DayMarks answered={new Set(entries.map((e) => e.date))} start={start} end={end} />
            </div>
            <Summary entries={entries} start={start} end={end} />
          </section>
          {DOMAINS.map((d) => {
            const items = SCORED_ITEMS.filter((i) => i.domain === d.id);
            return (
              <section key={d.id} className="stack">
                <div className="domain-head">
                  <h2>{d.label}</h2>
                  <span className="faint">{d.id === 'sleep' ? 'Sleep problems 0 to 4; hours as entered' : 'Daily ratings, 0 to 4'}</span>
                </div>
                <div className={`charts${items.length % 3 === 0 ? ' three' : ''}`}>
                  {items.map((item) => {
                    const series = dailySeries(entries, item.id, start, end);
                    return (
                      <ItemChart
                        key={item.id}
                        item={item}
                        series={series}
                        rolling={showAvg ? rollingAverage(series, 7) : null}
                        markers={markers}
                        height={170}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </>
      )}

      {tab === 'trends' && <MonthOverlay entries={entries} />}

      {tab === 'journal' && (
        <>
          <FlaggedPinned entries={flagged} />
          <section className="panel">
            <div className="panel-head">
              <h2>
                Every entry, word for word{' '}
                <span className="faint" style={{ fontWeight: 400 }}>
                  {formatDate(start)} to {formatDate(end)}
                </span>
              </h2>
              <div className="toolbar">
                {rangeControls}
                <div className="seg" role="group" aria-label="Order">
                  <button aria-pressed={newestFirst} onClick={() => setNewestFirst(true)}>
                    Newest first
                  </button>
                  <button aria-pressed={!newestFirst} onClick={() => setNewestFirst(false)}>
                    Oldest first
                  </button>
                </div>
              </div>
            </div>
            <NarrativeLog entries={inPeriod} newestFirst={newestFirst} />
          </section>
        </>
      )}

      {tab === 'markers' && <Markers recordId={recordId} />}
    </>
  );
}
