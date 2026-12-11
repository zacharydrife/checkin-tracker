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
  home: 'M3.5 9.5L10 4l6.5 5.5M5.5 8v8h9V8',
  grid: 'M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z',
  users: 'M7.5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 17a5 5 0 0 1 10 0M13 3.3a3 3 0 0 1 0 5.4M15 12a5 5 0 0 1 2.5 5',
  key: 'M12.5 3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM9.3 10.7L3 17M5 15l2 2M6.5 13.5l2 2',
  receipt: 'M5 2.5h10v15l-2-1.3-1.7 1.3L10 16.2l-1.3 1.3L7 16.2 5 17.5zM7.5 7h5M7.5 10h5',
  search: 'M8.5 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM12.5 12.5L17 17',
  settings: 'M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM10 2v2.5M10 15.5V18M2 10h2.5M15.5 10H18M4.3 4.3l1.8 1.8M13.9 13.9l1.8 1.8M4.3 15.7l1.8-1.8M13.9 6.1l1.8-1.8',
  list: 'M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01',
  chevron: 'M8 4l6 6-6 6',
  calendar: 'M3.5 5h13v11.5h-13zM3.5 8.5h13M7 3v4M13 3v4',
  pen: 'M13.5 3.5l3 3L7 16H4v-3z',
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
