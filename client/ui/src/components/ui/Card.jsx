import React from 'react';

export function Card({ interactive = false, className = '', children, ...rest }) {
  return (
    <div
      className={`${interactive ? 'qnex-card-interactive' : 'qnex-card'} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
