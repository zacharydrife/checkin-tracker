import { KEY_ALPHABET, KEY_LENGTH } from '../config';
import { secureRandomInt, type RandomInt } from './rng';

export function generateKeyCode(randomInt: RandomInt = secureRandomInt): string {
  let code = '';
  for (let i = 0; i < KEY_LENGTH; i++) code += KEY_ALPHABET[randomInt(KEY_ALPHABET.length)];
  return code;
}

/** "ABCDEFGH..." -> "ABCD-EFGH-..." */
export function formatKeyCode(code: string): string {
  return code.match(/.{1,4}/g)?.join('-') ?? code;
}

/** Accepts what a person might type: lowercase, spaces, dashes. */
export function normalizeKeyInput(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function normalizeProviderCode(input: string): string {
  return input.trim().toUpperCase();
}

/** "Record ••••" plus the last four characters of the record ID. */
export function maskRecordId(recordId: string): string {
  return `Record ••••${recordId.slice(-4).toUpperCase()}`;
}
