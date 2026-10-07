import React from 'react';

interface FilterPillProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  icon?: string;
  count?: number;
  className?: string;
}

export const FilterPill: React.FC<FilterPillProps> = ({
  label,
  isActive,
  onClick,
  icon,
  count,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all select-none active:scale-95 ${
        isActive
          ? 'clay-pill-active'
          : 'clay-pill text-on-surface-variant hover:text-on-surface'
      } ${className}`}
    >
      {isActive && (
        <span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed shadow-[0_0_4px_rgba(217,231,203,0.8)] animate-pulse" />
      )}
      {icon && (
        <span className={`material-symbols-outlined text-[15px] ${isActive ? 'text-white' : 'text-outline'}`}>
          {icon}
        </span>
      )}
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
            isActive ? 'bg-white/20 text-white' : 'bg-surface-container text-outline'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
};
