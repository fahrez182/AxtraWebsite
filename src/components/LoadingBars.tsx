import React from 'react';

interface LoadingBarsProps {
  size?: 'sm' | 'md';
  className?: string;
}

export function LoadingBars({ size = 'md', className }: LoadingBarsProps) {
  const cls = [
    'loading-bars',
    size === 'sm' ? 'sm' : null,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={cls} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
