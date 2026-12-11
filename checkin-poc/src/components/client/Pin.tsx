import { useEffect, useState } from 'react';
import { useStore } from '../../data';

const PIN_LENGTH = 4;

/** Dot readout plus an on-screen keypad. Physical number keys work too. */
function PinPad({ value, onChange, message, error }: { value: string; onChange: (v: string) => void; message?: string; error?: boolean }) {
  const press = (d: string) => value.length < PIN_LENGTH && onChange(value + d);
  const back = () => onChange(value.slice(0, -1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div>
      <div className="pin-dots" role="status" aria-label={`${value.length} of ${PIN_LENGTH} digits entered`}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span key={i} className={i < value.length ? 'filled' : ''} />
        ))}
      </div>
      <p className={`pin-msg ${error ? 'error' : 'quiet'}`} role={error ? 'alert' : undefined}>
        {message}
      </p>
      <div className="keypad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <span />
        <button type="button" onClick={() => press('0')}>
          0
        </button>
        <button type="button" className="ghost" onClick={back} aria-label="Delete last digit">
          Delete
        </button>
      </div>
    </div>
  );
}

export function PinSetup({ onDone }: { onDone: () => void }) {
  const store = useStore();
  const [first, setFirst] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  const change = (v: string) => {
    setError(false);
    setValue(v);
    if (v.length < PIN_LENGTH) return;
    if (first === null) {
      setFirst(v);
      setValue('');
    } else if (v === first) {
      store.setPin(v);
      onDone();
    } else {
      setFirst(null);
      setValue('');
      setError(true);
    }
  };

  return (
    <>
      <h2 className="screen-title">{first === null ? 'Choose a PIN' : 'Enter it again'}</h2>
      <p className="screen-lede">You will enter these 4 digits each time you open the app.</p>
      <PinPad
        value={value}
        onChange={change}
        error={error}
        message={error ? 'Those PINs did not match. Choose a PIN again.' : first === null ? 'Step 1 of 2' : 'Step 2 of 2'}
      />
    </>
  );
}

export function PinEntry({ onUnlock }: { onUnlock: () => void }) {
  const store = useStore();
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  const change = (v: string) => {
    setError(false);
    setValue(v);
    if (v.length < PIN_LENGTH) return;
    if (store.verifyPin(v)) onUnlock();
    else {
      setError(true);
      setValue('');
    }
  };

  return (
    <>
      <h2 className="screen-title">Enter your PIN</h2>
      <PinPad value={value} onChange={change} error={error} message={error ? 'Incorrect PIN. Try again.' : ''} />
    </>
  );
}
