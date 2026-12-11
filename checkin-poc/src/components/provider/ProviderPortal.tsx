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

  return (
    <div className="portal">
      <div className="portal-header no-print">
        <h1 style={{ margin: 0 }}>Provider portal</h1>
        <div>
          <span className="muted small">Provider code </span>
          <strong className="mono">{store.getPractice().providerCode}</strong>
        </div>
      </div>
      <nav className="portal-nav no-print">
        {(
          [
            ['records', 'Records'],
            ['keys', 'Access keys'],
            ['billing', 'Billing'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setView({ kind: id })}>
            {label}
          </button>
        ))}
      </nav>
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
  );
}
