import React, { useState } from 'react';
import { Booking } from '../models/types';

interface BookingConfirmPageProps {
  booking: Booking;
  onEnterSanctuary: () => void;
  onBackToHome: () => void;
}

export const BookingConfirmPage: React.FC<BookingConfirmPageProps> = ({
  booking,
  onEnterSanctuary,
}) => {
  const [copied, setCopied] = useState(false);
  const [walletAdded, setWalletAdded] = useState(false);

  const handleCopyPasscode = () => {
    navigator.clipboard?.writeText(booking.passcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleAddToWallet = () => {
    setWalletAdded(true);
    setTimeout(() => setWalletAdded(false), 3500);
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Editorial Sanctuary Header */}
      <div className="text-center pt-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/80 text-on-secondary-container text-[11px] font-semibold uppercase tracking-wider mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
          <span>Desk Reserved</span>
        </div>
        <h1 className="font-serif text-3xl font-semibold text-on-surface tracking-tight">
          Your sanctuary is ready.
        </h1>
        <p className="text-xs text-on-surface-variant max-w-[280px] mx-auto mt-1 leading-relaxed">
          Silent carrel prepped with focused climate &amp; biophilic acoustics.
        </p>
      </div>

      {/* Workstation Details Card */}
      <div className="p-4 rounded-2xl bg-surface-container-low shadow-sm border border-outline-variant/30 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-outline font-semibold">
              Workstation
            </span>
            <h2 className="font-serif text-lg font-semibold text-on-surface">
              {booking.venueName}
            </h2>
            <p className="text-xs text-outline flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined text-[15px] text-primary">volume_off</span>
              {booking.carrelNumber} · {booking.zone} (&lt;35 dB)
            </p>
          </div>

          <div className="w-16 h-16 rounded-xl overflow-hidden shadow-sm flex-shrink-0">
            <img
              src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=300&q=80"
              alt="Carrel"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-outline-variant/30 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-[10px] text-outline block">Date &amp; Time</span>
            <span className="font-medium text-on-surface">{booking.dateStr}</span>
            <span className="text-[11px] text-outline block">{booking.timeSlot}</span>
          </div>

          <div>
            <span className="text-[10px] text-outline block">Fellow</span>
            <span className="font-medium text-on-surface">Maya Senanayake</span>
            <span className="text-[11px] text-secondary font-medium block">Sequoia Plus</span>
          </div>
        </div>

        {/* Feature Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface text-[10px] font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px] text-primary">bolt</span> 65W Power
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface text-[10px] font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px] text-secondary">graphic_eq</span> Audited 38dB silence
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface text-[10px] font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px] text-tertiary">coffee</span> 1x Pour-over
          </span>
        </div>
      </div>

      {/* Contactless Digital Key Plaque */}
      <div className="p-5 rounded-2xl bg-surface-container-low shadow-[inset_0_2px_5px_rgba(52,38,32,0.06),0_1px_0_rgba(255,255,255,0.8)] border border-outline-variant/30 flex flex-col items-center text-center space-y-3">
        <div className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-outline font-semibold">
          <span className="material-symbols-outlined text-[16px] text-primary">contactless</span>
          <span>Contactless Key</span>
        </div>

        {/* Pulsing NFC Emblem Disc */}
        <div className="relative w-28 h-28 rounded-full bg-surface-container flex items-center justify-center shadow-inner my-1">
          <div className="absolute inset-0 rounded-full border border-dashed border-primary/40 animate-spin-slow pointer-events-none" />
          <div className="w-16 h-16 rounded-full bg-surface-container-high shadow-md flex items-center justify-center">
            <div className="w-8 h-8">
              <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
                <path
                  d="M50 15C50 15 28 32 30 58C31.5 77 46 84 52 85C49 79 48 70 51 61C53.5 53 59 46 66 40C73 34 81 29 81 29C81 29 78 48 68 60C59.5 70 48 74 48 74C56 75 66 73 74 67C82 61 86 51 86 42C86 28 68 16 50 15Z"
                  fill="#8B4637"
                />
              </svg>
            </div>
          </div>
        </div>

        <p className="text-xs text-on-surface-variant">
          NFC Key Active · Tap carrel beacon on arrival
        </p>

        {/* Passcode Copy Box */}
        <div className="w-full flex items-center justify-between p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm">
          <div className="text-left">
            <span className="text-[10px] text-outline uppercase block font-medium">Carrel Passcode</span>
            <span className="font-mono text-sm font-bold text-primary tracking-wider">
              {booking.passcode}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyPasscode}
            className="p-1.5 rounded-lg hover:bg-surface-container text-outline hover:text-on-surface transition-colors"
            title="Copy passcode"
          >
            <span className="material-symbols-outlined text-[18px]">
              {copied ? 'check' : 'content_copy'}
            </span>
          </button>
        </div>

        {copied && (
          <span className="text-[11px] text-secondary font-medium animate-fade-in">
            Passcode copied to clipboard!
          </span>
        )}
      </div>

      {/* Wallet Toast Feedback */}
      {walletAdded && (
        <div className="p-3 rounded-xl bg-secondary-container text-on-secondary-container flex items-center gap-2 text-xs font-medium animate-fade-in">
          <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            verified
          </span>
          <span>Digital Key added to Apple &amp; Google Wallet!</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={onEnterSanctuary}
          className="w-full py-4 px-6 rounded-full bg-primary text-on-primary font-semibold text-sm tracking-wide shadow-md flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">meeting_room</span>
          <span>Enter Sanctuary (Check In)</span>
        </button>

        <button
          type="button"
          onClick={handleAddToWallet}
          className="w-full py-3 px-4 rounded-full bg-surface-container-high text-on-surface font-semibold text-xs shadow-sm flex items-center justify-center gap-2 hover:bg-surface-container-highest active:scale-[0.98] transition-all border border-outline-variant/40"
        >
          <span className="material-symbols-outlined text-[18px] text-primary">account_balance_wallet</span>
          <span>Add pass to Apple / Google Wallet</span>
        </button>
      </div>

      <p className="text-center text-[10px] text-outline leading-tight">
        Arrival grace period: 15 minutes before slot commences. Quiet protocol active upon entry.
      </p>
    </div>
  );
};
