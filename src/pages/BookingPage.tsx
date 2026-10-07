import React, { useState } from 'react';
import { Venue, Booking } from '../models/types';

interface BookingPageProps {
  venue: Venue;
  onConfirmBooking: (booking: Booking) => void;
  onBack: () => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  venue,
  onConfirmBooking,
}) => {
  const [selectedDate, setSelectedDate] = useState<'today' | 'tomorrow' | 'thu'>('today');
  const [selectedInterval, setSelectedInterval] = useState('09:00 – 12:00');
  const [selectedZone, setSelectedZone] = useState<'Deep Silence' | 'Quiet Collab'>('Deep Silence');

  const hours = 3;
  const baseRateLkr = venue.pricing.walkInHourlyLkr * hours;
  const totalLkr = venue.pricing.passHourlyLkr * hours;
  const savingLkr = baseRateLkr - totalLkr;

  const handleConfirm = () => {
    const newBooking: Booking = {
      id: `bk-${Date.now().toString().slice(-5)}`,
      venueId: venue.id,
      venueName: `${venue.name} — ${venue.district}`,
      district: venue.district,
      dateStr: selectedDate === 'today' ? 'Today, 22 Oct' : selectedDate === 'tomorrow' ? 'Tomorrow, 23 Oct' : 'Thu, 24 Oct',
      timeSlot: selectedInterval,
      hours,
      zone: selectedZone,
      carrelNumber: 'Carrel #14',
      passcode: `SEQ-14-${venue.district.toUpperCase().replace(/\s+/g, '')}`,
      baseRateLkr,
      passSavingLkr: savingLkr,
      totalLkr,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };

    onConfirmBooking(newBooking);
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Editorial Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-5 h-5">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
              <path
                d="M50 15C50 15 28 32 30 58C31.5 77 46 84 52 85C49 79 48 70 51 61C53.5 53 59 46 66 40C73 34 81 29 81 29C81 29 78 48 68 60C59.5 70 48 74 48 74C56 75 66 73 74 67C82 61 86 51 86 42C86 28 68 16 50 15Z"
                fill="#8B4637"
              />
            </svg>
          </div>
          <span className="text-[10px] tracking-widest uppercase font-semibold text-tertiary">
            Sequoia Sanctuaries
          </span>
        </div>
        <h1 className="font-serif text-2xl font-semibold text-on-surface tracking-tight">
          Reserve a Desk
        </h1>
        <p className="text-xs text-on-surface-variant mt-0.5">
          {venue.name} · {venue.district}{' '}
          <span className="text-[10px] uppercase font-semibold bg-surface-container-high px-2 py-0.5 rounded-full text-secondary ml-1">
            Sequoia {venue.certificationLevel}
          </span>
        </p>
      </div>

      {/* Ambient Quietness Metric Micro-Banner */}
      <div className="p-3.5 rounded-2xl bg-surface-container-low flex items-center justify-between shadow-sm border border-outline-variant/30">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse" />
          <span className="text-xs font-semibold text-secondary">
            Audited Live Acoustic: {venue.auditInfo.acousticDb} dB
          </span>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-outline font-semibold">
          Optimal
        </span>
      </div>

      {/* Date Selection Chips */}
      <div>
        <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-2 px-1">
          Select Date
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate('today')}
            className={`py-3 px-2 rounded-2xl text-center transition-all ${
              selectedDate === 'today'
                ? 'bg-surface-container-highest shadow-md text-on-surface border border-primary/20'
                : 'bg-surface-container-low text-on-surface-variant shadow-sm border border-outline-variant/30'
            }`}
          >
            <span className="block text-[10px] uppercase text-outline">Today</span>
            <span
              className={`block font-serif text-lg font-semibold mt-0.5 ${
                selectedDate === 'today' ? 'text-primary' : 'text-on-surface'
              }`}
            >
              22 Oct
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate('tomorrow')}
            className={`py-3 px-2 rounded-2xl text-center transition-all ${
              selectedDate === 'tomorrow'
                ? 'bg-surface-container-highest shadow-md text-on-surface border border-primary/20'
                : 'bg-surface-container-low text-on-surface-variant shadow-sm border border-outline-variant/30'
            }`}
          >
            <span className="block text-[10px] uppercase text-outline">Tomorrow</span>
            <span
              className={`block font-serif text-lg font-semibold mt-0.5 ${
                selectedDate === 'tomorrow' ? 'text-primary' : 'text-on-surface'
              }`}
            >
              23 Oct
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate('thu')}
            className={`py-3 px-2 rounded-2xl text-center transition-all ${
              selectedDate === 'thu'
                ? 'bg-surface-container-highest shadow-md text-on-surface border border-primary/20'
                : 'bg-surface-container-low text-on-surface-variant shadow-sm border border-outline-variant/30'
            }`}
          >
            <span className="block text-[10px] uppercase text-outline">Thu</span>
            <span
              className={`block font-serif text-lg font-semibold mt-0.5 ${
                selectedDate === 'thu' ? 'text-primary' : 'text-on-surface'
              }`}
            >
              24 Oct
            </span>
          </button>
        </div>
      </div>

      {/* Session Interval Choice */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold">
            Session Interval
          </span>
          <span className="text-xs font-semibold text-secondary">3 Hours Reserved</span>
        </div>
        <div className="p-3.5 rounded-2xl bg-surface-container-low shadow-sm border border-outline-variant/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner">
              <span className="material-symbols-outlined text-[20px]">schedule</span>
            </div>
            <div>
              <span className="block font-serif text-base font-semibold text-on-surface">
                {selectedInterval}
              </span>
              <span className="block text-xs text-on-surface-variant">Morning Quiet Block</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setSelectedInterval(
                selectedInterval === '09:00 – 12:00' ? '14:00 – 17:00' : '09:00 – 12:00'
              )
            }
            className="px-3.5 py-1.5 rounded-full bg-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors shadow-sm"
          >
            Adjust
          </button>
        </div>
      </div>

      {/* Study Zone Selection */}
      <div>
        <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-2 px-1">
          Sanctuary Zone
        </span>
        <div className="grid grid-cols-2 gap-2 p-1 bg-surface-container-low rounded-2xl border border-outline-variant/30">
          <button
            type="button"
            onClick={() => setSelectedZone('Deep Silence')}
            className={`py-3 px-2 rounded-xl text-center transition-all flex flex-col items-center gap-0.5 ${
              selectedZone === 'Deep Silence'
                ? 'bg-surface-container shadow-md text-on-surface'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span
              className={`text-xs font-semibold flex items-center gap-1 ${
                selectedZone === 'Deep Silence' ? 'text-primary' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">volume_off</span> Deep Silence
            </span>
            <span className="text-[10px] text-outline">&lt;35 dB · Pure Solo</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedZone('Quiet Collab')}
            className={`py-3 px-2 rounded-xl text-center transition-all flex flex-col items-center gap-0.5 ${
              selectedZone === 'Quiet Collab'
                ? 'bg-surface-container shadow-md text-on-surface'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span
              className={`text-xs font-semibold flex items-center gap-1 ${
                selectedZone === 'Quiet Collab' ? 'text-primary' : ''
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">hearing</span> Quiet Collab
            </span>
            <span className="text-[10px] text-outline">Whisper Only</span>
          </button>
        </div>
      </div>

      {/* Matte Inset Pricing Breakdown */}
      <div className="p-4 rounded-2xl bg-surface-container-low shadow-[inset_0_2px_5px_rgba(52,38,32,0.06),0_1px_0_rgba(255,255,255,0.8)] border border-outline-variant/30 space-y-2.5">
        <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30">
          <span className="text-[10px] uppercase tracking-widest text-tertiary font-semibold">
            Session Investment
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-secondary-container text-secondary font-semibold">
            Verified Fellow
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-on-surface-variant">
          <span>Base Rate ({hours}h block)</span>
          <span className="text-on-surface">LKR {baseRateLkr}</span>
        </div>

        <div className="flex items-center justify-between text-xs text-secondary font-medium">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified
            </span>{' '}
            Sequoia Pass Saving
          </span>
          <span>-LKR {savingLkr}</span>
        </div>

        <div className="pt-2 border-t border-outline-variant/30 flex items-baseline justify-between">
          <span className="font-serif text-lg font-semibold text-on-surface">Total</span>
          <div className="text-right">
            <span className="font-serif text-2xl font-semibold text-on-surface">
              LKR {totalLkr}
            </span>
            <span className="block text-[10px] text-outline">All collegiate amenities included</span>
          </div>
        </div>
      </div>

      {/* Reassurance Guarantee */}
      <div className="p-3.5 rounded-2xl bg-surface-container flex items-start gap-2.5 border border-surface-container-highest">
        <span
          className="material-symbols-outlined text-secondary text-[20px] mt-0.5 flex-shrink-0"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          check_circle
        </span>
        <p className="text-xs text-on-surface leading-relaxed">
          Guaranteed desk with 65W power &amp; audited &lt;42dB acoustics.
        </p>
      </div>

      {/* Confirm Button */}
      <button
        type="button"
        onClick={handleConfirm}
        className="w-full py-4 px-6 rounded-full bg-secondary text-on-secondary font-semibold text-sm tracking-wide shadow-[0_8px_20px_rgba(85,98,76,0.28),inset_0_1.5px_0_rgba(255,255,255,0.35)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 hover:bg-[#47533f]"
      >
        <span>Confirm booking</span>
        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
      </button>
    </div>
  );
};
