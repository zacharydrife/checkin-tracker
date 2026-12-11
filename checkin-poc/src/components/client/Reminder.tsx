import { useState } from 'react';
import { REMINDER_TEXT } from '../../config';
import { useStore } from '../../data';

export function Reminder() {
  const store = useStore();
  const current = store.getDevice().reminderTime;
  const [time, setTime] = useState(current ?? '20:00');

  return (
    <>
      <h1 className="screen-title">Daily reminder</h1>
      <p className="screen-lede">{current ? `Daily reminder set for ${current}` : 'No reminder set.'}</p>
      <label className="field">
        <span className="field-label">Remind me at</span>
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} style={{ fontSize: 'var(--t-xl)' }} />
      </label>
      <div className="month-card">
        <p className="faint small">The reminder will say</p>
        <p style={{ fontWeight: 700, marginTop: '0.2rem' }}>{REMINDER_TEXT}</p>
      </div>
      <div className="screen-actions">
        <button className="btn block" disabled={!time} onClick={() => store.setReminder(time)}>
          Save reminder
        </button>
        {current && (
          <button className="btn secondary block" onClick={() => store.setReminder(null)}>
            Turn off reminder
          </button>
        )}
        <p className="faint small" style={{ textAlign: 'center' }}>
          Demo: the time is saved, but no notification is sent.
        </p>
      </div>
    </>
  );
}
