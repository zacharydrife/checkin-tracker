import { useState } from 'react';
import { COPING_ITEM, NARRATIVE_ITEM, SCORED_ITEMS, type ScoredItem, type ScoredItemId } from '../../config';
import { useStore } from '../../data';
import { formatMonth, monthKeyOf, toDateKey } from '../../lib/dates';
import { useNow } from '../../hooks/useNow';
import { Icon } from '../Icon';
import { CrisisScreen } from './CrisisScreen';

type Scores = Partial<Record<ScoredItemId, number>>;
type Step = { kind: 'item'; item: ScoredItem } | { kind: 'coping' } | { kind: 'narrative' };

const STEPS: Step[] = [...SCORED_ITEMS.map((item) => ({ kind: 'item' as const, item })), { kind: 'coping' }, { kind: 'narrative' }];

const range = (item: ScoredItem) => {
  const out: number[] = [];
  for (let v = item.min; v <= item.max; v += item.step) out.push(v);
  return out;
};

export function CheckInFlow({ recordId, onExit, onHistory }: { recordId: string; onExit: () => void; onHistory: () => void }) {
  const store = useStore();
  const today = toDateKey(useNow());
  const existing = store.getEntryForDate(recordId, today);

  const [formDate, setFormDate] = useState(today);
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Scores>(existing?.scores ?? {});
  const [coping, setCoping] = useState<boolean | null>(existing?.copingSkill ?? null);
  const [narrative, setNarrative] = useState(existing?.narrative ?? '');
  const [saved, setSaved] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If the day changed while the flow was open, start over for the new day.
  if (formDate !== today) {
    setFormDate(today);
    setStep(0);
    setScores({});
    setCoping(null);
    setNarrative('');
    setSaved(false);
  }

  const current = STEPS[step];
  const answered =
    current.kind === 'item' ? scores[current.item.id] !== undefined : current.kind === 'coping' ? coping !== null : true;
  const last = step === STEPS.length - 1;

  const save = () => {
    try {
      const { flagged } = store.saveTodayEntry(recordId, {
        scores: scores as Record<ScoredItemId, number>,
        copingSkill: coping!,
        narrative,
      });
      setSaved(true);
      setShowCrisis(flagged);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The check-in could not be saved.');
    }
  };

  if (showCrisis) return <CrisisScreen onClose={() => setShowCrisis(false)} />;

  if (saved) {
    const month = monthKeyOf(today);
    const count = store.countEntriesInMonth(recordId, month);
    return (
      <main className="app-main" style={{ justifyContent: 'center' }}>
        <div className="saved-mark">
          <Icon name="check" size={28} />
        </div>
        <h1 className="screen-title">Check-in saved.</h1>
        <p className="screen-lede">
          {count} check-in{count === 1 ? '' : 's'} in {formatMonth(month).split(' ')[0]}.
        </p>
        <div className="push-down">
          <button className="btn block" onClick={onExit}>
            Done
          </button>
          <button className="btn secondary block" onClick={onHistory}>
            See history
          </button>
        </div>
      </main>
    );
  }

  return (
    <>
      <header className="app-bar">
        <div className="left">
          <button className="icon-btn" onClick={onExit} aria-label="Close without saving" title="Close">
            <Icon name="close" />
          </button>
          <h1>{existing ? "Change today's check-in" : "Today's check-in"}</h1>
        </div>
      </header>
      <main className="app-main">
        <div className="stack-sm">
          <div className="progress" aria-hidden>
            <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <p className="step-count">
            Question {step + 1} of {STEPS.length}
          </p>
        </div>

        {current.kind === 'item' && (
          <div>
            <h2 className="step-q" id="q">
              {current.item.prompt}
            </h2>
            {current.item.step === 1 ? (
              <>
                <div className="scale-grid" role="radiogroup" aria-labelledby="q">
                  {range(current.item).map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={scores[current.item.id] === v}
                      onClick={() => setScores((s) => ({ ...s, [current.item.id]: v }))}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div className="anchors">
                  <span>{current.item.lowAnchor}</span>
                  <span>{current.item.highAnchor}</span>
                </div>
              </>
            ) : (
              <>
                <p className="screen-lede" style={{ marginBottom: '0.75rem' }}>
                  Hours
                </p>
                {/* Every value is shown and none is preselected, so no number is suggested. */}
                <div className="hour-grid" role="radiogroup" aria-labelledby="q">
                  {range(current.item).map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-label={`${v} hours`}
                      aria-checked={scores[current.item.id] === v}
                      onClick={() => setScores((s) => ({ ...s, [current.item.id]: v }))}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {current.kind === 'coping' && (
          <div>
            <h2 className="step-q" id="q">
              {COPING_ITEM.prompt}
            </h2>
            <div className="yn" role="radiogroup" aria-labelledby="q">
              {[true, false].map((v) => (
                <button key={String(v)} type="button" role="radio" aria-checked={coping === v} onClick={() => setCoping(v)}>
                  {v ? 'Yes' : 'No'}
                </button>
              ))}
            </div>
          </div>
        )}

        {current.kind === 'narrative' && (
          <label style={{ display: 'block' }}>
            <h2 className="step-q">{NARRATIVE_ITEM.prompt}</h2>
            <p className="screen-lede" style={{ marginBottom: '0.75rem' }}>
              Optional. Write as much or as little as you like.
            </p>
            <textarea maxLength={NARRATIVE_ITEM.maxLength} value={narrative} onChange={(e) => setNarrative(e.target.value)} />
            <div className="counter">
              {narrative.length} of {NARRATIVE_ITEM.maxLength} characters
            </div>
          </label>
        )}

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        <div className="step-nav">
          <button className="btn secondary" onClick={() => (step === 0 ? onExit() : setStep(step - 1))}>
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          {last ? (
            <button className="btn" onClick={save}>
              {existing ? 'Save changes' : 'Save check-in'}
            </button>
          ) : (
            <button className="btn" disabled={!answered} onClick={() => setStep(step + 1)}>
              Next
            </button>
          )}
        </div>
      </main>
    </>
  );
}
