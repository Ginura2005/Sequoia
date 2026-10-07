import React, { useState } from 'react';
import { StudentProfile } from '../models/types';

interface SavingsPageProps {
  student: StudentProfile;
  onBack: () => void;
}

export const SavingsPage: React.FC<SavingsPageProps> = ({
  student,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Sequoia Scholastic Value Ledger',
        text: `My Sequoia Pass saved me LKR ${student.stats.monthlySavingsLkr.toLocaleString()} this month across Colombo study sanctuaries!`,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(
        `Sequoia Scholastic Value Ledger: LKR ${student.stats.monthlySavingsLkr.toLocaleString()} saved this month.`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Hero Header & Value Ledger */}
      <section className="text-center relative pt-2 pb-4">
        {/* Subtle Leaf Mark Watermark */}
        <div className="absolute top-0 right-4 pointer-events-none opacity-15">
          <div className="w-16 h-16">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
              <path
                d="M50 15C50 15 28 32 30 58C31.5 77 46 84 52 85C49 79 48 70 51 61C53.5 53 59 46 66 40C73 34 81 29 81 29C81 29 78 48 68 60C59.5 70 48 74 48 74C56 75 66 73 74 67C82 61 86 51 86 42C86 28 68 16 50 15Z"
                fill="#8B4637"
              />
            </svg>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant/50 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary mb-3">
          <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            account_balance
          </span>
          <span>Scholastic Value Ledger</span>
        </div>

        <h1 className="font-serif text-5xl font-normal text-on-surface tracking-tight mb-1">
          LKR {student.stats.monthlySavingsLkr.toLocaleString()}
        </h1>
        <p className="text-xs text-on-surface-variant mb-4">
          saved this month across all sanctuaries
        </p>

        {/* Soft Affirmation Clay Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-low border border-surface-container-highest text-primary shadow-sm">
          <span className="material-symbols-outlined text-[16px] text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
            verified
          </span>
          <span className="text-xs font-semibold text-on-surface">
            Your Sequoia Pass paid for itself this month.
          </span>
        </div>
      </section>

      {/* Question / Context Label */}
      <div className="flex items-center justify-between px-1">
        <h2 className="font-serif text-base text-tertiary italic">
          How much has my fellowship saved me?
        </h2>
        <span className="text-[10px] uppercase tracking-wider text-outline font-semibold">
          Oct Cycle
        </span>
      </div>

      {/* Breakdown Cards in Soft Matte Clay */}
      <div className="space-y-3">
        {/* Card 1: Desk Sessions */}
        <div className="clay-card rounded-2xl p-4 border border-outline-variant/30 space-y-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary border border-outline-variant/40">
                <span className="material-symbols-outlined text-[18px]">desk</span>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-on-surface">
                  Desk Sessions &amp; Focus Carrels
                </h3>
                <p className="text-[11px] text-on-surface-variant">
                  {student.stats.monthlyHoursFocused} hours logged in sanctuary quiet zones
                </p>
              </div>
            </div>
            <span className="font-serif text-base font-semibold text-primary">
              LKR 1,420
            </span>
          </div>
          <div className="pt-2 border-t border-surface-container-highest/60 flex items-center justify-between text-[11px] text-outline">
            <span>Member rate vs standard walk-in</span>
            <span className="text-secondary font-semibold">Saved 52%</span>
          </div>
        </div>

        {/* Card 2: Roastery Perks */}
        <div className="clay-card rounded-2xl p-4 border border-outline-variant/30 space-y-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary border border-outline-variant/40">
                <span className="material-symbols-outlined text-[18px]">coffee</span>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-on-surface">
                  Collegiate Roastery &amp; Tea Perks
                </h3>
                <p className="text-[11px] text-on-surface-variant">
                  8 daily pour-overs claimed during sessions
                </p>
              </div>
            </div>
            <span className="font-serif text-base font-semibold text-primary">
              LKR 2,280
            </span>
          </div>
          <div className="pt-2 border-t border-surface-container-highest/60 flex items-center justify-between text-[11px] text-outline">
            <span>Complimentary member pour-overs</span>
            <span className="text-secondary font-semibold">100% Free</span>
          </div>
        </div>

        {/* Card 3: Archival Printing */}
        <div className="clay-card rounded-2xl p-4 border border-outline-variant/30 space-y-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-primary border border-outline-variant/40">
                <span className="material-symbols-outlined text-[18px]">print</span>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-on-surface">
                  Archival Printing &amp; Binding
                </h3>
                <p className="text-[11px] text-on-surface-variant">
                  32 cotton rag thesis draft pages
                </p>
              </div>
            </div>
            <span className="font-serif text-base font-semibold text-primary">
              LKR 640
            </span>
          </div>
          <div className="pt-2 border-t border-surface-container-highest/60 flex items-center justify-between text-[11px] text-outline">
            <span>Free weekly print quota</span>
            <span className="text-secondary font-semibold">Complimentary</span>
          </div>
        </div>
      </div>

      {/* Share / Export Action */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleShare}
          className="w-full py-3.5 px-4 rounded-full bg-surface-container-high text-on-surface text-xs font-semibold shadow-sm flex items-center justify-center gap-2 hover:bg-surface-container-highest active:scale-95 transition-all border border-outline-variant/40"
        >
          <span className="material-symbols-outlined text-[18px] text-primary">share</span>
          <span>{copied ? 'Ledger copied to clipboard!' : 'Share Scholastic Ledger'}</span>
        </button>
      </div>
    </div>
  );
};
