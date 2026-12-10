// Device icons, drawn as line art in a 24x24 box.
const shapes = {
  laptop: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2 19h20" />
    </>
  ),
  desktop: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M9 20h6M12 16v4" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  tv: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="1.5" />
      <path d="M8 3l4 4 4-4" />
    </>
  ),
  printer: (
    <>
      <path d="M7 8V3h10v5" />
      <rect x="3" y="8" width="18" height="9" rx="1.5" />
      <path d="M7 14h10v7H7z" />
    </>
  ),
  switch: (
    <>
      <rect x="2" y="8" width="20" height="8" rx="1.5" />
      <path d="M6 12h.01M10 12h.01M14 12h.01M18 12h.01" strokeWidth="2.6" />
    </>
  ),
  router: (
    <>
      <rect x="3" y="13" width="18" height="7" rx="1.5" />
      <path d="M7 16.5h.01M11 16.5h.01M17 13V8M13.5 7a5 5 0 017 0M15.5 9.2a2.2 2.2 0 013 0" />
    </>
  ),
  cgnat: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="1.5" />
      <path d="M8 8h8l-2.5-2.5M16 14H8l2.5 2.5" />
    </>
  ),
  server: (
    <>
      <rect x="4" y="3" width="16" height="8" rx="1.5" />
      <rect x="4" y="13" width="16" height="8" rx="1.5" />
      <path d="M8 7h.01M8 17h.01" strokeWidth="2.6" />
    </>
  ),
  firewall: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M3.5 6.5L12 13l8.5-6.5" />
    </>
  ),
  dns: (
    <>
      <path d="M5 4.5A1.5 1.5 0 016.5 3H19v15H6.5A1.5 1.5 0 005 19.5z" />
      <path d="M5 19.5A1.5 1.5 0 006.5 21H19v-3M9 7h6M9 11h4" />
    </>
  ),
  folder: <path d="M3 6.5A1.5 1.5 0 014.5 5H9l2 2.5h8.5A1.5 1.5 0 0121 9v9a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18z" />,
  key: (
    <>
      <circle cx="8" cy="12" r="4.5" />
      <path d="M12.5 12H21M18 12v4M21 12v3" />
    </>
  ),
  ticket: (
    <>
      <path d="M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4z" />
      <path d="M15 7v10" strokeDasharray="2 2" />
    </>
  ),
  intruder: (
    <>
      <path d="M12 3L2.5 20h19z" />
      <path d="M12 10v4.5M12 17.3h.01" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  radar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 12l6.4-6.4M12 12h.01" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0115 0" />
    </>
  ),
  identity: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <circle cx="9" cy="10.5" r="2" />
      <path d="M6 15.5a3.2 3.2 0 016 0M15 10h3M15 14h3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="1.5" />
      <path d="M8 10.5V8a4 4 0 018 0v2.5M12 14.5v2" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M7 9l3 3-3 3M12.5 15.5H17" />
    </>
  ),
  remote: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M9 20h6M12 16v4M10 7.5l5 3.5-2.3.4-1.2 2z" />
    </>
  ),
  transport: <path d="M4 8h15l-4-4M20 16H5l4 4" />,
  ping: <path d="M3 12h4l2.5-7 5 14 2.5-7h4" />,
  inbox: (
    <>
      <path d="M3 13l3-8h12l3 8v6H3z" />
      <path d="M3 13h5l1.5 2.5h5L16 13h5" />
    </>
  ),
  tree: (
    <>
      <rect x="9" y="3" width="6" height="5" rx="1" />
      <rect x="3" y="16" width="6" height="5" rx="1" />
      <rect x="15" y="16" width="6" height="5" rx="1" />
      <path d="M12 8v4M6 16v-4h12v4" />
    </>
  ),
  wifi: <path d="M3 9a13 13 0 0118 0M6.5 12.5a8 8 0 0111 0M9.8 16a3.5 3.5 0 014.4 0M12 19.5h.01" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  gauge: (
    <>
      <path d="M4 18a9 9 0 1116 0z" />
      <path d="M12 15l4-5M7 14h.01M12 8h.01" />
    </>
  ),
  subnet: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="1.5" />
      <path d="M12 3v18M3 12h18" />
    </>
  ),
  ethernet: (
    <>
      <path d="M6 4h12v10h-3v3H9v-3H6z" />
      <path d="M9.5 7v3M12 7v3M14.5 7v3M12 17v3" />
    </>
  ),
  tunnel: (
    <>
      <path d="M3 20v-7a9 9 0 0118 0v7M3 20h18" />
      <path d="M8 20v-6a4 4 0 018 0v6" />
    </>
  ),
  certificate: (
    <>
      <rect x="3" y="4" width="18" height="11" rx="1.5" />
      <path d="M7 8h10M7 11h5" />
      <circle cx="16" cy="15" r="2.5" />
      <path d="M14.8 17.3L14 21l2-1 2 1-.8-3.7" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="5.5" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.5 5.5H14a3 3 0 010 6h-4a3 3 0 000 6h5.5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  waf: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" />
      <path d="M10 9.5L7.5 12l2.5 2.5M14 9.5l2.5 2.5-2.5 2.5" />
    </>
  ),
  proxy: (
    <>
      <rect x="8" y="6" width="8" height="12" rx="1.5" />
      <path d="M2 12h6M5 9l3 3-3 3M16 12h6M19 9l3 3-3 3" />
    </>
  ),
  logs: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h4.5" />
    </>
  ),
  bolt: <path d="M13 3L5 13.5h6L10 21l8-10.5h-6z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </>
  ),
  moon: <path d="M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6h.01" strokeWidth="2.2" />
    </>
  ),
  home: <path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5" />,
  play: <path d="M8 5l11 7-11 7z" fill="currentColor" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="3" />,
  prev: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  replay: <path d="M4 12a8 8 0 108-8 8.5 8.5 0 00-6 2.5L4 9M4 4v5h5" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  cross: <path d="M6 6l12 12M18 6L6 18" />,
  up: <path d="M5 15l7-7 7 7" />,
  down: <path d="M5 9l7 7 7-7" />,
}

export default function Icon({ name, className = 'size-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  )
}

// The app's own logo: three hops up a staircase, drawn on a 16-pixel grid.
export function Logo({ className = 'size-5' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="0.5" y="10.5" width="5" height="5" fill="#2a5cff" stroke="#000" />
      <rect x="5.5" y="5.5" width="5" height="5" fill="#16c060" stroke="#000" />
      <rect x="10.5" y="0.5" width="5" height="5" fill="#ff9a1a" stroke="#000" />
    </svg>
  )
}
