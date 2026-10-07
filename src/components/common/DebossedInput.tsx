import React from 'react';

interface DebossedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: string;
  onFilterClick?: () => void;
  showFilterBtn?: boolean;
}

export const DebossedInput: React.FC<DebossedInputProps> = ({
  icon = 'search',
  onFilterClick,
  showFilterBtn = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`relative flex items-center w-full px-4 py-3 bg-surface-container rounded-xl clay-well transition-all focus-within:ring-2 focus-within:ring-primary/25 ${className}`}
    >
      {icon && (
        <span className="material-symbols-outlined text-[20px] text-outline mr-2.5 select-none flex-shrink-0">
          {icon}
        </span>
      )}
      <input
        className="w-full bg-transparent font-sans text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none"
        {...props}
      />
      {showFilterBtn && (
        <button
          type="button"
          onClick={onFilterClick}
          aria-label="Filter options"
          className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-outline hover:text-on-surface transition-colors shadow-sm ml-2 active:scale-95 flex-shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">tune</span>
        </button>
      )}
    </div>
  );
};
