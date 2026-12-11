import { CURRENCY, PRICE_PER_ACTIVE_KEY } from '../../config';
import { useStore } from '../../data';
import { billableRecordIds, monthlyBill } from '../../lib/billing';
import { formatMonth, monthKeyOf, toDateKey } from '../../lib/dates';
import { maskRecordId } from '../../lib/keys';

const money = (n: number) => n.toLocaleString(undefined, { style: 'currency', currency: CURRENCY });

export function BillingPanel() {
  const store = useStore();
  const month = monthKeyOf(toDateKey(new Date()));
  const keys = store.listKeys();
  const bill = monthlyBill(keys, month, PRICE_PER_ACTIVE_KEY);
  const ids = billableRecordIds(keys, month);

  return (
    <section className="card stack">
      <h2 style={{ margin: 0 }}>Billing: {formatMonth(month)}</h2>
      <div className="stats">
        <div className="card stat">
          <div className="v">{bill.count}</div>
          <div className="l">Active keys this month</div>
        </div>
        <div className="card stat">
          <div className="v">{money(bill.pricePerKey)}</div>
          <div className="l">Per key (placeholder)</div>
        </div>
        <div className="card stat">
          <div className="v">{money(bill.total)}</div>
          <div className="l">Monthly total</div>
        </div>
      </div>
      <p className="muted small" style={{ margin: 0 }}>
        A key counts if it was redeemed and not revoked at any point this month. Reissued keys for the same record count
        once.
      </p>
      {ids.length > 0 && (
        <p className="small mono" style={{ margin: 0 }}>
          {ids.map(maskRecordId).join(' · ')}
        </p>
      )}
    </section>
  );
}
