import { BINARY_ITEMS, SCORED_ITEMS } from '../../config';
import type { Entry } from '../../data/types';
import { formatDate, formatTimestamp } from '../../lib/dates';
import { Icon } from '../Icon';

const time = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export function EntryCard({ entry, highlight = true }: { entry: Entry; highlight?: boolean }) {
  return (
    <article className={`entry${entry.flagged && highlight ? ' is-flagged' : ''}`}>
      <div className="entry-date">
        <div className="d">{formatDate(entry.date)}</div>
        <div className="t">Saved {time(entry.createdAt)}</div>
        {entry.updatedAt !== entry.createdAt && <div className="t">Changed {formatTimestamp(entry.updatedAt)}</div>}
        <div className="t">Scale version {entry.scaleVersion}</div>
      </div>
      <div>
        <div className="readings">
          {SCORED_ITEMS.map((i) => (
            <span key={i.id}>
              {i.label} <b>{entry.scores[i.id]}</b>
            </span>
          ))}
          {BINARY_ITEMS.map((b) => (
            <span key={b.id}>
              {b.label} <b>{entry.answers[b.id] ? 'yes' : 'no'}</b>
            </span>
          ))}
          {entry.flagged && (
            <span className="flag-tag">
              <Icon name="flag" size={15} /> Flagged phrase
            </span>
          )}
        </div>
        {entry.narrative ? <p className="narrative">{entry.narrative}</p> : <p className="narrative none">No narrative written.</p>}
      </div>
    </article>
  );
}

export function FlaggedPinned({ entries, wholeRecord = true }: { entries: Entry[]; wholeRecord?: boolean }) {
  if (entries.length === 0) return null;
  return (
    <section className="panel" style={{ borderColor: 'var(--alert)' }}>
      <div className="panel-head" style={{ background: 'var(--alert-wash)', borderRadius: 'var(--r-lg) var(--r-lg) 0 0' }}>
        <h2 className="flag-tag" style={{ fontSize: 'var(--t-md)' }}>
          <Icon name="flag" /> Pinned: {entries.length} flagged {entries.length === 1 ? 'entry' : 'entries'}
        </h2>
        <span className="hint">
          Phrase matching only.{' '}
          {wholeRecord ? 'Shown for the whole record, whatever range is selected.' : 'Shown for this period.'}
        </span>
      </div>
      <div className="log">
        {entries.map((e) => (
          <EntryCard key={e.id} entry={e} highlight={false} />
        ))}
      </div>
    </section>
  );
}

export function NarrativeLog({ entries, newestFirst }: { entries: Entry[]; newestFirst: boolean }) {
  const list = newestFirst ? entries.slice().reverse() : entries;
  if (list.length === 0) return <p className="empty">No check-ins in this range.</p>;
  return (
    <div className="log">
      {list.map((e) => (
        <EntryCard key={e.id} entry={e} />
      ))}
    </div>
  );
}
