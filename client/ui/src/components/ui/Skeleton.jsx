import React from 'react';

export function Skeleton({ className = '' }) {
  return <div className={`qnex-shimmer rounded-lg ${className}`.trim()} aria-hidden="true" />;
}
