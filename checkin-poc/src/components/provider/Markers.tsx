import { useState, type FormEvent } from 'react';
import { useStore } from '../../data';
import { formatDate, toDateKey } from '../../lib/dates';
import { Icon } from '../Icon';

export function Markers({ recordId }: { recordId: string }) {
  const store = useStore();
  const markers = store.listMarkers(recordId);
  const [date, setDate] = useState(toDateKey(new Date()));
  const [label, setLabel] = useState('Session');

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!date || !label.trim()) return;
    store.addMarker(recordId, date, label);
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Event markers</h2>
        <span className="hint">Dates you mark here appear as vertical lines on every chart.</span>
      </div>
      <div className="panel-body">
        <form className="marker-form" onSubmit={add}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Marker date" />
          <input type="text" value={label} maxLength={40} onChange={(e) => setLabel(e.target.value)} aria-label="Marker label" />
          <button className="btn small" disabled={!date || !label.trim()}>
            <Icon name="plus" size={16} /> Add marker
          </button>
        </form>
        {markers.length === 0 ? (
          <p className="faint small" style={{ marginTop: '0.85rem' }}>
            No markers yet. Add one for a session, a medication change, or anything else worth lining up with the charts.
          </p>
        ) : (
          <div className="chips" style={{ marginTop: '0.85rem' }}>
            {markers
              .slice()
              .reverse()
              .map((m) => (
                <span key={m.id} className="chip">
                  {formatDate(m.date)}: {m.label}
                  <button className="text-btn" aria-label={`Remove marker ${m.label} on ${m.date}`} onClick={() => store.removeMarker(m.id)}>
                    <Icon name="close" size={14} />
                  </button>
                </span>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
