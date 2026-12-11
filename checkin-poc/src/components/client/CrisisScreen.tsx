import { BANNER_TEXT, CRISIS_MESSAGE } from '../../config';

export function CrisisScreen({ onClose }: { onClose: () => void }) {
  return (
    <div className="crisis" role="alertdialog" aria-modal="true" aria-labelledby="crisis-msg">
      <div className="demo-banner">{BANNER_TEXT}</div>
      <div className="crisis-body">
        <div className="crisis-inner">
          <p id="crisis-msg">{CRISIS_MESSAGE}</p>
          <div className="crisis-actions">
            <a className="btn" href="tel:911">
              Call 911
            </a>
            <a className="btn" href="tel:988">
              Call 988
            </a>
            <a className="btn" href="sms:988">
              Text 988
            </a>
          </div>
          <button className="btn secondary block" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
