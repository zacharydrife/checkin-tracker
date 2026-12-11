import { COPING_ITEM, SCORED_ITEMS } from '../../config';
import { useStore } from '../../data';
import { formatDate } from '../../lib/dates';

export function History({ recordId }: { recordId: string }) {
  const store = useStore();
  const entries = store.listEntries(recordId).slice().reverse();

  if (entries.length === 0) return <p className="muted">No check-ins yet.</p>;

  return (
    <div>
      {entries.map((e) => (
        <div key={e.id} className="history-item">
          <strong>{formatDate(e.date)}</strong>
          <div className="values">
            {SCORED_ITEMS.map((i) => (
              <span key={i.id}>
                {i.label}: {e.scores[i.id]}
              </span>
            ))}
            <span>
              {COPING_ITEM.label}: {e.copingSkill ? 'Yes' : 'No'}
            </span>
          </div>
          {e.narrative && <p className="narrative">{e.narrative}</p>}
        </div>
      ))}
    </div>
  );
}
