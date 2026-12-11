import { useStore } from '../../data';
import { findCrisisPhrases } from '../../lib/crisis';
import { toDateKey } from '../../lib/dates';
import { RecordName } from '../RecordName';
import { EntryCard } from './NarrativeLog';
import { recordRows } from './recordRows';

export function FlaggedPage({ onOpen }: { onOpen: (recordId: string, tab?: 'journal') => void }) {
  const store = useStore();
  const rows = recordRows(store, toDateKey(new Date()));
  const flagged = rows.flatMap((r) => r.entries.filter((e) => e.flagged)).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Flagged entries</h1>
          <p className="sub">
            Entries whose narrative contains a phrase from the configured list. Plain phrase matching; nothing is scored.
          </p>
        </div>
      </div>
      <section className="panel">
        {flagged.length === 0 ? (
          <p className="empty">No entries contain a listed phrase.</p>
        ) : (
          <div className="log">
            {flagged.map((e) => (
              <div key={e.id}>
                <div className="entry-record" style={{ padding: '0.9rem 1.15rem 0' }}>
                  <button className="text-btn" onClick={() => onOpen(e.recordId, 'journal')}>
                    <RecordName id={e.recordId} />
                  </button>
                  <span className="faint">&ensp;Matched: {findCrisisPhrases(e.narrative).join(', ') || 'phrase removed in a later edit'}</span>
                </div>
                <EntryCard entry={e} />
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
