import { useState, type FormEvent } from 'react';
import { useStore } from '../../data';
import { formatDate, toDateKey } from '../../lib/dates';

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
    <section className="card stack">
      <h2 style={{ margin: 0 }}>Event markers</h2>
      <form className="row" onSubmit={add}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: 'auto' }} aria-label="Marker date" />
        <input
          type="text"
          value={label}
          maxLength={40}
          onChange={(e) => setLabel(e.target.value)}
          style={{ width: 220 }}
          aria-label="Marker label"
        />
        <button className="btn small" disabled={!date || !label.trim()}>
          Add marker
        </button>
      </form>
      {markers.length === 0 ? (
        <p className="muted small">No markers yet.</p>
      ) : (
        <div className="chips">
          {markers
            .slice()
            .reverse()
            .map((m) => (
              <span key={m.id} className="chip small" style={{ cursor: 'default' }}>
                {formatDate(m.date)} · {m.label}
                <button className="linklike" aria-label={`Remove marker ${m.label} on ${m.date}`} onClick={() => store.removeMarker(m.id)}>
                  ×
                </button>
              </span>
            ))}
        </div>
      )}
    </section>
  );
}
