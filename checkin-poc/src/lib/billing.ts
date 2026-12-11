import type { AccessKey } from '../data/types';
import { monthBounds, toDateKey } from './dates';

/**
 * A key is billable for a month if it was active (redeemed and not yet revoked)
 * at any point during that month. Keys are counted per record, so a reissued
 * key for the same record counts once.
 */
export function billableRecordIds(keys: readonly AccessKey[], monthKey: string): string[] {
  const { start, end } = monthBounds(monthKey);
  const ids = new Set<string>();
  for (const k of keys) {
    if (!k.redeemedAt) continue;
    const redeemed = toDateKey(new Date(k.redeemedAt));
    const revoked = k.revokedAt ? toDateKey(new Date(k.revokedAt)) : null;
    if (redeemed <= end && (revoked === null || revoked >= start)) ids.add(k.recordId);
  }
  return [...ids];
}

export function monthlyBill(keys: readonly AccessKey[], monthKey: string, pricePerKey: number) {
  const count = billableRecordIds(keys, monthKey).length;
  return { count, pricePerKey, total: count * pricePerKey };
}
