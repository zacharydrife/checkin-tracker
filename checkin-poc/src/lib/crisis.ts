import { CRISIS_PHRASES } from '../config';

// Typographic apostrophes are folded to ASCII so "don’t" matches "don't".
const fold = (s: string) => s.toLowerCase().replace(/[‘’ʼ]/g, "'");

/** Plain case-insensitive phrase matching. Returns the configured phrases found. */
export function findCrisisPhrases(text: string, phrases: readonly string[] = CRISIS_PHRASES): string[] {
  const haystack = fold(text);
  return phrases.filter((p) => p.trim() !== '' && haystack.includes(fold(p)));
}

export function containsCrisisPhrase(text: string, phrases: readonly string[] = CRISIS_PHRASES): boolean {
  return findCrisisPhrases(text, phrases).length > 0;
}
