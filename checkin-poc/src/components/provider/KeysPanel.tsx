import { useState } from 'react';
import { useStore } from '../../data';
import type { AccessKey } from '../../data/types';
import { formatTimestamp } from '../../lib/dates';
import { formatKeyCode, maskRecordId } from '../../lib/keys';
import { currentKey } from '../../lib/records';

export function KeysPanel() {
  const store = useStore();
  const keys = store.listKeys().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const [issued, setIssued] = useState<{ key: AccessKey; reissue: boolean } | null>(null);

  const generate = () => setIssued({ key: store.createRecordWithKey(), reissue: false });
  const revoke = (k: AccessKey) => {
    if (window.confirm(`Revoke key ${formatKeyCode(k.code)}? A device linked with it will lose access.`)) store.revokeKey(k.id);
  };
  const reissue = (k: AccessKey) => {
    if (window.confirm(`Issue a new key for ${maskRecordId(k.recordId)}? Any current key for this record is revoked. History is kept.`))
      setIssued({ key: store.reissueKey(k.recordId), reissue: true });
  };

  return (
    <div className="stack">
      <div className="row spread">
        <h2 style={{ margin: 0 }}>Access keys</h2>
        <button className="btn" onClick={generate}>
          Generate key for a new record
        </button>
      </div>

      {issued && (
        <div className="card new-key stack">
          <div className="row spread">
            <strong>{issued.reissue ? 'Reissued key' : 'New key'} for {maskRecordId(issued.key.recordId)}</strong>
            <button className="linklike small" onClick={() => setIssued(null)}>
              Dismiss
            </button>
          </div>
          <div className="mono">{formatKeyCode(issued.key.code)}</div>
          <p className="muted small" style={{ margin: 0 }}>
            Give the client this key and the provider code {store.getPractice().providerCode}. It works once.
          </p>
        </div>
      )}

      <section className="card">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Record</th>
              <th>Status</th>
              <th>Created</th>
              <th>Redeemed</th>
              <th>Revoked</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const isCurrent = currentKey(keys, k.recordId)?.id === k.id;
              return (
                <tr key={k.id}>
                  <td className="mono">
                    {formatKeyCode(k.code)}
                    {k.reissuedFromKeyId && <div className="muted small">Reissued</div>}
                  </td>
                  <td className="mono">{maskRecordId(k.recordId)}</td>
                  <td>
                    <span className={`badge ${k.status}`}>{k.status}</span>
                  </td>
                  <td className="small">{formatTimestamp(k.createdAt)}</td>
                  <td className="small">{k.redeemedAt ? formatTimestamp(k.redeemedAt) : '—'}</td>
                  <td className="small">{k.revokedAt ? formatTimestamp(k.revokedAt) : '—'}</td>
                  <td>
                    <div className="row" style={{ justifyContent: 'flex-end' }}>
                      {k.status !== 'revoked' && (
                        <button className="btn ghost small" onClick={() => revoke(k)}>
                          Revoke
                        </button>
                      )}
                      {isCurrent && (
                        <button className="btn ghost small" onClick={() => reissue(k)}>
                          Reissue
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
