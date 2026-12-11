import { COPING_ITEM, SCORED_ITEMS } from '../../config';
import type { Entry } from '../../data/types';
import { formatDate, formatTimestamp } from '../../lib/dates';

export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <article className={`log-entry${entry.flagged ? ' flagged' : ''}`}>
      <div className="row spread">
        <strong>{formatDate(entry.date)}</strong>
        {entry.flagged && <span className="flag">⚑ Flagged phrase</span>}
      </div>
      <div className="muted small">
        Submitted {formatTimestamp(entry.createdAt)}
        {entry.updatedAt !== entry.createdAt && ` · Edited ${formatTimestamp(entry.updatedAt)}`} · Scale v{entry.scaleVersion}
      </div>
      <div className="values" style={{ marginTop: '0.3rem' }}>
        {SCORED_ITEMS.map((i) => (
          <span key={i.id}>
            {i.label}: {entry.scores[i.id]}
          </span>
        ))}
        <span>
          {COPING_ITEM.label}: {entry.copingSkill ? 'Yes' : 'No'}
        </span>
      </div>
      {entry.narrative ? <p className="narrative">{entry.narrative}</p> : <p className="narrative empty">No narrative entered.</p>}
    </article>
  );
}

export function FlaggedPinned({ entries, wholeRecord = true }: { entries: Entry[]; wholeRecord?: boolean }) {
  if (entries.length === 0) return null;
  return (
    <section className="pinned">
      <h2>Flagged entries ({entries.length})</h2>
      <p className="muted small">
        Entries whose narrative contains a phrase from the configured list. Matching is by phrase only.{' '}
        {wholeRecord ? 'Shown for the whole record, regardless of the selected period.' : 'Shown for this period.'}
      </p>
      {entries.map((e) => (
        <EntryCard key={e.id} entry={e} />
      ))}
    </section>
  );
}

export function NarrativeLog({ entries, newestFirst }: { entries: Entry[]; newestFirst: boolean }) {
  const list = newestFirst ? entries.slice().reverse() : entries;
  if (list.length === 0) return <p className="muted">No entries in this period.</p>;
  return (
    <div>
      {list.map((e) => (
        <EntryCard key={e.id} entry={e} />
      ))}
    </div>
  );
}
