import { describe, expect, it } from 'vitest';
import { KEY_ALPHABET, KEY_LENGTH } from '../src/config';
import { formatKeyCode, generateKeyCode, maskRecordId, normalizeKeyInput } from '../src/lib/keys';
import { at, freshStore, unredeemedKey } from './helpers';

describe('key generation', () => {
  it('produces 16 characters from the unambiguous alphabet', () => {
    for (let i = 0; i < 200; i++) {
      const code = generateKeyCode();
      expect(code).toHaveLength(KEY_LENGTH);
      for (const ch of code) expect(KEY_ALPHABET).toContain(ch);
      expect(code).not.toMatch(/[01ILO]/);
    }
  });

  it('formats in groups of four and accepts loosely typed input', () => {
    expect(formatKeyCode('ABCDEFGHJKMNPQRS')).toBe('ABCD-EFGH-JKMN-PQRS');
    expect(normalizeKeyInput('abcd efgh-jkmn pqrs')).toBe('ABCDEFGHJKMNPQRS');
  });

  it('masks record IDs to the last four characters', () => {
    expect(maskRecordId('rec_abcdwxyz')).toBe('Record ••••WXYZ');
  });

  it('issues a new unredeemed key on a new record', () => {
    const store = freshStore();
    const before = store.listRecords().length;
    const key = store.createRecordWithKey(at());
    expect(key.status).toBe('unredeemed');
    expect(store.listRecords()).toHaveLength(before + 1);
    expect(store.listRecords().some((r) => r.id === key.recordId)).toBe(true);
  });
});

describe('one-time redemption', () => {
  it('redeems once, links the device, then rejects reuse', () => {
    const store = freshStore();
    const { providerCode } = store.getPractice();
    const key = unredeemedKey(store);

    const first = store.redeemKey(providerCode, formatKeyCode(key.code).toLowerCase(), at());
    expect(first).toMatchObject({ ok: true, recordId: key.recordId });
    expect(store.listKeys().find((k) => k.id === key.id)?.status).toBe('active');
    expect(store.getActiveSession()?.recordId).toBe(key.recordId);

    const second = store.redeemKey(providerCode, key.code, at());
    expect(second).toMatchObject({ ok: false, reason: 'already_used' });
  });

  it('reports a wrong provider code and an unknown key', () => {
    const store = freshStore();
    const key = unredeemedKey(store);
    expect(store.redeemKey('NOPE-0000', key.code, at())).toMatchObject({ ok: false, reason: 'wrong_provider_code' });
    expect(store.redeemKey(store.getPractice().providerCode, 'AAAABBBBCCCCDDDD', at())).toMatchObject({
      ok: false,
      reason: 'unknown_key',
    });
  });
});

describe('revoke and reissue', () => {
  it('a revoked key cannot be redeemed', () => {
    const store = freshStore();
    const key = unredeemedKey(store);
    store.revokeKey(key.id, at());
    expect(store.redeemKey(store.getPractice().providerCode, key.code, at())).toMatchObject({ ok: false, reason: 'revoked' });
  });

  it('revoking the linked key ends the device session', () => {
    const store = freshStore();
    const key = unredeemedKey(store);
    store.redeemKey(store.getPractice().providerCode, key.code, at());
    store.revokeKey(key.id, at());
    expect(store.getActiveSession()).toBeNull();
  });

  it('reissue keeps the record and its history', () => {
    const store = freshStore(at(2026, 12, 1));
    const { providerCode } = store.getPractice();
    const key = unredeemedKey(store);
    store.redeemKey(providerCode, key.code, at(2026, 12, 1));
    store.saveTodayEntry(key.recordId, { scores: { mood: 4, stress: 6, sleepQuality: 5, hoursSlept: 6.5 }, copingSkill: false, narrative: 'Day one.' }, at(2026, 12, 1, 20));
    store.saveTodayEntry(key.recordId, { scores: { mood: 6, stress: 4, sleepQuality: 7, hoursSlept: 8 }, copingSkill: true, narrative: 'Day two.' }, at(2026, 12, 2, 20));

    const newKey = store.reissueKey(key.recordId, at(2026, 12, 3, 9));
    expect(newKey.recordId).toBe(key.recordId);
    expect(newKey.code).not.toBe(key.code);
    expect(newKey.reissuedFromKeyId).toBe(key.id);
    expect(store.listKeys().find((k) => k.id === key.id)?.status).toBe('revoked');
    expect(store.getActiveSession()).toBeNull();

    const result = store.redeemKey(providerCode, newKey.code, at(2026, 12, 3, 10));
    expect(result).toMatchObject({ ok: true, recordId: key.recordId });
    expect(store.listEntries(key.recordId).map((e) => e.narrative)).toEqual(['Day one.', 'Day two.']);
  });
});

describe('failed-attempt lockout', () => {
  it('locks after 5 failures for 60 seconds, then allows a retry', () => {
    const store = freshStore();
    const { providerCode } = store.getPractice();
    const key = unredeemedKey(store);
    const t0 = at(2026, 12, 10, 12, 0, 0);

    for (let i = 1; i <= 4; i++) {
      const r = store.redeemKey(providerCode, 'WRONGWRONGWRONG2', t0);
      expect(r).toMatchObject({ ok: false, reason: 'unknown_key', attemptsRemaining: 5 - i, lockedUntil: null });
    }
    const fifth = store.redeemKey(providerCode, 'WRONGWRONGWRONG2', t0);
    expect(fifth.ok).toBe(false);
    if (!fifth.ok) expect(fifth.lockedUntil).toBe(new Date(t0.getTime() + 60_000).toISOString());

    // Even the correct key is refused while locked.
    expect(store.redeemKey(providerCode, key.code, at(2026, 12, 10, 12, 0, 59))).toMatchObject({ ok: false, reason: 'locked' });
    expect(store.listKeys().find((k) => k.id === key.id)?.status).toBe('unredeemed');

    expect(store.redeemKey(providerCode, key.code, at(2026, 12, 10, 12, 1, 0))).toMatchObject({ ok: true });
    expect(store.getDevice().failedAttempts).toBe(0);
  });

  it('the counter restarts after a lock expires', () => {
    const store = freshStore();
    const { providerCode } = store.getPractice();
    for (let i = 0; i < 5; i++) store.redeemKey(providerCode, 'X', at(2026, 12, 10, 12));
    const r = store.redeemKey(providerCode, 'X', at(2026, 12, 10, 12, 2));
    expect(r).toMatchObject({ ok: false, reason: 'unknown_key', attemptsRemaining: 4, lockedUntil: null });
  });
});
