import React from 'react';

export type RootTab = 'home' | 'spaces' | 'pass' | 'profile';

interface BottomNavigationProps {
  activeTab: RootTab;
  onTabChange: (tab: RootTab) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange,
}) => {
  const tabs = [
    {
      id: 'home' as RootTab,
      label: 'Home',
      icon: 'local_library',
    },
    {
      id: 'spaces' as RootTab,
      label: 'Spaces',
      icon: 'chair',
    },
    {
      id: 'pass' as RootTab,
      label: 'Pass',
      icon: 'badge',
    },
    {
      id: 'profile' as RootTab,
      label: 'Profile',
      icon: 'person',
    },
  ];

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 max-w-md mx-auto pb-safe bg-surface/92 backdrop-blur-xl border-t border-x border-surface-container-highest/60 shadow-[0_-2px_12px_rgba(52,38,32,0.05)] transition-all"
      role="navigation"
      aria-label="Primary mobile navigation"
    >
      <div className="w-full flex items-center justify-around h-16 px-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-w-[56px] min-h-[46px] px-3.5 py-1.5 rounded-full transition-all duration-200 select-none cursor-pointer ${
                isActive
                  ? 'bg-primary-container text-on-primary shadow-[0_2px_8px_rgba(139,70,55,0.28)] -translate-y-0.5 scale-105'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50 active:scale-95'
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px] transition-transform"
                style={{
                  fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                }}
              >
                {tab.icon}
              </span>
              <span className="text-[11px] font-medium tracking-tight mt-0.5 leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
