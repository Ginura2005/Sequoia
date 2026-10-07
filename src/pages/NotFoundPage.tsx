import React from 'react';

interface NotFoundPageProps {
  onBackToHome: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onBackToHome }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-4 py-16 space-y-4">
      {/* 404 Visual Well */}
      <div className="w-20 h-20 rounded-full bg-surface-container-low shadow-inner border border-surface-container-highest/60 flex items-center justify-center p-3">
        <span className="font-serif text-3xl font-bold text-primary">404</span>
      </div>

      <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">
        Uncharted Corridor
      </span>

      <h1 className="font-serif text-3xl font-semibold text-on-surface tracking-tight">
        Sanctuary Not Found
      </h1>

      <p className="text-xs text-on-surface-variant max-w-[260px] leading-relaxed">
        This alcove or page does not exist in the current collegiate registry. Let us return you to certified spaces.
      </p>

      <button
        type="button"
        onClick={onBackToHome}
        className="mt-4 px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-md active:scale-[0.98] transition-all cursor-pointer"
      >
        Return to Study Sanctuaries
      </button>
    </div>
  );
};
