import React, { useState } from 'react';
import { StudentProfile, Booking } from '../models/types';

interface ProfilePageProps {
  student: StudentProfile;
  activeBooking?: Booking;
  onNavigateToPass: () => void;
  onNavigateToBenefits: () => void;
  onNavigateToSavings: () => void;
  onNavigateToRewards: () => void;
  onViewBooking: (bookingId: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  student,
  activeBooking,
  onNavigateToPass,
  onNavigateToBenefits,
  onNavigateToSavings,
  onNavigateToRewards,
  onViewBooking,
}) => {
  const [showPledgeModal, setShowPledgeModal] = useState(false);

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Scholar Identity Card */}
      <div className="relative bg-surface-container rounded-2xl p-5 shadow-[0_8px_24px_-4px_rgba(52,38,32,0.08),0_2px_6px_-1px_rgba(52,38,32,0.04),inset_0_1.5px_0_0_rgba(255,255,255,0.7),inset_0_-1px_2px_0_rgba(52,38,32,0.05)] border border-outline-variant/30 overflow-hidden">
        <div className="flex items-start justify-between relative z-10">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-surface-container-lowest flex items-center justify-center p-2 shadow-md border border-outline-variant/30">
              <div className="w-10 h-10">
                <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
                  <path
                    d="M50 15C50 15 28 32 30 58C31.5 77 46 84 52 85C49 79 48 70 51 61C53.5 53 59 46 66 40C73 34 81 29 81 29C81 29 78 48 68 60C59.5 70 48 74 48 74C56 75 66 73 74 67C82 61 86 51 86 42C86 28 68 16 50 15Z"
                    fill="#8B4637"
                  />
                </svg>
              </div>
            </div>
            <span
              className="absolute -bottom-1 -right-1 w-5 h-5 bg-secondary rounded-full flex items-center justify-center shadow-md text-white text-[11px]"
              title="Verified Student Identity"
            >
              ✓
            </span>
          </div>

          <button
            type="button"
            onClick={onNavigateToPass}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface shadow-sm border border-outline-variant/40 hover:bg-white active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">qr_code_2</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              Pass
            </span>
          </button>
        </div>

        <div className="mt-3.5 space-y-0.5 relative z-10">
          <h1 className="font-serif text-2xl font-semibold text-on-surface tracking-tight">
            {student.name}
          </h1>
          <p className="text-xs text-on-surface-variant">{student.university} · Undergraduate</p>
        </div>

        <div className="mt-3 pt-2 flex items-center gap-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/80 text-on-secondary-container text-xs font-semibold shadow-sm border border-secondary/20">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <span>Sequoia Plus Member · Active</span>
          </div>
        </div>
      </div>

      {/* Bento Stats Grid */}
      <div className="grid grid-cols-3 gap-2">
        <div
          onClick={onNavigateToSavings}
          className="flex flex-col items-center justify-center py-3.5 px-2 bg-surface-container rounded-2xl text-center shadow-sm border border-outline-variant/30 cursor-pointer hover:bg-surface-container-high transition-colors"
        >
          <span className="font-serif text-xl font-semibold text-primary leading-tight">
            {student.stats.monthlyHoursFocused}h
          </span>
          <span className="text-[10px] text-on-surface-variant mt-0.5 font-medium">Focused</span>
        </div>

        <div
          onClick={onNavigateToSavings}
          className="flex flex-col items-center justify-center py-3.5 px-2 bg-surface-container rounded-2xl text-center shadow-sm border border-outline-variant/30 cursor-pointer hover:bg-surface-container-high transition-colors"
        >
          <span className="font-serif text-xl font-semibold text-primary leading-tight">
            {student.stats.monthlySavingsLkr.toLocaleString()}
          </span>
          <span className="text-[10px] text-on-surface-variant mt-0.5 font-medium">LKR Saved</span>
        </div>

        <div
          onClick={onNavigateToRewards}
          className="flex flex-col items-center justify-center py-3.5 px-2 bg-surface-container rounded-2xl text-center shadow-sm border border-outline-variant/30 cursor-pointer hover:bg-surface-container-high transition-colors"
        >
          <span className="font-serif text-xl font-semibold text-primary leading-tight">
            {student.stats.totalPoints}
          </span>
          <span className="text-[10px] text-on-surface-variant mt-0.5 font-medium">Points</span>
        </div>
      </div>

      {/* Navigation Options List */}
      <div className="flex flex-col bg-surface-container rounded-2xl p-1 shadow-sm border border-outline-variant/30">
        <button
          type="button"
          onClick={onNavigateToPass}
          className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">badge</span>
            </div>
            <span className="text-xs font-semibold text-on-surface">Sequoia Pass &amp; Digital ID</span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-outline">chevron_right</span>
        </button>

        <div className="mx-4 h-px bg-outline-variant/30" />

        <button
          type="button"
          onClick={() => activeBooking && onViewBooking(activeBooking.id)}
          className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">event_seat</span>
            </div>
            <span className="text-xs font-semibold text-on-surface">Active &amp; Past Bookings</span>
          </div>
          <div className="flex items-center gap-2">
            {activeBooking && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
            <span className="material-symbols-outlined text-[18px] text-outline">chevron_right</span>
          </div>
        </button>

        <div className="mx-4 h-px bg-outline-variant/30" />

        <button
          type="button"
          onClick={onNavigateToBenefits}
          className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-secondary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">local_cafe</span>
            </div>
            <span className="text-xs font-semibold text-on-surface">Student Benefits &amp; Concessions</span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-outline">chevron_right</span>
        </button>

        <div className="mx-4 h-px bg-outline-variant/30" />

        <button
          type="button"
          onClick={onNavigateToSavings}
          className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">savings</span>
            </div>
            <span className="text-xs font-semibold text-on-surface">Acoustic &amp; Study Savings History</span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-outline">chevron_right</span>
        </button>
      </div>

      {/* Quiet Hours Pledge Protocol Banner */}
      <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-secondary shadow-sm">
            <span className="material-symbols-outlined text-[18px]">local_library</span>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-on-surface">Quiet Hours Pledge</h4>
            <p className="text-[11px] text-outline">Archival silence protocol active</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowPledgeModal(true)}
          className="px-3 py-1 rounded-full bg-surface-container-highest text-on-surface text-xs font-semibold shadow-sm hover:bg-white active:scale-95 transition-all border border-outline-variant/40"
        >
          View Code
        </button>
      </div>

      {/* Quiet Hours Pledge Modal */}
      {showPledgeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xs p-5 rounded-2xl bg-surface shadow-2xl border border-surface-container-highest space-y-3 text-center">
            <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[24px]">verified</span>
            </div>
            <h3 className="font-serif text-xl font-semibold text-on-surface">
              The Sequoia Fellowship Pledge
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed text-left">
              1. <strong>Archival Silence</strong>: Maintain whispered consultations in collab zones, absolute quiet in solo carrels (&lt;38 dB).<br />
              2. <strong>Civic Respect</strong>: Grounded charging cords kept tidy; leave seats pristine for fellow scholars.<br />
              3. <strong>Community Fellowship</strong>: Respectful access for all undergraduates, researchers, and examinees.
            </p>
            <button
              type="button"
              onClick={() => setShowPledgeModal(false)}
              className="w-full py-2.5 rounded-full bg-primary text-xs font-semibold text-on-primary hover:bg-primary-container shadow-sm mt-2"
            >
              Affirm Pledge
            </button>
          </div>
        </div>
      )}

      {/* Footer Chapter Info */}
      <div className="text-center pt-2 text-[10px] text-outline opacity-80 space-y-0.5">
        <p className="uppercase tracking-widest font-semibold">
          SEQUOIA V2.4 · CINNAMON GARDENS CHAPTER
        </p>
        <p>Preserving collegiate contemplative study since 2021</p>
      </div>
    </div>
  );
};
