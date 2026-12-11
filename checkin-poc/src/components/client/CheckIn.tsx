import { useState, type FormEvent } from 'react';
import { COPING_ITEM, NARRATIVE_ITEM, SCORED_ITEMS, type ScoredItem, type ScoredItemId } from '../../config';
import { useStore } from '../../data';
import { formatDate, monthKeyOf, toDateKey } from '../../lib/dates';
import { useNow } from '../../hooks/useNow';
import { CrisisScreen } from './CrisisScreen';

type Scores = Partial<Record<ScoredItemId, number>>;

function ScaleQuestion({ item, value, onChange }: { item: ScoredItem; value?: number; onChange: (v: number) => void }) {
  const options: number[] = [];
  for (let v = item.min; v <= item.max; v += item.step) options.push(v);

  if (options.length > 10) {
    return (
      <label className="question field">
        <span className="q">{item.prompt}</span>
        <select value={value ?? ''} onChange={(e) => onChange(Number(e.target.value))}>
          <option value="" disabled>
            Choose…
          </option>
          {options.map((v) => (
            <option key={v} value={v}>
              {v} {item.unit === 'h' ? (v === 1 ? 'hour' : 'hours') : ''}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <fieldset className="question">
      <legend>{item.prompt}</legend>
      <div className="scale" role="radiogroup" aria-label={item.prompt}>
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

  const complete = SCORED_ITEMS.every((i) => scores[i.id] !== undefined) && coping !== null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!complete) return setError('Answer each rated item and the coping question to save.');
    try {
      const { flagged } = store.saveTodayEntry(recordId, {
        scores: scores as Record<ScoredItemId, number>,
        copingSkill: coping,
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
    const count = store.countEntriesInMonth(recordId, monthKeyOf(today));
    return (
      <div className="stack">
        <h2>Check-in saved.</h2>
        <p>
          Check-ins this month: <strong>{count}</strong>
        </p>
        <button className="btn ghost block" onClick={() => setSaved(false)}>
          Edit today's check-in
        </button>
        <button className="btn ghost block" onClick={onShowHistory}>
          View history
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <p className="muted small" style={{ marginBottom: 0 }}>
        {formatDate(today)}
      </p>
      {existing && <p className="small">You checked in today. You can edit it until midnight.</p>}
      {SCORED_ITEMS.map((item) => (
        <ScaleQuestion key={item.id} item={item} value={scores[item.id]} onChange={(v) => setScores((s) => ({ ...s, [item.id]: v }))} />
      ))}
      <fieldset className="question">
        <legend>{COPING_ITEM.prompt}</legend>
        <div className="yesno" role="radiogroup" aria-label={COPING_ITEM.prompt}>
          {[true, false].map((v) => (
            <button key={String(v)} type="button" role="radio" aria-checked={coping === v} onClick={() => setCoping(v)}>
              {v ? 'Yes' : 'No'}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="question field" style={{ borderBottom: 0 }}>
        <span className="q">
          {NARRATIVE_ITEM.prompt} <span className="muted small">(optional)</span>
        </span>
        <textarea maxLength={NARRATIVE_ITEM.maxLength} value={narrative} onChange={(e) => setNarrative(e.target.value)} />
        <div className="counter">
          {narrative.length} / {NARRATIVE_ITEM.maxLength}
        </div>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn block" type="submit">
        {existing ? 'Save changes' : 'Save check-in'}
      </button>
    </form>
  );
}
