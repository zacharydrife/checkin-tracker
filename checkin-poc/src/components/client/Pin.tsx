import { useState, type FormEvent } from 'react';
import { useStore } from '../../data';

const digits = (s: string) => s.replace(/\D/g, '').slice(0, 4);

function PinField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        className="pin-input"
        maxLength={4}
        value={value}
        onChange={(e) => onChange(digits(e.target.value))}
      />
    </label>
  );
}

export function PinSetup({ onDone }: { onDone: () => void }) {
  const store = useStore();
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pin !== confirm) return setError('The PINs do not match.');
    store.setPin(pin);
    onDone();
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h1>Set a 4-digit PIN</h1>
      <p className="muted small">You will enter this PIN each time you open the app.</p>
      <PinField label="PIN" value={pin} onChange={setPin} />
      <PinField label="Confirm PIN" value={confirm} onChange={setConfirm} />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn block" disabled={pin.length !== 4 || confirm.length !== 4}>
        Save PIN
      </button>
    </form>
  );
}

export function PinEntry({ onUnlock }: { onUnlock: () => void }) {
  const store = useStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (store.verifyPin(pin)) return onUnlock();
    setError(true);
    setPin('');
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h1>Enter your PIN</h1>
      <PinField label="PIN" value={pin} onChange={setPin} />
      {error && (
        <p className="error" role="alert">
          Incorrect PIN.
        </p>
      )}
      <button className="btn block" disabled={pin.length !== 4}>
        Unlock
      </button>
    </form>
  );
}
