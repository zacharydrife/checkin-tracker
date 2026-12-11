import { COPING_ITEM, SCORED_ITEMS } from '../../config';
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
          <span>
            {COPING_ITEM.label} <b>{entry.copingSkill ? 'yes' : 'no'}</b>
          </span>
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
    <section className="flagged-box">
      <h2>
        <Icon name="flag" /> {entries.length} flagged {entries.length === 1 ? 'entry' : 'entries'}
      </h2>
      <p className="why">
        The narrative contains a phrase from the configured list. Matching is by phrase only.{' '}
        {wholeRecord ? 'Shown for the whole record, whatever range is selected.' : 'Shown for this period.'}
      </p>
      {entries.map((e) => (
        <div key={e.id} className="entry-wrap" style={{ marginTop: '0.5rem' }}>
          <div className="sheet">
            <EntryCard entry={e} highlight={false} />
          </div>
        </div>
      ))}
    </section>
  );
}

export function NarrativeLog({ entries, newestFirst }: { entries: Entry[]; newestFirst: boolean }) {
  const list = newestFirst ? entries.slice().reverse() : entries;
  if (list.length === 0) return <p className="quiet sheet sheet-pad">No check-ins in this range.</p>;
  return (
    <div className="sheet log">
      {list.map((e) => (
        <EntryCard key={e.id} entry={e} />
      ))}
    </div>
  );
}
