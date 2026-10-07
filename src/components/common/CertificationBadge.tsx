import React from 'react';
import { CertificationLevel } from '../../models/types';

interface CertificationBadgeProps {
  level: CertificationLevel;
  size?: 'sm' | 'md';
  className?: string;
}

export const CertificationBadge: React.FC<CertificationBadgeProps> = ({
  level,
  size = 'md',
  className = '',
}) => {
  const isSm = size === 'sm';

  const config = {
    VERIFIED: {
      label: 'SEQUOIA VERIFIED',
      bg: 'bg-secondary-container/80 text-on-secondary-container border-secondary/20',
      icon: 'verified',
      iconColor: 'text-secondary',
    },
    PLUS: {
      label: 'SEQUOIA PLUS',
      bg: 'bg-secondary-container/90 text-on-secondary-container border-secondary/30',
      icon: 'verified_user',
      iconColor: 'text-secondary',
    },
    HUB: {
      label: 'SEQUOIA HUB',
      bg: 'bg-secondary text-on-secondary border-secondary/40 shadow-[0_2px_8px_rgba(85,98,76,0.3)]',
      icon: 'local_library',
      iconColor: 'text-secondary-fixed',
    },
  }[level];

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] ${
        config.bg
      } ${isSm ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'} font-semibold tracking-wider uppercase select-none ${className}`}
    >
      <span
        className={`material-symbols-outlined ${config.iconColor} ${
          isSm ? 'text-[12px]' : 'text-[14px]'
        }`}
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        {config.icon}
      </span>
      <span>{config.label}</span>
    </div>
  );
};
