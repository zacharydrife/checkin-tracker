import { useState } from 'react';
import { DISCLOSURE_POINTS, REMINDER_TEXT } from '../../config';
import { useStore } from '../../data';
import { Icon } from '../Icon';

export function Settings({ onLock }: { onLock: () => void }) {
  const store = useStore();
  const current = store.getDevice().reminderTime;
  const [time, setTime] = useState(current ?? '20:00');

  return (
    <>
      <section className="card stack-sm">
        <div className="card-title" style={{ marginBottom: 0 }}>
          Daily reminder
        </div>
        <p style={{ fontWeight: 600 }}>{current ? `Daily reminder set for ${current}` : 'No reminder set'}</p>
        <label className="field">
          <span className="field-hint">Time</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <p className="small quiet">The reminder says: “{REMINDER_TEXT}”</p>
        <div style={{ display: 'grid', gridTemplateColumns: current ? '1fr 1fr' : '1fr', gap: '0.5rem' }}>
          <button className="btn" disabled={!time} onClick={() => store.setReminder(time)}>
            Save reminder
          </button>
          {current && (
            <button className="btn secondary" onClick={() => store.setReminder(null)}>
              Turn off
            </button>
          )}
        </div>
        <p className="faint small">Demo: the time is saved, but no notification is sent.</p>
      </section>

      <section className="card">
        <div className="card-title">About this app</div>
        <ul className="small quiet" style={{ margin: 0, paddingLeft: '1.1rem', display: 'grid', gap: '0.4rem' }}>
          {DISCLOSURE_POINTS.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <button className="btn secondary block" onClick={onLock}>
        <Icon name="lock" size={16} /> Lock now
      </button>
    </>
  );
}
