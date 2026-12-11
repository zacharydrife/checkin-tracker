import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'checkin-poc:theme';

function stored(): Theme {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Light by default; the viewer's choice is remembered in this browser only. */
export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme>(stored);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Storage blocked: the switch still works for this visit.
    }
  }, [theme]);
  return [theme, setTheme];
}
