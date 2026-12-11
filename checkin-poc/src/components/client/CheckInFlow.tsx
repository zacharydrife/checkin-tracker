import { useState } from 'react';
import {
  BINARY_ITEMS,
  DOMAINS,
  NARRATIVE_ITEM,
  SCORED_ITEMS,
  SEVERITY_ANCHORS,
  type BinaryItemId,
  type DomainId,
  type ScoredItem,
  type ScoredItemId,
} from '../../config';
import { useStore } from '../../data';
import { formatMonth, monthKeyOf, toDateKey } from '../../lib/dates';
import { useNow } from '../../hooks/useNow';
import { Icon } from '../Icon';
import { CrisisScreen } from './CrisisScreen';

type Scores = Partial<Record<ScoredItemId, number>>;
type Answers = Partial<Record<BinaryItemId, boolean>>;
type Step = { kind: 'domain'; id: DomainId; title: string; intro: string; items: ScoredItem[] } | { kind: 'yesno' } | { kind: 'narrative' };

/** One screen per symptom domain, then the yes/no questions, then the optional note. */
export const STEPS: Step[] = [
  ...DOMAINS.map((d) => ({ kind: 'domain' as const, id: d.id, title: d.label, intro: d.intro, items: SCORED_ITEMS.filter((i) => i.domain === d.id) })),
  { kind: 'yesno' },
  { kind: 'narrative' },
];

const range = (item: ScoredItem) => {
  const out: number[] = [];
  for (let v = item.min; v <= item.max; v += item.step) out.push(v);
  return out;
};

function SeverityRow({ item, value, onChange }: { item: ScoredItem; value?: number; onChange: (v: number) => void }) {
  const id = `q-${item.id}`;
  return (
    <div className="sev-row">
      <p className="sev-prompt" id={id}>
        {item.prompt}
      </p>
      <div className="sev-scale" role="radiogroup" aria-labelledby={id}>
        {range(item).map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            aria-label={`${v}, ${SEVERITY_ANCHORS[v]}`}
            onClick={() => onChange(v)}
          >
            <span className="n">{v}</span>
            <span className="w">{SEVERITY_ANCHORS[v]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function HoursRow({ item, value, onChange }: { item: ScoredItem; value?: number; onChange: (v: number) => void }) {
  const id = `q-${item.id}`;
  return (
    <div className="sev-row">
      <p className="sev-prompt" id={id}>
        {item.prompt}
      </p>
      {/* Every value is shown and none is preselected, so no number is suggested. */}
      <div className="hour-grid" role="radiogroup" aria-labelledby={id}>
        {range(item).map((v) => (
          <button key={v} type="button" role="radio" aria-label={`${v} hours`} aria-checked={value === v} onClick={() => onChange(v)}>
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CheckInFlow({ recordId, onExit, onHistory }: { recordId: string; onExit: () => void; onHistory: () => void }) {
  const store = useStore();
  const today = toDateKey(useNow());
  const existing = store.getEntryForDate(recordId, today);

  const [formDate, setFormDate] = useState(today);
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Scores>(existing?.scores ?? {});
  const [answers, setAnswers] = useState<Answers>(existing?.answers ?? {});
  const [narrative, setNarrative] = useState(existing?.narrative ?? '');
  const [saved, setSaved] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If the day changed while the flow was open, start over for the new day.
  if (formDate !== today) {
    setFormDate(today);
    setStep(0);
    setScores({});
    setAnswers({});
    setNarrative('');
    setSaved(false);
  }

  const current = STEPS[step];
  const complete =
    current.kind === 'domain'
      ? current.items.every((i) => scores[i.id] !== undefined)
      : current.kind === 'yesno'
        ? BINARY_ITEMS.every((b) => answers[b.id] !== undefined)
        : true;
  const last = step === STEPS.length - 1;
  const setScore = (id: ScoredItemId, v: number) => setScores((s) => ({ ...s, [id]: v }));

  const save = () => {
    try {
      const { flagged } = store.saveTodayEntry(recordId, {
        scores: scores as Record<ScoredItemId, number>,
        answers: answers as Record<BinaryItemId, boolean>,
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
            Step {step + 1} of {STEPS.length}
          </p>
        </div>

        {current.kind === 'domain' && (
          <div className="stack-sm">
            <h2 className="step-q">{current.title}</h2>
            <p className="screen-lede">{current.intro}</p>
            {current.items.map((item) =>
              item.severity ? (
                <SeverityRow key={item.id} item={item} value={scores[item.id]} onChange={(v) => setScore(item.id, v)} />
              ) : (
                <HoursRow key={item.id} item={item} value={scores[item.id]} onChange={(v) => setScore(item.id, v)} />
              ),
            )}
          </div>
        )}

        {current.kind === 'yesno' && (
          <div className="stack-sm">
            <h2 className="step-q">Today</h2>
            {BINARY_ITEMS.map((b) => (
              <div key={b.id} className="sev-row">
                <p className="sev-prompt" id={`q-${b.id}`}>
                  {b.prompt}
                </p>
                <div className="yn" role="radiogroup" aria-labelledby={`q-${b.id}`}>
                  {[true, false].map((v) => (
                    <button
                      key={String(v)}
                      type="button"
                      role="radio"
                      aria-checked={answers[b.id] === v}
                      onClick={() => setAnswers((a) => ({ ...a, [b.id]: v }))}
                    >
                      {v ? 'Yes' : 'No'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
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
            <button className="btn" disabled={!complete} onClick={() => setStep(step + 1)}>
              Next
            </button>
          )}
        </div>
      </main>
    </>
  );
}
