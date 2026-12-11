import { useEffect, useState } from 'react';

export type ThemeChoice = 'auto' | 'light' | 'dark';
const KEY = 'checkin-poc:theme';

function stored(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'auto';
  } catch {
    return 'auto';
  }
}

const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

/**
 * Follows the device setting until the viewer picks Light or Dark; that choice is
 * remembered in this browser only. Applies the result as data-theme on <html>.
 */
export function useTheme(): [ThemeChoice, (t: ThemeChoice) => void] {
  const [choice, setChoice] = useState<ThemeChoice>(stored);

  useEffect(() => {
    const apply = () => {
      document.documentElement.dataset.theme = choice === 'auto' ? (systemDark() ? 'dark' : 'light') : choice;
    };
    apply();
    try {
      if (choice === 'auto') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, choice);
    } catch {
      // Storage blocked: the switch still works for this visit.
    }
    if (choice !== 'auto') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [choice]);

  return [choice, setChoice];
}
