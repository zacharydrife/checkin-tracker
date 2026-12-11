import { DISCLOSURE_POINTS } from '../../config';
import { Icon, type IconName } from '../Icon';

// One icon per disclosure point, in config order.
const ICONS: IconName[] = ['clipboard', 'clock', 'phone'];

export function Disclosure({ onAccept }: { onAccept: () => void }) {
  return (
    <>
      <h1 className="screen-title">Before your first check-in</h1>
      <ul className="disclosure-list">
        {DISCLOSURE_POINTS.map((p, i) => (
          <li key={p}>
            <span className="ic">
              <Icon name={ICONS[i] ?? 'clipboard'} />
            </span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <div className="screen-actions">
        <button className="btn block" onClick={onAccept}>
          I understand
        </button>
      </div>
    </>
  );
}
