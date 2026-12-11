import { useState, type FormEvent } from 'react';
import { COPING_ITEM, NARRATIVE_ITEM, SCORED_ITEMS, type ScoredItem, type ScoredItemId } from '../../config';
import { useStore } from '../../data';
import { formatMonth, monthBounds, monthKeyOf, parseDateKey, toDateKey } from '../../lib/dates';
import { useNow } from '../../hooks/useNow';
import { recordStartDate } from '../../lib/records';
import { DayMarks } from '../DayMarks';
import { Icon } from '../Icon';
import { CrisisScreen } from './CrisisScreen';

type Scores = Partial<Record<ScoredItemId, number>>;

const fmtHours = (v: number) => `${v} ${v === 1 ? 'hour' : 'hours'}`;

function ScaleQuestion({ item, value, onChange }: { item: ScoredItem; value?: number; onChange: (v: number) => void }) {
  const options: number[] = [];
  for (let v = item.min; v <= item.max; v += item.step) options.push(v);

  // Long ranges (hours slept) use a list with no preset value, so no number is suggested.
  if (options.length > 10) {
    return (
      <label className="q" style={{ display: 'block' }}>
        <div className="q-head">
          <span className="q-prompt">{item.prompt}</span>
        </div>
        <select value={value ?? ''} onChange={(e) => onChange(Number(e.target.value))}>
          <option value="" disabled>
            Choose hours
          </option>
          {options.map((v) => (
            <option key={v} value={v}>
              {item.unit === 'h' ? fmtHours(v) : v}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <fieldset className="q">
      <legend>
        <div className="q-head">
          <span className="q-prompt">{item.prompt}</span>
          <span className={`q-value${value === undefined ? ' empty' : ''}`} aria-hidden>
            {value ?? 'Not set'}
          </span>
        </div>
      </legend>
      <div className="stops" role="radiogroup" aria-label={item.prompt}>
        {options.map((v) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>
            {v}
          </button>
        ))}
      </div>
      {(item.lowAnchor || item.highAnchor) && (
        <div className="anchors">
          <span>{item.lowAnchor}</span>
          <span>{item.highAnchor}</span>
        </div>
      )}
    </fieldset>
  );
}

export function CheckIn({ recordId, onShowHistory }: { recordId: string; onShowHistory: () => void }) {
  const store = useStore();
  const now = useNow();
  const today = toDateKey(now);
  const existing = store.getEntryForDate(recordId, today);

  const [formDate, setFormDate] = useState(today);
  const [scores, setScores] = useState<Scores>(existing?.scores ?? {});
  const [coping, setCoping] = useState<boolean | null>(existing?.copingSkill ?? null);
  const [narrative, setNarrative] = useState(existing?.narrative ?? '');
  const [saved, setSaved] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If the day changed while the form was open, start a fresh form for the new day.
  if (formDate !== today) {
    setFormDate(today);
    setScores({});
    setCoping(null);
    setNarrative('');
    setSaved(false);
  }

  const missing = SCORED_ITEMS.filter((i) => scores[i.id] === undefined).length + (coping === null ? 1 : 0);
  const day = parseDateKey(today);
  const weekday = day.toLocaleDateString(undefined, { weekday: 'long' });
  const date = day.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (missing > 0) return setError(`Answer the ${missing === 1 ? 'remaining question' : `${missing} remaining questions`} to save.`);
    try {
      const { flagged } = store.saveTodayEntry(recordId, {
        scores: scores as Record<ScoredItemId, number>,
        copingSkill: coping!,
        narrative,
      });
      setError(null);
      setSaved(true);
      setShowCrisis(flagged);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.');
    }
  };

  if (showCrisis) return <CrisisScreen onClose={() => setShowCrisis(false)} />;

  if (saved) {
    const month = monthKeyOf(today);
    const { start, end } = monthBounds(month);
    const entries = store.listEntries(recordId);
    const days = new Set(entries.map((e) => e.date));
    const firstDay = recordStartDate(store.listKeys(), entries, recordId);
    const count = store.countEntriesInMonth(recordId, month);
    return (
      <div className="saved just-saved">
        <div className="saved-mark">
          <Icon name="check" size={26} />
        </div>
        <h1 className="screen-title">Saved for {weekday}, {date}.</h1>
        <p className="screen-lede">You can change today's check-in until midnight.</p>
        <div className="month-card">
          <p className="count">
            <strong>{count}</strong> check-in{count === 1 ? '' : 's'} in {formatMonth(month).split(' ')[0]}
          </p>
          <DayMarks answered={days} start={start} end={end} today={today} notBefore={firstDay} layout="month" />
        </div>
        <div className="screen-actions">
          <button className="btn secondary block" onClick={() => setSaved(false)}>
            Change today's check-in
          </button>
          <button className="btn secondary block" onClick={onShowHistory}>
            See past days
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <div className="today-head">
        <div className="weekday">{weekday}</div>
        <div className="date">{date}</div>
        {existing && <p className="today-note">You checked in today. Changes are allowed until midnight.</p>}
      </div>
      {SCORED_ITEMS.map((item) => (
        <ScaleQuestion key={item.id} item={item} value={scores[item.id]} onChange={(v) => setScores((s) => ({ ...s, [item.id]: v }))} />
      ))}
      <fieldset className="q">
        <legend>
          <div className="q-head">
            <span className="q-prompt">{COPING_ITEM.prompt}</span>
          </div>
        </legend>
        <div className="choice" role="radiogroup" aria-label={COPING_ITEM.prompt}>
          {[true, false].map((v) => (
            <button key={String(v)} type="button" role="radio" aria-checked={coping === v} onClick={() => setCoping(v)}>
              {v ? 'Yes' : 'No'}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="q last" style={{ display: 'block' }}>
        <div className="q-head">
          <span className="q-prompt">{NARRATIVE_ITEM.prompt}</span>
          <span className="faint small">Optional</span>
        </div>
        <textarea maxLength={NARRATIVE_ITEM.maxLength} value={narrative} onChange={(e) => setNarrative(e.target.value)} />
        <div className="counter">
          {narrative.length} of {NARRATIVE_ITEM.maxLength} characters
        </div>
      </label>
      <div className="sticky-save">
        {error && (
          <p className="alert" role="alert" style={{ marginBottom: '0.6rem' }}>
            {error}
          </p>
        )}
        <button className="btn block" type="submit">
          {existing ? 'Save changes' : 'Save check-in'}
        </button>
      </div>
    </form>
  );
}
