import { useEffect, useState } from 'react';

const TOKENS = ['--chart-value', '--chart-avg', '--series-1', '--series-2', '--series-3', '--series-4', '--series-5', '--series-6', '--grid', '--axis', '--marker', '--surface'] as const;

export type ChartColors = Record<(typeof TOKENS)[number], string>;

function read(): ChartColors {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(TOKENS.map((t) => [t, css.getPropertyValue(t).trim()])) as ChartColors;
}

/** Chart colors come from CSS tokens so light and dark mode each use their own validated steps. */
export function useChartColors(): ChartColors {
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setColors(read());
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return colors;
}

export const seriesColor = (c: ChartColors, i: number) =>
  c[(['--series-1', '--series-2', '--series-3', '--series-4', '--series-5', '--series-6'] as const)[i % 6]];
