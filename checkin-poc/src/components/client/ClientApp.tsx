import { useState } from 'react';
import { useStore } from '../../data';
import { Icon } from '../Icon';
import { Disclosure } from './Disclosure';
import { LinkDevice } from './LinkDevice';
import { PinSetup, PinEntry } from './Pin';
import { CheckIn } from './CheckIn';
import { History } from './History';
import { Reminder } from './Reminder';

type Tab = 'checkin' | 'history' | 'reminder';
const TABS: [Tab, string][] = [
  ['checkin', 'Today'],
  ['history', 'Past days'],
  ['reminder', 'Reminder'],
];

export function ClientApp() {
  const store = useStore();
  const device = store.getDevice();
  const session = store.getActiveSession();
  // Held in memory only, so the PIN is asked each time this view is opened.
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('checkin');
  const inside = Boolean(session && device.pin && unlocked);

  let body;
  if (!device.disclosureAcceptedAt) {
    body = <Disclosure onAccept={() => store.acceptDisclosure()} />;
  } else if (!session) {
    body = <LinkDevice previouslyLinked={device.session !== null} />;
  } else if (!device.pin) {
    body = <PinSetup onDone={() => setUnlocked(true)} />;
  } else if (!unlocked) {
    body = <PinEntry onUnlock={() => setUnlocked(true)} />;
  } else if (tab === 'checkin') {
    body = <CheckIn recordId={session.recordId} onShowHistory={() => setTab('history')} />;
  } else if (tab === 'history') {
    body = <History recordId={session.recordId} />;
  } else {
    body = <Reminder />;
  }

  return (
    <div className="client-stage">
      <div className="phone">
        <div className="phone-top">
          <span className="app-name">Daily check-in</span>
          {inside && (
            <button className="icon-btn" onClick={() => setUnlocked(false)} aria-label="Lock" title="Lock">
              <Icon name="lock" />
            </button>
          )}
        </div>
        <div className="phone-body">{body}</div>
        {device.disclosureAcceptedAt && (
          <div className="phone-foot">In immediate danger, call 911. Call or text 988 any time.</div>
        )}
        {inside && (
          <nav className="tabbar" aria-label="Sections">
            {TABS.map(([id, label]) => (
              <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
