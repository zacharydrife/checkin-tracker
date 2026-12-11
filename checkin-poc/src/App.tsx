import { useState } from 'react';
import { BANNER_TEXT } from './config';
import { useStore } from './data';
import { ClientApp } from './components/client/ClientApp';
import { ProviderPortal } from './components/provider/ProviderPortal';

type Side = 'client' | 'provider';

export default function App() {
  const store = useStore();
  const [side, setSide] = useState<Side>('client');
  // Bumped on reset so both views remount from scratch (and the client PIN is asked again).
  const [generation, setGeneration] = useState(0);

  const reset = () => {
    if (!window.confirm('Reset all demo data? This clears every entry, key, and the linked device.')) return;
    store.resetDemoData();
    setGeneration((g) => g + 1);
  };

  return (
    <div className="app">
      <div className="demo-banner" role="note">
        {BANNER_TEXT}
      </div>
      <header className="topbar no-print">
        <div className="switcher" role="tablist" aria-label="Demo view">
          {(['client', 'provider'] as const).map((s) => (
            <button key={s} role="tab" aria-selected={side === s} className={side === s ? 'on' : ''} onClick={() => setSide(s)}>
              {s === 'client' ? 'Client app' : 'Provider portal'}
            </button>
          ))}
        </div>
        <button className="btn ghost" onClick={reset}>
          Reset demo data
        </button>
      </header>
      <main key={`${side}-${generation}`}>{side === 'client' ? <ClientApp /> : <ProviderPortal />}</main>
    </div>
  );
}
