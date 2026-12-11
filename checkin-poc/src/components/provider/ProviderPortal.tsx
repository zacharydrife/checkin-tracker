import { useState } from 'react';
import { useStore } from '../../data';
import { BillingPanel } from './BillingPanel';
import { KeysPanel } from './KeysPanel';
import { PrintReport } from './PrintReport';
import { RecordList } from './RecordList';
import { RecordView } from './RecordView';

type View =
  | { kind: 'records' }
  | { kind: 'keys' }
  | { kind: 'billing' }
  | { kind: 'record'; recordId: string }
  | { kind: 'report'; recordId: string; start: string; end: string };

export function ProviderPortal() {
  const store = useStore();
  const [view, setView] = useState<View>({ kind: 'records' });
  const tab = view.kind === 'record' || view.kind === 'report' ? 'records' : view.kind;
  const nav = [
    { id: 'records', label: 'Records', n: store.listRecords().length },
    { id: 'keys', label: 'Access keys', n: store.listKeys().length },
    { id: 'billing', label: 'Billing', n: null },
  ] as const;

  return (
    <div className="portal">
      <aside className="sidebar no-print">
        <div className="practice">
          <div className="faint">Provider code</div>
          <span className="code">{store.getPractice().providerCode}</span>
        </div>
        <nav className="side-nav" aria-label="Portal">
          {nav.map((n) => (
            <button key={n.id} aria-current={tab === n.id ? 'page' : undefined} onClick={() => setView({ kind: n.id })}>
              {n.label}
              {n.n !== null && <span className="n">{n.n}</span>}
            </button>
          ))}
        </nav>
      </aside>
      <div className="work">
        {view.kind === 'records' && <RecordList onOpen={(recordId) => setView({ kind: 'record', recordId })} />}
        {view.kind === 'keys' && <KeysPanel />}
        {view.kind === 'billing' && <BillingPanel />}
        {view.kind === 'record' && (
          <RecordView
            recordId={view.recordId}
            onBack={() => setView({ kind: 'records' })}
            onReport={(start, end) => setView({ kind: 'report', recordId: view.recordId, start, end })}
          />
        )}
        {view.kind === 'report' && (
          <PrintReport
            recordId={view.recordId}
            initialStart={view.start}
            initialEnd={view.end}
            onBack={() => setView({ kind: 'record', recordId: view.recordId })}
          />
        )}
      </div>
    </div>
  );
}
