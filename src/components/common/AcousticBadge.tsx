import React from 'react';

interface AcousticBadgeProps {
  decibels: number;
  label?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const AcousticBadge: React.FC<AcousticBadgeProps> = ({
  decibels,
  label = 'Audited quiet',
  className = '',
  size = 'md',
}) => {
  return (
    <div className={`flex flex-col items-end ${className}`}>
      <span
        className={`font-semibold text-primary bg-surface-container-high rounded-lg border border-outline-variant/40 shadow-sm ${
          size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
        }`}
      >
        {decibels.toFixed(1)} dB
      </span>
      {label && (
        <span className="text-[10px] text-outline font-medium mt-0.5 tracking-tight">
          {label}
        </span>
      )}
    </div>
  );
};
