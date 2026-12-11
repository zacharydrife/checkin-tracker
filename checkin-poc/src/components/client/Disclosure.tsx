import { DISCLOSURE_POINTS } from '../../config';

export function Disclosure({ onAccept }: { onAccept: () => void }) {
  return (
    <div className="stack">
      <h1>Before you start</h1>
      <ul className="disclosure">
        {DISCLOSURE_POINTS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <button className="btn block" onClick={onAccept}>
        I understand
      </button>
    </div>
  );
}
