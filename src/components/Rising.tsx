import React from 'react';

export function Rising({ text }: { text: string }) {
  return (
    <span className="rising">
      <svg viewBox="0 0 32 16" width="32" height="16" aria-hidden="true">
        <defs>
          <linearGradient id="rise-line" x1="0" x2="1">
            <stop offset="0" stopColor="var(--acc)" stopOpacity="0" />
            <stop offset=".5" stopColor="var(--acc)" />
            <stop offset="1" stopColor="var(--acc)" stopOpacity="0" />
          </linearGradient>
          <clipPath id="rise-sky">
            <rect width="32" height="14.6" />
          </clipPath>
        </defs>
        <g clipPath="url(#rise-sky)">
          <circle className="orb" cx="16" cy="15" r="6" />
        </g>
        <rect y="14.6" width="32" height="1.2" fill="url(#rise-line)" />
      </svg>
      <span>{text}</span>
    </span>
  );
}
