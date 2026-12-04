const icons = {
  bracket: <><path d="M3 4h5v6H3zM3 14h5v6H3zM16 9h5v6h-5z"/><path d="M8 7h4v10H8m4-5h4"/></>,
  double: <><path d="M3 4h5v5H3zM3 15h5v5H3zM16 9h5v6h-5z"/><path d="M8 6.5h4v11H8m4-5.5h4"/><path d="M16 4h5m-5 16h5"/></>,
  groups: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  trophy: <><path d="M8 21h8m-4-4v4M7 4h10v7a5 5 0 0 1-10 0V4ZM7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-15a3 3 0 0 1 0 6m5 9v-2a4 4 0 0 0-3-3.9"/></>,
  settings: <><path d="M5 3v18M12 3v18M19 3v18"/><path d="M2 8h6m1 8h6m1-8h6" strokeWidth="2.5"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  edit: <><path d="m15 5 4 4M4 20l4-.8L20 7a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/></>,
}

export type IconName = keyof typeof icons

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}
