import { useEffect, useState, type FormEvent } from 'react';
import { useStore } from '../../data';
import type { RedeemFailure } from '../../data/types';
import { formatKeyCode, normalizeKeyInput } from '../../lib/keys';
import { KEY_LENGTH } from '../../config';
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
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <h1 className="screen-title">Link this phone</h1>
      <p className="screen-lede">Enter the provider code and access key from your counselor. A key works once.</p>
      {previouslyLinked && (
        <p className="alert" role="alert" style={{ marginBottom: '1rem' }}>
          The access key for this phone is no longer active. Ask your counselor for a new key.
        </p>
      )}
      <div style={{ display: 'grid', gap: '1rem' }}>
        <label className="field">
          <span className="field-label">Provider code</span>
          <input
            type="text"
            className="key-input"
            autoComplete="off"
            value={providerCode}
            onChange={(e) => setProviderCode(e.target.value.toUpperCase())}
          />
        </label>
        <label className="field">
          <span className="field-label">Access key</span>
          <input
            type="text"
            className="key-input"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="XXXX-XXXX-XXXX-XXXX"
            value={key}
            onChange={(e) => setKey(formatKeyCode(normalizeKeyInput(e.target.value).slice(0, KEY_LENGTH)))}
          />
          <span className="field-hint">16 characters. Dashes are added for you.</span>
        </label>
      </div>
      <div style={{ marginTop: '1rem' }}>
        {locked ? (
          <p className="alert" role="alert">
            Too many attempts. Try again in {lockSeconds} second{lockSeconds === 1 ? '' : 's'}.
          </p>
        ) : (
          error && (
            <p className="alert" role="alert">
              {error}
              {remaining !== null && remaining > 0 && ` ${remaining} attempt${remaining === 1 ? '' : 's'} left before a 60-second pause.`}
            </p>
          )
        )}
      </div>
      <div className="screen-actions">
        <button className="btn block" type="submit" disabled={locked || !providerCode.trim() || !key.trim()}>
          Link phone
        </button>
        <p className="faint small" style={{ textAlign: 'center' }}>
          Demo: find both under Provider portal, Access keys.
        </p>
      </div>
    </form>
  );
}
