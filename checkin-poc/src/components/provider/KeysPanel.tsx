import { useState } from 'react';
import { useStore } from '../../data';
import type { AccessKey } from '../../data/types';

import { formatKeyCode, maskRecordId } from '../../lib/keys';
import { RecordName } from '../RecordName';
import { currentKey } from '../../lib/records';
import { Icon } from '../Icon';

function Stamp({ iso }: { iso: string | null }) {
  if (!iso) return <span className="faint">—</span>;
  const d = new Date(iso);
  return (
    <div className="stamp">
      <div>{d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
      <div className="faint">{d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</div>
    </div>
  );
}

export function KeysPanel() {
  const store = useStore();
  const keys = store.listKeys().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const [issued, setIssued] = useState<{ key: AccessKey; reissue: boolean } | null>(null);
  const providerCode = store.getPractice().providerCode;

  const generate = () => setIssued({ key: store.createRecordWithKey(), reissue: false });
  const revoke = (k: AccessKey) => {
    if (window.confirm(`Revoke key ${formatKeyCode(k.code)}? A phone linked with it will lose access.`)) store.revokeKey(k.id);
  };
  const reissue = (k: AccessKey) => {
    if (window.confirm(`Issue a new key for ${maskRecordId(k.recordId)}? Its current key stops working. Past check-ins stay on the record.`))
      setIssued({ key: store.reissueKey(k.recordId), reissue: true });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Access keys</h1>
          <p className="sub">Each key links one client's phone to one record, and works once.</p>
        </div>
        <button className="btn" onClick={generate}>
          <Icon name="plus" size={16} /> New key for a new record
        </button>
      </div>

      {issued && (
        <div className="new-key" role="status">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
            <strong>
              {issued.reissue ? 'Replacement key' : 'New key'} for <RecordName id={issued.key.recordId} />
            </strong>
            <button className="text-btn small" onClick={() => setIssued(null)}>
              Done
            </button>
          </div>
          <div className="code">{formatKeyCode(issued.key.code).replace(/-/g, ' ')}</div>
          <p className="quiet small">
            Give the client this key and the provider code <span className="code">{providerCode}</span>.
          </p>
        </div>
      )}

      <div className="panel table-scroll">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Record</th>
              <th>Status</th>
              <th>Created</th>
              <th>Redeemed</th>
              <th>Revoked</th>
              <th>
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const isCurrent = currentKey(keys, k.recordId)?.id === k.id;
              return (
                <tr key={k.id}>
                  <td className="key-cell">
                    {formatKeyCode(k.code)}
                    {k.reissuedFromKeyId && <div className="faint small" style={{ fontFamily: 'var(--sans)' }}>Replacement</div>}
                  </td>
                  <td className="small">
                    <RecordName id={k.recordId} />
                  </td>
                  <td>
                    <span className={`status ${k.status}`}>{k.status}</span>
                  </td>
                  <td>
                    <Stamp iso={k.createdAt} />
                  </td>
                  <td>
                    <Stamp iso={k.redeemedAt} />
                  </td>
                  <td>
                    <Stamp iso={k.revokedAt} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                      {k.status !== 'revoked' && (
                        <button className="btn secondary small" onClick={() => revoke(k)}>
                          Revoke
                        </button>
                      )}
                      {isCurrent && (
                        <button className="btn secondary small" onClick={() => reissue(k)}>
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
      </div>
    </>
  );
}
