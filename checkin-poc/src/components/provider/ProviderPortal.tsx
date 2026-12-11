import { useState } from 'react';
import { useStore } from '../../data';
import { formatDate, toDateKey } from '../../lib/dates';
import { maskRecordId } from '../../lib/keys';
import { Icon, type IconName } from '../Icon';
import { RecordName } from '../RecordName';
import { BillingPanel } from './BillingPanel';
import { ClientsTable } from './ClientsTable';
import { FlaggedPage } from './FlaggedPage';
import { KeysPanel } from './KeysPanel';
import { Overview } from './Overview';
import { PrintReport } from './PrintReport';
import { RecordView, type RecordTab } from './RecordView';
import { recordRows } from './recordRows';

type Page = 'overview' | 'clients' | 'flagged' | 'keys' | 'billing';
type View =
  | { kind: Page }
  | { kind: 'record'; recordId: string; tab?: RecordTab }
  | { kind: 'report'; recordId: string; start: string; end: string };

const NAV: { id: Page; label: string; icon: IconName; group: 'Practice' | 'Admin' }[] = [
  { id: 'overview', label: 'Overview', icon: 'grid', group: 'Practice' },
  { id: 'clients', label: 'Records', icon: 'users', group: 'Practice' },
  { id: 'flagged', label: 'Flagged entries', icon: 'flag', group: 'Practice' },
  { id: 'keys', label: 'Access keys', icon: 'key', group: 'Admin' },
  { id: 'billing', label: 'Billing', icon: 'receipt', group: 'Admin' },
];

const LABEL: Record<Page, string> = { overview: 'Overview', clients: 'Records', flagged: 'Flagged entries', keys: 'Access keys', billing: 'Billing' };

export function ProviderPortal() {
  const store = useStore();
  const [view, setView] = useState<View>({ kind: 'overview' });
  const [query, setQuery] = useState('');
  const today = toDateKey(new Date());
  const rows = recordRows(store, today);
  const flaggedCount = rows.reduce((n, r) => n + r.flagged, 0);
  const page: Page = view.kind === 'record' || view.kind === 'report' ? 'clients' : view.kind;
  const open = (recordId: string, tab?: RecordTab) => {
    setQuery('');
    setView({ kind: 'record', recordId, tab });
  };

  const q = query.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const matches = q ? rows.filter((r) => maskRecordId(r.id).replace(/[^A-Z0-9]/g, '').includes(q)) : [];

  const counts: Partial<Record<Page, number>> = { clients: rows.length, flagged: flaggedCount, keys: store.listKeys().length };

  return (
    <div className="shell">
      <aside className="dash-side no-print">
        <div className="brand">
          <span className="brand-mark">
            <Icon name="calendar" size={18} />
          </span>
          <span>
            <span className="brand-name" style={{ display: 'block' }}>
              Check-in Tracker
            </span>
            <span className="brand-sub">Provider portal</span>
          </span>
        </div>
        {(['Practice', 'Admin'] as const).map((group) => (
          <nav key={group} className="nav-group" aria-label={group}>
            <span className="nav-label">{group}</span>
            {NAV.filter((n) => n.group === group).map((n) => (
              <button key={n.id} className="nav-item" aria-current={page === n.id ? 'page' : undefined} onClick={() => setView({ kind: n.id })}>
                <Icon name={n.icon} size={18} />
                {n.label}
                {counts[n.id] !== undefined && (
                  <span className={`count${n.id === 'flagged' && flaggedCount > 0 ? ' alert-count' : ''}`}>{counts[n.id]}</span>
                )}
              </button>
            ))}
          </nav>
        ))}
        <div className="side-foot">
          <span className="faint">Provider code</span>
          <span className="code">{store.getPractice().providerCode}</span>
        </div>
      </aside>

      <div className="dash-main">
        <header className="topbar no-print">
          <nav className="crumbs" aria-label="Breadcrumb">
            {view.kind === 'record' || view.kind === 'report' ? (
              <>
                <button onClick={() => setView({ kind: 'clients' })}>Records</button>
                <Icon name="chevron" size={12} />
                {view.kind === 'report' ? (
                  <>
                    <button onClick={() => open(view.recordId)}>
                      <RecordName id={view.recordId} />
                    </button>
                    <Icon name="chevron" size={12} />
                    <span className="here">Report</span>
                  </>
                ) : (
                  <span className="here">
                    <RecordName id={view.recordId} />
                  </span>
                )}
              </>
            ) : (
              <span className="here">{LABEL[view.kind]}</span>
            )}
          </nav>
          <div className="search">
            <Icon name="search" size={16} />
            <input
              type="text"
              placeholder="Find a record by its last 4"
              aria-label="Find a record"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && matches[0] && open(matches[0].id)}
            />
            {q && (
              <div className="search-results" role="listbox">
                {matches.length === 0 ? (
                  <p className="small faint" style={{ padding: '0.6rem 0.75rem' }}>
                    No record ends in “{query.trim()}”.
                  </p>
                ) : (
                  matches.map((r) => (
                    <button key={r.id} role="option" onClick={() => open(r.id)}>
                      <RecordName id={r.id} />
                      <span className="faint small">{r.key?.status}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          <span className="today-chip">{formatDate(today)}</span>
        </header>

        <div className="dash-body">
          {view.kind === 'overview' && <Overview onOpen={open} onGo={(p) => setView({ kind: p })} />}
          {view.kind === 'clients' && (
            <>
              <div className="page-head">
                <div>
                  <h1>Records</h1>
                  <p className="sub">One record per client. Flagged records are listed first.</p>
                </div>
                <button className="btn" onClick={() => setView({ kind: 'keys' })}>
                  <Icon name="plus" size={16} /> Add a client
                </button>
              </div>
              <section className="panel">
                <ClientsTable rows={rows} today={today} onOpen={open} sortable />
              </section>
            </>
          )}
          {view.kind === 'flagged' && <FlaggedPage onOpen={open} />}
          {view.kind === 'keys' && <KeysPanel />}
          {view.kind === 'billing' && <BillingPanel />}
          {view.kind === 'record' && (
            <RecordView
              key={view.recordId}
              recordId={view.recordId}
              initialTab={view.tab}
              onReport={(start, end) => setView({ kind: 'report', recordId: view.recordId, start, end })}
            />
          )}
          {view.kind === 'report' && (
            <PrintReport recordId={view.recordId} initialStart={view.start} initialEnd={view.end} onBack={() => open(view.recordId)} />
          )}
        </div>
      </div>
    </div>
  );
}
