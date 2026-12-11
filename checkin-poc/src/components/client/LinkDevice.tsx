import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../../data';
import type { RedeemFailure } from '../../data/types';
import { useNow } from '../../hooks/useNow';

const MESSAGES: Record<RedeemFailure, string> = {
  wrong_provider_code: 'That provider code is not recognized. Check it with your counselor.',
  unknown_key: 'That access key is not recognized. Check each character and try again.',
  already_used: 'This access key has already been used. Each key works only once. Ask your counselor for a new key.',
  revoked: 'This access key has been revoked. Ask your counselor for a new key.',
  locked: 'Too many attempts.',
};

export function LinkDevice({ previouslyLinked }: { previouslyLinked: boolean }) {
  const store = useStore();
  useNow(1000); // re-render every second for the countdown
  const [providerCode, setProviderCode] = useState('');
  const [key, setKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  const lockedUntil = store.getDevice().lockedUntil;
  const lockSeconds = lockedUntil ? Math.ceil((Date.parse(lockedUntil) - Date.now()) / 1000) : 0;
  const locked = lockSeconds > 0;

  useEffect(() => {
    if (!locked && error === MESSAGES.locked) setError(null);
  }, [locked, error]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = store.redeemKey(providerCode, key);
    if (result.ok) return;
    setError(MESSAGES[result.reason]);
    setRemaining(result.lockedUntil ? null : result.attemptsRemaining);
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h1>Link this device</h1>
      {previouslyLinked && (
        <p className="error" role="alert">
          The access key for this device is no longer active. Ask your counselor for a new key.
        </p>
      )}
      <p className="muted small">Enter the provider code and access key your counselor gave you. A key can be used once.</p>
      <label className="field">
        <span>Provider code</span>
        <input type="text" autoComplete="off" value={providerCode} onChange={(e) => setProviderCode(e.target.value)} />
      </label>
      <label className="field">
        <span>Access key</span>
        <input
          type="text"
          className="mono"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="XXXX-XXXX-XXXX-XXXX"
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
      </label>
      {locked ? (
        <p className="error" role="alert">
          Too many attempts. Try again in {lockSeconds} second{lockSeconds === 1 ? '' : 's'}.
        </p>
      ) : (
        error && (
          <p className="error" role="alert">
            {error}
            {remaining !== null && remaining > 0 && ` ${remaining} attempt${remaining === 1 ? '' : 's'} left before a short lock.`}
          </p>
        )
      )}
      <button className="btn block" type="submit" disabled={locked || !providerCode.trim() || !key.trim()}>
        Link device
      </button>
      <p className="muted small">Demo tip: the provider code and an unredeemed key are listed under Provider portal → Access keys.</p>
    </form>
  );
}
