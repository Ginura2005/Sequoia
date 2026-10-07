import React from 'react';
import { BrandLogo } from '../brand/BrandLogo';

interface TopHeaderProps {
  currentTab: string;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  onProfileClick?: () => void;
  rightAction?: React.ReactNode;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentTab,
  title,
  showBack = false,
  onBack,
  onProfileClick,
  rightAction,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-40 pt-safe bg-surface/90 backdrop-blur-xl border-b border-surface-container-highest/40 shadow-[0_1px_8px_rgba(52,38,32,0.03)] transition-all">
      <div className="max-w-md mx-auto h-16 px-4 flex items-center justify-between">
        {showBack ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go Back"
              className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container-low transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]">
                arrow_back_ios_new
              </span>
            </button>
            <h1 className="font-serif text-xl tracking-tight text-on-surface font-medium truncate max-w-[220px]">
              {title || 'Sequoia'}
            </h1>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <BrandLogo size="sm" />
          </div>
        )}

        <div className="flex items-center gap-2">
          {rightAction ? (
            rightAction
          ) : (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Maya Senanayake Profile"
              className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-surface-container/60 transition-colors group"
            >
              <span className="text-xs font-medium text-on-surface-variant capitalize hidden sm:inline">
                {currentTab}
              </span>
              <div className="w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_2px_6px_rgba(52,38,32,0.08)] border border-surface-container-highest/60 group-hover:scale-105 transition-transform">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
                  alt="Maya Senanayake"
                  className="w-full h-full object-cover"
                />
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
