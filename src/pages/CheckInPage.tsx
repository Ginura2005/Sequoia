import React, { useState, useEffect } from 'react';
import { Booking } from '../models/types';

interface CheckInPageProps {
  booking: Booking;
  onEndSession: (minutesFocused: number, pointsEarned: number) => void;
  onOrderPerk: () => void;
}

export const CheckInPage: React.FC<CheckInPageProps> = ({
  booking,
  onEndSession,
  onOrderPerk,
}) => {
  // Start with 6138 seconds (~01:42:18) matching Stitch design!
  const [seconds, setSeconds] = useState(6138);
  const [beaconTapped, setBeaconTapped] = useState(false);
  const [sessionActive, setSessionActive] = useState(true);
  const [showEndModal, setShowEndModal] = useState(false);

  useEffect(() => {
    if (!sessionActive) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionActive]);

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600)
      .toString()
      .padStart(2, '0');
    const mins = Math.floor((totalSecs % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSecs % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const handleBeaconClick = () => {
    setBeaconTapped(true);
    setTimeout(() => setBeaconTapped(false), 400);
  };

  const handleEndClick = () => {
    setShowEndModal(true);
  };

  const handleConfirmEnd = () => {
    setSessionActive(false);
    setShowEndModal(false);
    const minutes = Math.floor(seconds / 60);
    const points = 10;
    onEndSession(minutes, points);
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-16 space-y-5">
      {/* Venue Location Badge */}
      <div className="flex items-center justify-center pt-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-low shadow-sm border border-outline-variant/30">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
            {booking.venueName} · {booking.carrelNumber}
          </span>
        </div>
      </div>

      {/* Editorial Quiet Header */}
      <div className="text-center px-2">
        <h1 className="font-serif text-3xl italic text-on-surface tracking-tight mb-1">
          You're here.
        </h1>
        <p className="text-xs text-on-surface-variant max-w-[280px] mx-auto leading-relaxed">
          Hold device near desk beacon or scan carrel QR to calibrate your focus space.
        </p>
      </div>

      {/* Central Tactile Debossed Beacon Disc */}
      <div className="flex justify-center items-center my-3 relative">
        {/* Ambient Rhythmic Pulse Waves */}
        <div
          className="absolute w-56 h-56 rounded-full bg-surface-container-highest/40 animate-ping pointer-events-none opacity-20"
          style={{ animationDuration: '4s' }}
        />
        <div className="absolute w-48 h-48 rounded-full bg-surface-container-low/70 pointer-events-none" />

        {/* Debossed Touchpoint Pedestal */}
        <button
          type="button"
          onClick={handleBeaconClick}
          aria-label="NFC Desk Beacon Touchpoint"
          className={`relative w-40 h-40 rounded-full bg-surface-container-low flex flex-col items-center justify-center shadow-[inset_0_4px_10px_rgba(52,38,32,0.12),inset_0_1px_2px_rgba(52,38,32,0.08),0_1px_0_rgba(255,255,255,0.8)] border border-surface-container-highest/60 transition-transform duration-200 active:scale-95 focus:outline-none ${
            beaconTapped ? 'scale-95' : ''
          }`}
        >
          {/* Inner Inset Cavity */}
          <div className="absolute inset-2 rounded-full shadow-[inset_0_2px_6px_rgba(52,38,32,0.08)] pointer-events-none" />

          {/* Leaf Emblem */}
          <div className="w-12 h-12 flex items-center justify-center mb-1 drop-shadow-sm">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
              <path
                d="M50 15C50 15 28 32 30 58C31.5 77 46 84 52 85C49 79 48 70 51 61C53.5 53 59 46 66 40C73 34 81 29 81 29C81 29 78 48 68 60C59.5 70 48 74 48 74C56 75 66 73 74 67C82 61 86 51 86 42C86 28 68 16 50 15Z"
                fill="#8B4637"
              />
            </svg>
          </div>

          {/* Contactless symbol & status micro-label */}
          <div className="flex items-center gap-1 text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              contactless
            </span>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-outline">
              Ready
            </span>
          </div>
        </button>
      </div>

      {/* Status Pill Strip */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container text-on-surface shadow-[0_4px_16px_rgba(52,38,32,0.06),inset_0_1.5px_0_rgba(255,255,255,0.7)] border border-surface-container-highest">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span className="text-xs font-semibold text-on-surface">Desk checked in</span>
          <span className="text-outline-variant font-light">·</span>
          <span className="text-xs font-medium text-secondary">Focus session active</span>
        </div>
      </div>

      {/* Quiet Editorial Focus Timer Module */}
      <div className="w-full max-w-sm mx-auto bg-surface-container-low rounded-2xl p-5 text-center shadow-[0_8px_24px_-4px_rgba(52,38,32,0.06),0_2px_6px_-1px_rgba(52,38,32,0.03),inset_0_1.5px_0_rgba(255,255,255,0.65)] border border-outline-variant/30 space-y-1.5">
        <div className="text-[10px] uppercase tracking-widest text-outline font-semibold">
          Uninterrupted Reading Time
        </div>
        {/* Time string in classic serif styling */}
        <div className="font-serif text-3xl font-light tracking-wider text-on-surface tabular-nums my-1 select-none">
          {formatTime(seconds)}
        </div>
        {/* Acoustic Baseline */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant">
          <span className="material-symbols-outlined text-[15px] text-secondary">graphic_eq</span>
          <span className="text-[11px]">
            Session acoustic baseline: <strong className="font-semibold text-on-surface">36 dB (Quiet Archival)</strong>
          </span>
        </div>
      </div>

      {/* Control Actions */}
      <div className="w-full max-w-sm mx-auto flex flex-col gap-2 pt-1">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOrderPerk}
            className="w-full h-12 flex items-center justify-center gap-1.5 rounded-full bg-surface-container text-on-surface shadow-sm hover:bg-surface-container-high active:scale-95 transition-all border border-surface-container-highest text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-[18px] text-tertiary">local_cafe</span>
            <span>Order drip tea</span>
          </button>

          <button
            type="button"
            onClick={handleEndClick}
            className="w-full h-12 flex items-center justify-center gap-1.5 rounded-full bg-primary-container text-on-primary shadow-md hover:bg-primary active:scale-95 transition-all text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]">stop_circle</span>
            <span>End session</span>
          </button>
        </div>

        <p className="text-center text-[10px] text-outline opacity-75 mt-1">
          Notifications dampened. Haptics minimized for fellow fellows.
        </p>
      </div>

      {/* End Session Confirmation Modal */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xs p-5 rounded-2xl bg-surface shadow-2xl border border-surface-container-highest space-y-3.5 text-center">
            <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[24px]">workspace_premium</span>
            </div>
            <h3 className="font-serif text-xl font-semibold text-on-surface">
              Conclude Focus Session?
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              You logged <strong className="text-on-surface">{Math.floor(seconds / 60)} minutes</strong> of uninterrupted reading. You will be awarded <strong className="text-primary">+10 Sequoia Points</strong>.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEndModal(false)}
                className="py-2.5 rounded-full bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-high"
              >
                Keep Studying
              </button>
              <button
                type="button"
                onClick={handleConfirmEnd}
                className="py-2.5 rounded-full bg-primary text-xs font-semibold text-on-primary hover:bg-primary-container shadow-sm"
              >
                Claim Points
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
