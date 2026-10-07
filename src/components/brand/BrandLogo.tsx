import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  centered?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
  centered = false,
  className = '',
}) => {
  const isLg = size === 'lg';
  const isSm = size === 'sm';

  return (
    <div className={`flex flex-col ${centered ? 'items-center text-center' : 'items-start'} ${className}`}>
      <div className="flex items-center gap-2">
        {/* Botanical Terracotta Leaf Mark */}
        <div
          className={`flex items-center justify-center ${
            isLg ? 'w-10 h-10' : isSm ? 'w-6 h-6' : 'w-8 h-8'
          }`}
        >
          <img
            src="/assets/brand/sequoia-leaf.png"
            alt="Sequoia Leaf Emblem"
            className="w-full h-full object-contain filter drop-shadow-[0_2px_4px_rgba(52,38,32,0.08)]"
          />
        </div>

        <div className="flex flex-col leading-none">
          <span
            className={`font-serif tracking-tight text-primary font-medium ${
              isLg ? 'text-3xl' : isSm ? 'text-lg' : 'text-xl'
            }`}
          >
            SEQUOIA
          </span>
          <span className="text-[9px] uppercase tracking-[0.2em] text-on-surface-variant/70 font-semibold mt-0.5">
            Study Network
          </span>
        </div>
      </div>

      {showTagline && (
        <span className="text-xs uppercase tracking-widest text-on-surface-variant/60 font-medium mt-1">
          Study. Save. Grow.
        </span>
      )}
    </div>
  );
};
