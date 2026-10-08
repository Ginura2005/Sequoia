import React, { useState } from 'react';
import { StudentProfile, Booking } from '../models/types';

interface ProfilePageProps {
  student: StudentProfile;
  activeBooking?: Booking;
  isAuthenticated?: boolean;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  onNavigateToPass: () => void;
  onNavigateToBenefits: () => void;
  onNavigateToSavings: () => void;
  onNavigateToRewards: () => void;
  onNavigateToPrivacy: () => void;
  onNavigateToFaq: () => void;
  onOpenFeedback: () => void;
  onViewBooking: (bookingId: string) => void;
  onNavigateToCafe?: () => void;
  onNavigateToAdmin?: () => void;
  onUpdateStudent?: (student: StudentProfile) => void;
  onShowToast?: (msg: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  student,
  activeBooking,
  isAuthenticated = false,
  onOpenAuth,
  onSignOut,
  onNavigateToPass,
  onNavigateToBenefits,
  onNavigateToSavings,
  onNavigateToRewards,
  onNavigateToPrivacy,
  onNavigateToFaq,
  onOpenFeedback,
  onViewBooking,
  onNavigateToCafe,
  onNavigateToAdmin,
  onUpdateStudent,
  onShowToast,
}) => {
  const [showPledgeModal, setShowPledgeModal] = useState(false);

  const handleAffirmPledge = () => {
    setShowPledgeModal(false);
    if (!student.pledgeAffirmedAt) {
      const updated: StudentProfile = {
        ...student,
        pledgeAffirmedAt: new Date().toISOString(),
        stats: {
          ...student.stats,
          totalPoints: student.stats.totalPoints + 15,
        },
      };
      onUpdateStudent?.(updated);
      onShowToast?.('Pledge affirmed! +15 Sequoia points awarded.');
    } else {
      onShowToast?.('Sanctuary fellowship pledge already affirmed.');
    }
  };

  const handleToggleSetting = async (key: keyof NonNullable<StudentProfile['settings']>) => {
    const currentSettings = student.settings || {
      liveMicMeter: true,
      hapticsEnabled: true,
      ambientAutoPlay: false,
      notificationsEnabled: false,
    };

    let newValue = !currentSettings[key];

    if (key === 'notificationsEnabled' && newValue) {
      if ('Notification' in window) {
        try {
          const perm = await Notification.requestPermission();
          if (perm === 'granted') {
            new Notification('Sequoia Sanctuary', {
              body: 'Sanctuary desk and acoustic notifications are enabled.',
              icon: '/assets/brand/sequoia-leaf.png',
            });
            onShowToast?.('Desktop notifications granted.');
          } else {
            onShowToast?.('Notification permission was declined.');
            newValue = false;
          }
        } catch {
          onShowToast?.('Notification API not supported on this device.');
          newValue = false;
        }
      } else {
        onShowToast?.('Notifications not supported on this browser.');
        newValue = false;
      }
    } else {
      onShowToast?.(`Preference updated.`);
    }

    const updated: StudentProfile = {
      ...student,
      settings: {
        ...currentSettings,
        [key]: newValue,
      },
    };
    onUpdateStudent?.(updated);
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Scholar Identity Card */}
      <div className="relative bg-surface-container rounded-2xl p-5 shadow-[0_8px_24px_-4px_rgba(52,38,32,0.08),0_2px_6px_-1px_rgba(52,38,32,0.04),inset_0_1.5px_0_0_rgba(255,255,255,0.7),inset_0_-1px_2px_0_rgba(52,38,32,0.05)] border border-outline-variant/30 overflow-hidden">
        <div className="flex items-start justify-between relative z-10">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-surface-container-lowest flex items-center justify-center p-2 shadow-md border border-outline-variant/30">
              <div className="w-10 h-10">
                <img
                  src="/assets/brand/sequoia-leaf.png"
                  alt="Scholar Seal"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <span
              className="absolute -bottom-1 -right-1 w-5 h-5 bg-secondary rounded-full flex items-center justify-center shadow-md text-white text-[11px]"
              title="Verified Student Identity"
            >
              ✓
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onSignOut}
                className="px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface-variant text-[11px] font-semibold uppercase tracking-wider border border-outline-variant/40 hover:bg-error-container hover:text-on-error-container active:scale-95 transition-all"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3 py-1.5 rounded-full bg-primary text-on-primary text-[11px] font-semibold uppercase tracking-wider shadow-sm hover:opacity-95 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[14px]">login</span>
                <span>Sign In</span>
              </button>
            )}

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
        </div>

        <div className="mt-3.5 space-y-0.5 relative z-10">
          <h1 className="font-serif text-2xl font-semibold text-on-surface tracking-tight">
            {student.name}
          </h1>
          <p className="text-xs text-on-surface-variant">{student.university} · {student.memberId}</p>
        </div>

        <div className="mt-3 pt-2 flex items-center gap-2 flex-wrap relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/80 text-on-secondary-container text-xs font-semibold shadow-sm border border-secondary/20">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <span>Sequoia Plus Fellow · {isAuthenticated ? 'Cloud Synced' : 'Guest Mode'}</span>
          </div>
          {student.pledgeAffirmedAt && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-semibold border border-primary/20">
              <span className="material-symbols-outlined text-[13px]">verified</span>
              <span>Pledge Affirmed</span>
            </div>
          )}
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
          onClick={onOpenFeedback}
          className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-tertiary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">rate_review</span>
            </div>
            <span className="text-xs font-semibold text-on-surface">Audit Space &amp; Send Feedback</span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-outline">chevron_right</span>
        </button>

        <div className="mx-4 h-px bg-outline-variant/30" />

        <button
          type="button"
          onClick={onNavigateToFaq}
          className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">help</span>
            </div>
            <span className="text-xs font-semibold text-on-surface">Frequently Asked Questions</span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-outline">chevron_right</span>
        </button>

        <div className="mx-4 h-px bg-outline-variant/30" />

        <button
          type="button"
          onClick={onNavigateToPrivacy}
          className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">shield</span>
            </div>
            <span className="text-xs font-semibold text-on-surface">Privacy Policy &amp; Data Charter</span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-outline">chevron_right</span>
        </button>

        <div className="mx-4 h-px bg-outline-variant/30" />

        {onNavigateToCafe && (
          <>
            <button
              type="button"
              onClick={onNavigateToCafe}
              className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center text-secondary shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">storefront</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-on-surface block">Café &amp; Sanctuary Terminal</span>
                  <span className="text-[10px] text-outline">Desktop-optimized POS &amp; floor matrix</span>
                </div>
              </div>
              <span className="text-[10px] uppercase font-bold text-secondary bg-secondary-container px-2 py-0.5 rounded-full">
                Desktop
              </span>
            </button>
            <div className="mx-4 h-px bg-outline-variant/30" />
          </>
        )}

        {onNavigateToAdmin && (
          <button
            type="button"
            onClick={onNavigateToAdmin}
            className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-primary shadow-sm">
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-on-surface block">Sequoia HQ Admin</span>
                <span className="text-[10px] text-outline">Network certification &amp; acoustic governance</span>
              </div>
            </div>
            <span className="text-[10px] uppercase font-bold text-primary bg-primary-fixed/40 px-2 py-0.5 rounded-full">
              HQ
            </span>
          </button>
        )}
      </div>

      {/* Sanctuary Preferences Section */}
      <div className="flex flex-col bg-surface-container rounded-2xl p-4 shadow-sm border border-outline-variant/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-[18px]">tune</span>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-on-surface">Sanctuary Hardware &amp; Preferences</h3>
              <p className="text-[10px] text-outline">Real-time device sensors &amp; environment controls</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {/* Switch 1: Live Mic Meter */}
          <div className="flex items-center justify-between">
            <div className="pr-4">
              <span className="text-xs font-medium text-on-surface block">Live Acoustic Mic Meter</span>
              <span className="text-[10px] text-on-surface-variant block">
                Sample ambient decibel level via Web Audio API
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={student.settings?.liveMicMeter ?? true}
              onClick={() => handleToggleSetting('liveMicMeter')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                (student.settings?.liveMicMeter ?? true) ? 'bg-primary' : 'bg-outline-variant/50'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  (student.settings?.liveMicMeter ?? true) ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="h-px bg-outline-variant/20" />

          {/* Switch 2: Physical Haptics */}
          <div className="flex items-center justify-between">
            <div className="pr-4">
              <span className="text-xs font-medium text-on-surface block">Physical Haptic Feedback</span>
              <span className="text-[10px] text-on-surface-variant block">
                Vibration response on NFC gate taps and credential generation
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={student.settings?.hapticsEnabled ?? true}
              onClick={() => handleToggleSetting('hapticsEnabled')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                (student.settings?.hapticsEnabled ?? true) ? 'bg-primary' : 'bg-outline-variant/50'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  (student.settings?.hapticsEnabled ?? true) ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="h-px bg-outline-variant/20" />

          {/* Switch 3: Ambient Auto-Play */}
          <div className="flex items-center justify-between">
            <div className="pr-4">
              <span className="text-xs font-medium text-on-surface block">Archival Masking Auto-Play</span>
              <span className="text-[10px] text-on-surface-variant block">
                Auto-start 528 Hz acoustic sound masking upon desk check-in
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={student.settings?.ambientAutoPlay ?? false}
              onClick={() => handleToggleSetting('ambientAutoPlay')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                (student.settings?.ambientAutoPlay ?? false) ? 'bg-primary' : 'bg-outline-variant/50'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  (student.settings?.ambientAutoPlay ?? false) ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="h-px bg-outline-variant/20" />

          {/* Switch 4: System Notifications */}
          <div className="flex items-center justify-between">
            <div className="pr-4">
              <span className="text-xs font-medium text-on-surface block">Desk &amp; Expiry Notifications</span>
              <span className="text-[10px] text-on-surface-variant block">
                Web notifications for reservation countdowns and quiet hours
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={student.settings?.notificationsEnabled ?? false}
              onClick={() => handleToggleSetting('notificationsEnabled')}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                (student.settings?.notificationsEnabled ?? false) ? 'bg-primary' : 'bg-outline-variant/50'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  (student.settings?.notificationsEnabled ?? false) ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Quiet Hours Pledge Protocol Banner */}
      <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-secondary shadow-sm">
            <span className="material-symbols-outlined text-[18px]">local_library</span>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-on-surface">Quiet Hours Pledge</h4>
            <p className="text-[11px] text-outline">
              {student.pledgeAffirmedAt ? 'Pledge affirmed · Archival protocol active' : 'Archival silence protocol active'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowPledgeModal(true)}
          className="px-3 py-1 rounded-full bg-surface-container-highest text-on-surface text-xs font-semibold shadow-sm hover:bg-white active:scale-95 transition-all border border-outline-variant/40"
        >
          {student.pledgeAffirmedAt ? 'Review Code' : 'View Code'}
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
              onClick={handleAffirmPledge}
              className="w-full py-2.5 rounded-full bg-primary text-xs font-semibold text-on-primary hover:bg-primary-container shadow-sm mt-2"
            >
              {student.pledgeAffirmedAt ? 'Pledge Affirmed (Close)' : 'Affirm Pledge (+15 pts)'}
            </button>
          </div>
        </div>
      )}

      {/* Footer Chapter Info */}
      <div className="text-center pt-2 text-[10px] text-outline opacity-80 space-y-0.5">
        <p className="uppercase tracking-widest font-semibold">
          SEQUOIA V2.4 · CINNAMON GARDENS CHAPTER
        </p>
        <p>Connected to Firebase: sequoia-study</p>
      </div>
    </div>
  );
};
