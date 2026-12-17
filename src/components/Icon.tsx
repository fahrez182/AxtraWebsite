import React from 'react';

// AxtraIcons: 24-unit paths, 1.75 stroke with round ends and joins.
const ICONS: Record<string, string[]> = {
  phone: [
    'M9.5 2.5h5A2.5 2.5 0 0 1 17 5v14a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 19V5a2.5 2.5 0 0 1 2.5-2.5z',
    'M10.5 18.5h3',
  ],
  usb: [
    'M9.5 3v4M14.5 3v4',
    'M9 7h6a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z',
    'M12 14v2.5a3.5 3.5 0 0 0 3.5 3.5H21',
    'M18.5 17.5L21 20l-2.5 2.5',
  ],
  usbPlug: [
    'M9 3.5h6v6.5H9z',
    'M11 6h.01M13 6h.01',
    'M9 10h6a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 15v-3.5A1.5 1.5 0 0 1 9 10z',
    'M12 16.5V21',
  ],
  tune: [
    'M4 6h9',
    'M17 6h3',
    'M15 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M4 12h3',
    'M11 12h9',
    'M9 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M4 18h11',
    'M19 18h1',
    'M17 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
  ],
  headset: [
    'M4 14v-2a8 8 0 0 1 16 0v2',
    'M4.5 14h2a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-1A1.5 1.5 0 0 1 3 18.5v-3A1.5 1.5 0 0 1 4.5 14z',
    'M17.5 14h2a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5v-3a1.5 1.5 0 0 1 1.5-1.5z',
  ],
  speaker: [
    'M5 9h3l5-4v14l-5-4H5z',
    'M16.5 9.5a3.5 3.5 0 0 1 0 5',
    'M19 7a7 7 0 0 1 0 10',
  ],
  tv: [
    'M4.5 5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
    'M8.5 21h7',
  ],
  focus: [
    'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z',
    'M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
  ],
  shuffle: [
    'M18 4l3 3-3 3',
    'M18 20l3-3-3-3',
    'M3 7h3a5 5 0 0 1 5 5a5 5 0 0 0 5 5h5',
    'M21 7h-5a5 5 0 0 0-3 1',
    'M9 16a5 5 0 0 1-3 1H3',
  ],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  info: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  clock: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 7.5V12l3 2'],
  eye: [
    'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z',
    'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  ],
  globe: [
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z',
    'M3.6 9h16.8M3.6 15h16.8',
    'M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18',
  ],
  download: ['M12 4v11', 'M7.5 11.5L12 16l4.5-4.5', 'M5 19.5h14'],
  chevronDown: ['M6 9l6 6 6-6'],
  chevronLeft: ['M15 18l-6-6 6-6'],
  chevronRight: ['M9 18l6-6-6-6'],
  arrowUpRight: ['M7 17L17 7', 'M9 7h8v8'],
  arrowLeft: ['M19 12H5', 'M11 6l-6 6 6 6'],
  refresh: [
    'M20 11a8 8 0 1 0 2 5.3',
    'M20 4v7h-7',
  ],
  home: [
    'M3.5 10.5L12 3.5l8.5 7',
    'M6 9.5V20h12V9.5',
    'M10 20v-5.5h4V20',
  ],
  search: [
    'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z',
    'M20 20l-3.8-3.8',
  ],
  star: [
    'M12 3.5l2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8L12 3.5z',
  ],
  puzzle: [
    'M8 4h5v2.5a2 2 0 1 0 3 1.73V13h2.5a2 2 0 1 1 0 4H16v3H8v-2.5a2 2 0 1 1-3-1.73V11H2.5a2 2 0 1 1 0-4H8V4z',
  ],
  playStore: [
    'M5 4.2a1.2 1.2 0 0 1 1.8-.95l13.2 7.8a1.1 1.1 0 0 1 0 1.9l-13.2 7.8A1.2 1.2 0 0 1 5 19.8V4.2z',
    'M5.5 4.5l10.2 10.2',
    'M5.5 19.5l10.2-10.2',
  ],
};

export function VerifiedBadge({ label, size = 15 }: { label: string; size?: number }) {
  return (
    <span className="plugin-verified-icon" title={label} aria-label={label} role="img">
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
          fill="currentColor"
        />
        <path
          d="M9 12.2l2 2 4.2-4.4"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

export function Icon({ name, size = 20, className }: IconProps) {
  const paths = ICONS[name] ?? [];
  return (
    <svg
      className={className ? `ico ${className}` : 'ico'}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d, idx) => (
        <path key={idx} d={d} />
      ))}
    </svg>
  );
}
