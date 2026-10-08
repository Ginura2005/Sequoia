import React from 'react';
import { TopHeader } from './TopHeader';
import { BottomNavigation, RootTab } from './BottomNavigation';

interface AppShellProps {
  currentTab: RootTab;
  onTabChange: (tab: RootTab) => void;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  hideNav?: boolean;
  rightAction?: React.ReactNode;
  userName?: string;
  isAuthenticated?: boolean;
  onAuthClick?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentTab,
  onTabChange,
  title,
  showBack = false,
  onBack,
  hideNav = false,
  rightAction,
  userName,
  isAuthenticated = false,
  onAuthClick,
  children,
}) => {
  return (
    <div className="min-h-screen w-full flex justify-center bg-[#f4ebe6]/50">
      {/* Mobile-First Frame (max-w-md, responsive container) */}
      <div className="relative w-full max-w-md min-h-screen bg-surface flex flex-col shadow-[0_0_40px_rgba(52,38,32,0.06)] border-x border-surface-container-highest/40 overflow-x-hidden">
        {/* Top Header */}
        <TopHeader
          currentTab={currentTab}
          title={title}
          showBack={showBack}
          onBack={onBack}
          onProfileClick={() => onTabChange('profile')}
          rightAction={rightAction}
          userName={userName}
          isAuthenticated={isAuthenticated}
          onAuthClick={onAuthClick}
        />

        {/* Main Content Area */}
        <main
          className={`flex-1 flex flex-col relative w-full pt-[calc(4rem+env(safe-area-inset-top,0px))] ${
            hideNav
              ? 'pb-safe'
              : currentTab === 'spaces'
              ? 'pb-0'
              : 'pb-24'
          }`}
        >
          {children}
        </main>

        {/* Bottom Navigation */}
        {!hideNav && (
          <BottomNavigation
            activeTab={currentTab}
            onTabChange={onTabChange}
          />
        )}
      </div>
    </div>
  );
};
