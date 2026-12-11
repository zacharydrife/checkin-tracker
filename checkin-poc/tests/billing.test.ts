import { describe, expect, it } from 'vitest';
import type { AccessKey } from '../src/data/types';
import { billableRecordIds, monthlyBill } from '../src/lib/billing';
import { at, freshStore, unredeemedKey } from './helpers';

const iso = (y: number, m: number, d: number) => at(y, m, d).toISOString();
let n = 0;
const key = (recordId: string, p: Partial<AccessKey>): AccessKey => ({
  id: `k${n++}`,
  code: 'X',
  recordId,
  status: 'active',
  createdAt: iso(2026, 1, 1),
  redeemedAt: null,
  revokedAt: null,
  reissuedFromKeyId: null,
  ...p,
});

describe('active-key billing count', () => {
  const keys: AccessKey[] = [
    key('active-all-month', { redeemedAt: iso(2026, 10, 15) }),
    key('redeemed-mid-month', { redeemedAt: iso(2026, 12, 20) }),
    key('revoked-mid-month', { status: 'revoked', redeemedAt: iso(2026, 11, 1), revokedAt: iso(2026, 12, 5) }),
    key('revoked-last-month', { status: 'revoked', redeemedAt: iso(2026, 10, 1), revokedAt: iso(2026, 11, 30) }),
    key('never-redeemed', { status: 'unredeemed' }),
    key('revoked-before-redeem', { status: 'revoked', revokedAt: iso(2026, 12, 2) }),
    key('redeemed-next-month', { redeemedAt: iso(2027, 1, 1) }),
    // Reissued: old key revoked and new key redeemed in the same month, same record.
    key('reissued', { status: 'revoked', redeemedAt: iso(2026, 9, 1), revokedAt: iso(2026, 12, 8) }),
    key('reissued', { redeemedAt: iso(2026, 12, 8) }),
  ];

  it('counts records with a key active at any point in the month, once each', () => {
    expect(billableRecordIds(keys, '2026-12').sort()).toEqual(
      ['active-all-month', 'redeemed-mid-month', 'reissued', 'revoked-mid-month'].sort(),
    );
  });

  it('multiplies by the configured price', () => {
    expect(monthlyBill(keys, '2026-12', 10)).toEqual({ count: 4, pricePerKey: 10, total: 40 });
  });

  it('seed data bills the three seeded records, and a new redemption adds one', () => {
    const now = at();
    const store = freshStore(now);
    expect(billableRecordIds(store.listKeys(), '2026-12')).toHaveLength(3);
    const k = unredeemedKey(store);
    store.redeemKey(store.getPractice().providerCode, k.code, now);
    expect(billableRecordIds(store.listKeys(), '2026-12')).toHaveLength(4);
    store.reissueKey(k.recordId, now);
    expect(billableRecordIds(store.listKeys(), '2026-12')).toHaveLength(4);
  });
});
