import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'clay' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  iconRight,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all select-none rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]';

  const variantStyles = {
    primary:
      'bg-primary-container text-on-primary shadow-[0_4px_14px_rgba(139,70,55,0.25),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-primary active:bg-primary active:shadow-[0_2px_6px_rgba(139,70,55,0.3),inset_0_2px_4px_rgba(0,0,0,0.15)]',
    secondary:
      'bg-secondary text-on-secondary shadow-[0_4px_14px_rgba(85,98,76,0.25),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-[#47533f] active:bg-[#47533f] active:shadow-[0_2px_6px_rgba(85,98,76,0.3),inset_0_2px_4px_rgba(0,0,0,0.15)]',
    clay:
      'bg-surface-container-low text-on-surface shadow-[0_2px_6px_rgba(52,38,32,0.04),inset_0_1.5px_0_rgba(255,255,255,0.7)] hover:bg-surface-container active:bg-surface-container-high',
    ghost:
      'bg-transparent text-on-surface hover:bg-surface-container/60 active:bg-surface-container',
  };

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-1.5 gap-1.5 min-h-[34px]',
    md: 'text-sm px-5 py-2.5 gap-2 min-h-[44px]',
    lg: 'text-base px-6 py-3.5 gap-2.5 min-h-[52px]',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
      {iconRight && <span className="flex-shrink-0">{iconRight}</span>}
    </button>
  );
};
