import { useState } from 'react';
import { useStore } from '../../data';
import { Icon, type IconName } from '../Icon';
import { Disclosure } from './Disclosure';
import { LinkDevice } from './LinkDevice';
import { PinSetup, PinEntry } from './Pin';
import { Home } from './Home';
import { CheckInFlow } from './CheckInFlow';
import { History } from './History';
import { Settings } from './Settings';

type Tab = 'home' | 'history' | 'settings';
const TABS: { id: Tab; label: string; icon: IconName; title: string }[] = [
  { id: 'home', label: 'Today', icon: 'home', title: 'Daily check-in' },
  { id: 'history', label: 'History', icon: 'list', title: 'History' },
  { id: 'settings', label: 'Settings', icon: 'settings', title: 'Settings' },
];

export function ClientApp() {
  const store = useStore();
  const device = store.getDevice();
  const session = store.getActiveSession();
  // Held in memory only, so the PIN is asked each time this view is opened.
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [checkingIn, setCheckingIn] = useState(false);

  let title = 'Daily check-in';
  let body;
  let inside = false;
  if (!device.disclosureAcceptedAt) {
    title = 'Welcome';
    body = <Disclosure onAccept={() => store.acceptDisclosure()} />;
  } else if (!session) {
    title = 'Link this phone';
    body = <LinkDevice previouslyLinked={device.session !== null} />;
  } else if (!device.pin) {
    title = 'Set up';
    body = <PinSetup onDone={() => setUnlocked(true)} />;
  } else if (!unlocked) {
    title = 'Locked';
    body = <PinEntry onUnlock={() => setUnlocked(true)} />;
  } else if (checkingIn) {
    // The check-in flow draws its own header.
    return (
      <div className="client-stage">
        <div className="app">
          <CheckInFlow
            recordId={session.recordId}
            onExit={() => setCheckingIn(false)}
            onHistory={() => {
              setCheckingIn(false);
              setTab('history');
            }}
          />
        </div>
      </div>
    );
  } else {
    inside = true;
    title = TABS.find((t) => t.id === tab)!.title;
    body =
      tab === 'home' ? (
        <Home recordId={session.recordId} onStart={() => setCheckingIn(true)} onSettings={() => setTab('settings')} />
      ) : tab === 'history' ? (
        <History recordId={session.recordId} />
      ) : (
        <Settings onLock={() => setUnlocked(false)} />
      );
  }

  return (
    <div className="client-stage">
      <div className="app">
        <header className="app-bar">
          <h1>{title}</h1>
          {inside && (
            <button className="icon-btn" onClick={() => setUnlocked(false)} aria-label="Lock" title="Lock">
              <Icon name="lock" />
            </button>
          )}
        </header>
        <main className="app-main">{body}</main>
        {device.disclosureAcceptedAt && <p className="app-crisis-line">In immediate danger, call 911. Call or text 988 any time.</p>}
        {inside && (
          <nav className="app-nav" aria-label="Sections">
            {TABS.map((t) => (
              <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
                <Icon name={t.icon} size={20} />
                {t.label}
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
