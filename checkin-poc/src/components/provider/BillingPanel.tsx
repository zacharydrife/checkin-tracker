import { CURRENCY, PRICE_PER_ACTIVE_KEY } from '../../config';
import { useStore } from '../../data';
import { billableRecordIds, monthlyBill } from '../../lib/billing';
import { formatMonth, monthKeyOf, toDateKey } from '../../lib/dates';
import { RecordName } from '../RecordName';

const money = (n: number) => n.toLocaleString(undefined, { style: 'currency', currency: CURRENCY });

export function BillingPanel() {
  const store = useStore();
  const month = monthKeyOf(toDateKey(new Date()));
  const keys = store.listKeys();
  const bill = monthlyBill(keys, month, PRICE_PER_ACTIVE_KEY);
  const ids = billableRecordIds(keys, month);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Billing</h1>
          <p className="sub">{formatMonth(month)}, to date</p>
        </div>
      </div>
      <div className="panel panel-body" style={{ maxWidth: '40rem' }}>
        <div className="statement-line">
          <span className="what">Active keys this month</span>
          <span className="amt">{bill.count}</span>
        </div>
        <div className="statement-line">
          <span className="what">Price per active key (placeholder)</span>
          <span className="amt">{money(bill.pricePerKey)}</span>
        </div>
        <div className="statement-line total">
          <span className="what">Monthly total</span>
          <span className="amt">{money(bill.total)}</span>
        </div>
        <p className="quiet small" style={{ marginTop: '1rem' }}>
          A key counts if it was redeemed and not revoked at any point this month. A record that was reissued a key counts
          once.
        </p>
        {ids.length > 0 && (
          <div className="billed" aria-label="Records counted" style={{ marginTop: '0.75rem' }}>
            {ids.map((id) => (
              <RecordName key={id} id={id} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
