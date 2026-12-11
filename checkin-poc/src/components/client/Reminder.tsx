import { useState } from 'react';
import { REMINDER_TEXT } from '../../config';
import { useStore } from '../../data';

export function Reminder() {
  const store = useStore();
  const current = store.getDevice().reminderTime;
  const [time, setTime] = useState(current ?? '20:00');

  return (
    <div className="stack">
      <h2>Daily reminder</h2>
      <label className="field">
        <span>Reminder time</span>
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </label>
      <div className="row">
        <button className="btn" disabled={!time} onClick={() => store.setReminder(time)}>
          Save reminder
        </button>
        {current && (
          <button className="btn ghost" onClick={() => store.setReminder(null)}>
            Turn off
          </button>
        )}
      </div>
      {current ? <p className="ok">Daily reminder set for {current}</p> : <p className="muted">No reminder set.</p>}
      <div className="card small">
        <div className="muted">Reminder text</div>
        <div>{REMINDER_TEXT}</div>
      </div>
      <p className="muted small">Demo: the time is stored, but no notification is sent.</p>
    </div>
  );
}
