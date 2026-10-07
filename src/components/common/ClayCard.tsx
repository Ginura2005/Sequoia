import React from 'react';

interface ClayCardProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: 1 | 2;
  bgWhite?: boolean;
  interactive?: boolean;
  children: React.ReactNode;
}

export const ClayCard: React.FC<ClayCardProps> = ({
  level = 1,
  bgWhite = false,
  interactive = false,
  className = '',
  children,
  ...props
}) => {
  const levelStyles =
    level === 1
      ? bgWhite
        ? 'clay-card-white'
        : 'clay-card'
      : 'clay-surface';

  const interactiveStyles = interactive
    ? 'transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
    : '';

  return (
    <div
      className={`${levelStyles} ${interactiveStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
