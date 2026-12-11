// A few line icons, drawn on a 20px grid. Decorative unless given a label.
const PATHS = {
  lock: 'M6 9V6.5a4 4 0 0 1 8 0V9M4.5 9h11v8h-11z',
  check: 'M4 10.5l4 4 8-9',
  flag: 'M5 17V3.5M5 4h9l-2 3.5 2 3.5H5',
  clipboard: 'M7 3.5h6v2H7zM5 4.5h-.5v13h11v-13H15M7.5 10h5M7.5 13h5',
  clock: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6.5V10l2.5 2',
  phone: 'M6 3h3l1.5 4-2 1.2a8 8 0 0 0 3.3 3.3L13 9.5l4 1.5v3a2 2 0 0 1-2 2A12 12 0 0 1 4 5a2 2 0 0 1 2-2z',
  back: 'M12 4l-6 6 6 6',
  printer: 'M6 8V3h8v5M6 14H4V8h12v6h-2M6 12h8v5H6z',
  plus: 'M10 4v12M4 10h12',
  close: 'M5 5l10 10M15 5L5 15',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      className="icon"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
