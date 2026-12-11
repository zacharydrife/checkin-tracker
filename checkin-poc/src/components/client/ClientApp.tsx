import { useState } from 'react';
import { useStore } from '../../data';
import { Disclosure } from './Disclosure';
import { LinkDevice } from './LinkDevice';
import { PinSetup, PinEntry } from './Pin';
import { CheckIn } from './CheckIn';
import { History } from './History';
import { Reminder } from './Reminder';

type Tab = 'checkin' | 'history' | 'reminder';

export function ClientApp() {
  const store = useStore();
  const device = store.getDevice();
  const session = store.getActiveSession();
  // Held in memory only, so the PIN is asked each time this view is opened.
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('checkin');

  let screen;
  if (!device.disclosureAcceptedAt) {
    screen = <Disclosure onAccept={() => store.acceptDisclosure()} />;
  } else if (!session) {
    screen = <LinkDevice previouslyLinked={device.session !== null} />;
  } else if (!device.pin) {
    screen = <PinSetup onDone={() => setUnlocked(true)} />;
  } else if (!unlocked) {
    screen = <PinEntry onUnlock={() => setUnlocked(true)} />;
  } else {
    screen = (
      <>
        <div className="row spread" style={{ marginBottom: '0.5rem' }}>
          <strong>Daily check-in</strong>
          <button className="btn ghost small" onClick={() => setUnlocked(false)}>
            Lock
          </button>
        </div>
        <nav className="phone-tabs">
          {(
            [
              ['checkin', 'Check-in'],
              ['history', 'History'],
              ['reminder', 'Reminder'],
            ] as const
          ).map(([id, label]) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>
        {tab === 'checkin' && <CheckIn recordId={session.recordId} onShowHistory={() => setTab('history')} />}
        {tab === 'history' && <History recordId={session.recordId} />}
        {tab === 'reminder' && <Reminder />}
      </>
    );
  }

  return (
    <div className="phone">
      <div className="screen">{screen}</div>
      {device.disclosureAcceptedAt && (
        <div className="phone-footer">In immediate danger, call 911. Call or text 988 any time.</div>
      )}
    </div>
  );
}
