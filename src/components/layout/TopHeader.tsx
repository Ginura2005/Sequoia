import React from 'react';
import { BrandLogo } from '../brand/BrandLogo';

interface TopHeaderProps {
  currentTab: string;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  onProfileClick?: () => void;
  rightAction?: React.ReactNode;
  userName?: string;
  isAuthenticated?: boolean;
  onAuthClick?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentTab,
  title,
  showBack = false,
  onBack,
  onProfileClick,
  rightAction,
  userName,
  isAuthenticated = false,
  onAuthClick,
}) => {
  return (
    <header className="fixed top-0 inset-x-0 z-40 max-w-md mx-auto pt-safe bg-surface/90 backdrop-blur-xl border-b border-x border-surface-container-highest/40 shadow-[0_1px_8px_rgba(52,38,32,0.03)] transition-all">
      <div className="w-full h-16 px-4 flex items-center justify-between">
        {showBack ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go Back"
              className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container-low transition-all active:scale-95 cursor-pointer"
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
          ) : !isAuthenticated && onAuthClick ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onAuthClick}
                className="px-2.5 py-1 rounded-full bg-primary-fixed/40 hover:bg-primary-fixed text-primary text-[11px] font-semibold tracking-wider uppercase border border-primary/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[13px]">login</span>
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={onProfileClick}
                aria-label="Open Scholar Profile"
                className="w-8 h-8 rounded-full overflow-hidden bg-surface-container flex items-center justify-center border border-outline-variant/30 text-xs font-serif font-bold text-primary hover:scale-105 transition-transform"
              >
                M
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Student Profile"
              className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-surface-container/60 transition-colors group cursor-pointer"
            >
              <span className="text-xs font-medium text-on-surface-variant capitalize hidden sm:inline">
                {currentTab}
              </span>
              <div className="relative w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_2px_6px_rgba(52,38,32,0.08)] border border-surface-container-highest/60 group-hover:scale-105 transition-transform bg-primary text-white flex items-center justify-center font-serif text-xs font-semibold">
                {userName ? userName.charAt(0).toUpperCase() : 'M'}
                <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-secondary border border-white" />
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
