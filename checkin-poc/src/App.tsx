import { useState } from 'react';
import { BANNER_TEXT } from './config';
import { useStore } from './data';
import { ClientApp } from './components/client/ClientApp';
import { ProviderPortal } from './components/provider/ProviderPortal';
import { useTheme } from './hooks/useTheme';

type Side = 'client' | 'provider';

export default function App() {
  const store = useStore();
  const [side, setSide] = useState<Side>('client');
  const [theme, setTheme] = useTheme();
  // Bumped on reset so both views remount from scratch (and the client PIN is asked again).
  const [generation, setGeneration] = useState(0);

  const reset = () => {
    if (!window.confirm('Reset all demo data? This clears every entry, key, and the linked device.')) return;
    store.resetDemoData();
    setGeneration((g) => g + 1);
  };

  return (
    <>
      <div className="demo-banner" role="note">
        {BANNER_TEXT}
      </div>
      <div className="demo-bar no-print">
        <div className="product">
          Check-in Tracker <span className="faint">proof of concept</span>
        </div>
        <div className="seg" role="group" aria-label="Show">
          {(['client', 'provider'] as const).map((s) => (
            <button key={s} aria-pressed={side === s} onClick={() => setSide(s)}>
              {s === 'client' ? 'Client app' : 'Provider portal'}
            </button>
          ))}
        </div>
        <div className="demo-actions">
          <div className="seg small-seg" role="group" aria-label="Theme">
            {(['auto', 'light', 'dark'] as const).map((t) => (
              <button
                key={t}
                aria-pressed={theme === t}
                onClick={() => setTheme(t)}
                title={t === 'auto' ? 'Match this device' : undefined}
              >
                {t === 'auto' ? 'Auto' : t === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
          <button className="btn secondary small" onClick={reset}>
            Reset demo data
          </button>
        </div>
      </div>
      <main key={`${side}-${generation}`}>{side === 'client' ? <ClientApp /> : <ProviderPortal />}</main>
    </>
  );
}
