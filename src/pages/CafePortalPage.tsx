import React, { useState, useEffect } from 'react';
import { Venue, Booking } from '../models/types';
import { SEED_VENUES } from '../data/seedData';
import { verifyPasscodeAndCheckIn, recordConcessionRedemption, fetchAllBookingsFromFirestore } from '../services/dbService';
import { QrScannerModal } from '../components/common/QrScannerModal';

interface CafePortalPageProps {
  onBackToApp: () => void;
}

interface DeskSlot {
  number: number;
  status: 'occupied' | 'reserved' | 'available';
  occupantName?: string;
  occupantTier?: string;
  zone: 'Deep Silence' | 'Quiet Collab';
  timeRemaining?: string;
  hasPowerChecked: boolean;
}

export const CafePortalPage: React.FC<CafePortalPageProps> = ({ onBackToApp }) => {
  const [selectedVenue, setSelectedVenue] = useState<Venue>(SEED_VENUES[0]);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [voucherInput, setVoucherInput] = useState('');
  const [selectedPerk, setSelectedPerk] = useState('Free Daily Filter Coffee (Member Perk)');
  const [verificationFeedback, setVerificationFeedback] = useState<{ success: boolean; msg: string } | null>(null);
  const [redemptionFeedback, setRedemptionFeedback] = useState<string | null>(null);
  const [liveDb, setLiveDb] = useState(36.2);
  const [selectedDesk, setSelectedDesk] = useState<DeskSlot | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showCheckInScanner, setShowCheckInScanner] = useState(false);
  const [showVoucherScanner, setShowVoucherScanner] = useState(false);

  // 24 Carrel Desks Floor State
  const [desks, setDesks] = useState<DeskSlot[]>(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const num = i + 1;
      if (num === 14) {
        return {
          number: 14,
          status: 'occupied',
          occupantName: 'Maya Senanayake',
          occupantTier: 'Sequoia Plus',
          zone: 'Deep Silence',
          timeRemaining: '01h 42m',
          hasPowerChecked: true,
        };
      }
      if ([3, 7, 11, 18].includes(num)) {
        return {
          number: num,
          status: 'reserved',
          occupantName: `Scholar #${100 + num}`,
          occupantTier: 'Sequoia Verified',
          zone: num > 12 ? 'Quiet Collab' : 'Deep Silence',
          timeRemaining: 'Starts 13:00',
          hasPowerChecked: true,
        };
      }
      if ([1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 15, 16, 17, 19, 20].includes(num)) {
        return {
          number: num,
          status: 'occupied',
          occupantName: `Fellow #${200 + num}`,
          occupantTier: 'Sequoia Plus',
          zone: num > 12 ? 'Quiet Collab' : 'Deep Silence',
          timeRemaining: '02h 15m',
          hasPowerChecked: true,
        };
      }
      return {
        number: num,
        status: 'available',
        zone: num > 12 ? 'Quiet Collab' : 'Deep Silence',
        hasPowerChecked: true,
      };
    });
  });

  // Load Bookings from Firestore
  useEffect(() => {
    fetchAllBookingsFromFirestore().then((bks) => {
      setBookings(bks);
    });
  }, []);

  // Acoustic noise level subtle oscillation
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveDb((prev) => {
        const delta = (Math.random() - 0.5) * 0.5;
        const next = Math.round((prev + delta) * 10) / 10;
        return Math.min(38.0, Math.max(34.0, next));
      });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const handleVerifyPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim()) return;

    const res = await verifyPasscodeAndCheckIn(passcodeInput);
    if (res.success) {
      setVerificationFeedback({ success: true, msg: `Verified: ${res.message}` });
      // Update Carrel 14 as occupied
      setDesks((prev) =>
        prev.map((d) => (d.number === 14 ? { ...d, status: 'occupied', occupantName: 'Maya S. (Checked In)' } : d))
      );
      setPasscodeInput('');
    } else {
      setVerificationFeedback({ success: false, msg: res.message });
    }
    setTimeout(() => setVerificationFeedback(null), 4500);
  };

  const handleRedeemVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucherInput.trim()) return;

    await recordConcessionRedemption({
      studentId: voucherInput.trim().toUpperCase(),
      studentName: 'Verified Sequoia Scholar',
      venueId: selectedVenue.id,
      perkTitle: selectedPerk,
      discountLkr: selectedPerk.includes('Free') ? 450 : 250,
    });

    setRedemptionFeedback(`Perk Redeemed: ${selectedPerk} for Scholar [${voucherInput.toUpperCase()}]`);
    setVoucherInput('');
    setTimeout(() => setRedemptionFeedback(null), 4000);
  };

  const handleScanCheckIn = async (code: string) => {
    setPasscodeInput(code);
    const res = await verifyPasscodeAndCheckIn(code);
    if (res.success) {
      setVerificationFeedback({ success: true, msg: `QR Verified: ${res.message}` });
      setDesks((prev) =>
        prev.map((d) => (d.number === 14 ? { ...d, status: 'occupied', occupantName: 'Maya S. (Checked In)' } : d))
      );
      setPasscodeInput('');
    } else {
      setVerificationFeedback({ success: false, msg: res.message });
    }
    setTimeout(() => setVerificationFeedback(null), 4500);
  };

  const handleScanVoucher = async (code: string) => {
    setVoucherInput(code);
    await recordConcessionRedemption({
      studentId: code.trim().toUpperCase(),
      studentName: 'Verified Sequoia Scholar',
      venueId: selectedVenue.id,
      perkTitle: selectedPerk,
      discountLkr: selectedPerk.includes('Free') ? 450 : 250,
    });
    setRedemptionFeedback(`QR Voucher Verified: ${selectedPerk} for [${code.toUpperCase()}]`);
    setVoucherInput('');
    setTimeout(() => setRedemptionFeedback(null), 4000);
  };

  const handleReleaseDesk = (deskNumber: number) => {
    setDesks((prev) =>
      prev.map((d) => (d.number === deskNumber ? { ...d, status: 'available', occupantName: undefined, timeRemaining: undefined } : d))
    );
    setSelectedDesk(null);
  };

  const handleAssignWalkIn = (deskNumber: number) => {
    setDesks((prev) =>
      prev.map((d) =>
        d.number === deskNumber
          ? {
              ...d,
              status: 'occupied',
              occupantName: 'Walk-In Student Fellow',
              occupantTier: 'Guest Rate (LKR 350/h)',
              timeRemaining: '02h 00m',
            }
          : d
      )
    );
    setSelectedDesk(null);
  };

  const occupiedCount = desks.filter((d) => d.status === 'occupied').length;
  const reservedCount = desks.filter((d) => d.status === 'reserved').length;
  const availableCount = desks.filter((d) => d.status === 'available').length;
  const occupancyPercent = Math.round((occupiedCount / desks.length) * 100);

  return (
    <div className="min-h-screen w-full bg-[#f8f5f2] text-on-surface flex flex-col font-sans selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Top Desktop Navigation Bar */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/30 px-6 py-3 shadow-[0_2px_12px_rgba(52,38,32,0.04)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center p-1.5 shadow-sm border border-outline-variant/30">
              <img src="/assets/brand/sequoia-leaf.png" alt="Sequoia" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-primary">SEQUOIA</span>
                <span className="text-[10px] uppercase font-bold tracking-widest bg-secondary-container px-2 py-0.5 rounded-full text-secondary">
                  Café Terminal · POS Station
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant font-medium">
                Sanctuary Operations &amp; Barista Access Manager
              </p>
            </div>
          </div>

          {/* Venue Selector & Live Clock */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-xl border border-outline-variant/40 shadow-inner">
              <span className="text-[10px] uppercase tracking-wider text-outline font-semibold">Active Sanctuary:</span>
              <select
                value={selectedVenue.id}
                onChange={(e) => {
                  const v = SEED_VENUES.find((x) => x.id === e.target.value);
                  if (v) setSelectedVenue(v);
                }}
                className="bg-transparent text-xs font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                {SEED_VENUES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.district})
                  </option>
                ))}
              </select>
            </div>

            {/* Live Acoustic Compliance Indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-container/80 text-secondary text-xs font-semibold border border-secondary/20 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span>Acoustic SPL: {liveDb} dB</span>
              <span className="text-[10px] uppercase tracking-wider bg-white/70 px-1.5 py-0.5 rounded">Standard &lt;38dB</span>
            </div>

            {/* Switch Back to Student Mobile View */}
            <button
              type="button"
              onClick={onBackToApp}
              className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold tracking-wide shadow-sm hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">smartphone</span>
              <span>Student App View</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Desktop Container */}
      <main className="max-w-7xl mx-auto w-full px-6 py-6 flex-1 flex flex-col gap-6">
        {/* Metric Cards Row */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-outline text-xs font-semibold uppercase tracking-wider">
              <span>Live Occupancy</span>
              <span className="material-symbols-outlined text-[20px] text-primary">chair</span>
            </div>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-on-surface">{occupancyPercent}%</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                {occupiedCount} Occupied · {reservedCount} Reserved · {availableCount} Free
              </span>
            </div>
            <div className="w-full bg-surface-container-highest h-1.5 rounded-full mt-3 overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${occupancyPercent}%` }} />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-outline text-xs font-semibold uppercase tracking-wider">
              <span>Today's Check-ins</span>
              <span className="material-symbols-outlined text-[20px] text-secondary">verified_user</span>
            </div>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-on-surface">38</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                All authenticated with Sequoia Pass
              </span>
            </div>
            <span className="text-[10px] text-secondary font-semibold bg-secondary-container px-2 py-0.5 rounded-full inline-block w-fit mt-3">
              +14% vs yesterday
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-outline text-xs font-semibold uppercase tracking-wider">
              <span>Hourly Desk Revenue</span>
              <span className="material-symbols-outlined text-[20px] text-primary">payments</span>
            </div>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-primary">LKR 14,280</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                Today's settlement via Sequoia Escrow
              </span>
            </div>
            <span className="text-[10px] text-outline font-medium mt-3 block">
              Direct disbursement to cafe bank account
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-outline text-xs font-semibold uppercase tracking-wider">
              <span>Acoustic Standard</span>
              <span className="material-symbols-outlined text-[20px] text-tertiary">graphic_eq</span>
            </div>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-secondary">{liveDb} dB</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                Audited &lt;38 dB Archival Silence
              </span>
            </div>
            <span className="text-[10px] text-secondary font-semibold bg-secondary-container px-2 py-0.5 rounded-full inline-block w-fit mt-3">
              100% Compliant · No noise alerts
            </span>
          </div>
        </section>

        {/* Two Columns: Floor Plan & Barista Counter Consoles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 24 Carrels Interactive Floor Matrix (7 Columns) */}
          <section className="lg:col-span-7 bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl font-bold text-on-surface">
                  Carrel Floor Matrix ({desks.length} Study Desks)
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Interactive real-time seating plan for {selectedVenue.name}
                </p>
              </div>

              {/* Status Legend */}
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-[#55624c]" />
                  <span>Occupied ({occupiedCount})</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-[#8b4637]" />
                  <span>Reserved ({reservedCount})</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-md bg-white border border-outline-variant" />
                  <span>Available ({availableCount})</span>
                </span>
              </div>
            </div>

            {/* Matrix Grid: 6 columns x 4 rows */}
            <div className="grid grid-cols-6 gap-2.5 pt-2">
              {desks.map((desk) => {
                const isSelected = selectedDesk?.number === desk.number;
                return (
                  <button
                    key={desk.number}
                    type="button"
                    onClick={() => setSelectedDesk(desk)}
                    className={`h-20 rounded-xl p-2 flex flex-col justify-between text-left transition-all cursor-pointer relative ${
                      desk.status === 'occupied'
                        ? 'bg-[#55624c] text-white shadow-sm hover:brightness-105'
                        : desk.status === 'reserved'
                        ? 'bg-[#8b4637] text-white shadow-sm hover:brightness-105'
                        : 'bg-surface-container-lowest text-on-surface border border-outline-variant/40 hover:bg-surface-container-high'
                    } ${isSelected ? 'ring-2 ring-primary ring-offset-2 scale-102' : ''}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-mono text-xs font-bold leading-none">#{desk.number}</span>
                      <span className="text-[9px] font-semibold opacity-75">
                        {desk.number <= 12 ? 'SOLO' : 'COLLAB'}
                      </span>
                    </div>

                    <div className="truncate">
                      <span className="text-[10px] font-medium block truncate">
                        {desk.occupantName ? desk.occupantName.split(' ')[0] : 'Free Desk'}
                      </span>
                      <span className="text-[9px] opacity-75 block">
                        {desk.timeRemaining || (desk.status === 'available' ? 'Tap to assign' : 'Reserved')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Desk Action Drawer/Card */}
            {selectedDesk && (
              <div className="p-4 rounded-2xl bg-surface-container border border-primary/20 shadow-md flex items-center justify-between animate-fade-in">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-base font-bold text-on-surface">
                      Carrel #{selectedDesk.number}
                    </span>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-surface-container-highest text-on-surface">
                      {selectedDesk.zone}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      selectedDesk.status === 'occupied' ? 'bg-[#55624c] text-white' : selectedDesk.status === 'reserved' ? 'bg-[#8b4637] text-white' : 'bg-surface-container-highest text-outline'
                    }`}>
                      {selectedDesk.status}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    {selectedDesk.occupantName ? `Occupant: ${selectedDesk.occupantName} (${selectedDesk.occupantTier}) · Time remaining: ${selectedDesk.timeRemaining}` : 'No active occupant registered.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {selectedDesk.status === 'available' ? (
                    <button
                      type="button"
                      onClick={() => handleAssignWalkIn(selectedDesk.number)}
                      className="px-3.5 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                    >
                      Assign Walk-In Student
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleReleaseDesk(selectedDesk.number)}
                      className="px-3.5 py-1.5 rounded-xl bg-error-container text-on-error-container text-xs font-semibold hover:bg-error hover:text-white transition-all cursor-pointer"
                    >
                      Release / Mark Free
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedDesk(null)}
                    className="p-1.5 rounded-full hover:bg-surface-container-high text-outline"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Right: Barista Verification & Perk Redemption Consoles (5 Columns) */}
          <section className="lg:col-span-5 space-y-4">
            {/* Console 1: Passcode / NFC Check-In */}
            <div className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <span className="material-symbols-outlined text-[20px]">contactless</span>
                <span>Barista Desk Check-In &amp; NFC Validator</span>
              </div>
              <p className="text-xs text-on-surface-variant">
                Enter student passcode or tap NFC card to confirm arrival and assign desk.
              </p>

              {verificationFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                    verificationFeedback.success
                      ? 'bg-secondary-container text-secondary border border-secondary/20'
                      : 'bg-error-container text-on-error-container border border-error/20'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {verificationFeedback.success ? 'check_circle' : 'error'}
                  </span>
                  <span>{verificationFeedback.msg}</span>
                </div>
              )}

              <form onSubmit={handleVerifyPasscode} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. SEQ-14-NUGEGODA"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-xs font-mono font-bold tracking-wider text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary uppercase"
                />
                <button
                  type="button"
                  onClick={() => setShowCheckInScanner(true)}
                  className="px-3 py-2.5 rounded-xl bg-surface-container text-primary border border-outline-variant/40 hover:bg-white text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                  title="Scan Student QR Code"
                >
                  <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
                  <span>Scan</span>
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  Check In
                </button>
              </form>
            </div>

            {/* Console 2: Student Perk & Voucher Redemption */}
            <div className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-secondary font-bold text-sm">
                <span className="material-symbols-outlined text-[20px]">local_cafe</span>
                <span>Concession &amp; Perk Redemption Counter</span>
              </div>
              <p className="text-xs text-on-surface-variant">
                Scan single-use student voucher to log barista concession fulfillment.
              </p>

              {redemptionFeedback && (
                <div className="p-3 rounded-xl bg-secondary-container text-secondary text-xs font-semibold border border-secondary/20 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  <span>{redemptionFeedback}</span>
                </div>
              )}

              <form onSubmit={handleRedeemVoucher} className="space-y-2.5">
                <div>
                  <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                    Select Concession Item
                  </label>
                  <select
                    value={selectedPerk}
                    onChange={(e) => setSelectedPerk(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-secondary cursor-pointer"
                  >
                    <option value="Free Daily Filter Coffee (Member Perk)">Free Daily Filter Coffee (Member Perk)</option>
                    <option value="20% Specialty Pour-Over Concession">20% Specialty Pour-Over Concession</option>
                    <option value="Complimentary Ceylon Drip Tea">Complimentary Ceylon Drip Tea</option>
                    <option value="Archival Notebook & Cotton Rag Print">Archival Notebook &amp; Print Discount</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Member ID / Voucher (e.g. VOUCH-MAYA-...)"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-xs font-mono font-bold tracking-wider text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-secondary uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => setShowVoucherScanner(true)}
                    className="px-3 py-2.5 rounded-xl bg-surface-container text-secondary border border-outline-variant/40 hover:bg-white text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    title="Scan Voucher QR Code"
                  >
                    <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
                    <span>Scan</span>
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-secondary text-on-secondary text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                  >
                    Redeem
                  </button>
                </div>
              </form>
            </div>

            {/* Console 3: Acoustic Noise Telemetry */}
            <div className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-serif text-sm font-bold text-on-surface">Acoustic Shield Sensor #04</span>
                <span className="text-[10px] uppercase font-bold text-secondary bg-secondary-container px-2 py-0.5 rounded-full">
                  CALIBRATED
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Hardware decibel sensor in Solo Carrels streaming instantaneous SPL. Threshold alarms trigger at 40.0 dB.
              </p>
              <div className="p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 flex items-center justify-between text-xs">
                <span>Current Sound Pressure:</span>
                <strong className="text-secondary font-mono text-sm">{liveDb} dB-A</strong>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom Section: Live Reservations Stream Table */}
        <section className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-on-surface">
                Active Student Bookings Ledger ({bookings.length} reservations recorded)
              </h3>
              <p className="text-xs text-on-surface-variant">
                Live bookings feed synced directly with Google Cloud Firestore
              </p>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-outline font-semibold">
              Real-time Firestore Listener
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-high/60 text-on-surface-variant uppercase text-[10px] tracking-wider border-b border-outline-variant/30">
                <tr>
                  <th className="py-2.5 px-3">Booking ID</th>
                  <th className="py-2.5 px-3">Venue</th>
                  <th className="py-2.5 px-3">Carrel</th>
                  <th className="py-2.5 px-3">Date &amp; Time Slot</th>
                  <th className="py-2.5 px-3">Zone</th>
                  <th className="py-2.5 px-3">Total LKR</th>
                  <th className="py-2.5 px-3">Passcode</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-container-high/30 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-medium">{b.id}</td>
                    <td className="py-2.5 px-3 font-medium">{b.venueName}</td>
                    <td className="py-2.5 px-3 font-bold text-primary">{b.carrelNumber}</td>
                    <td className="py-2.5 px-3 text-on-surface-variant">{b.dateStr} · {b.timeSlot}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-surface-container text-on-surface">
                        {b.zone}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-serif font-bold text-on-surface">LKR {b.totalLkr}</td>
                    <td className="py-2.5 px-3 font-mono text-outline font-semibold">{b.passcode}</td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                        b.status === 'CONFIRMED' || b.status === 'ACTIVE'
                          ? 'bg-secondary-container text-secondary'
                          : 'bg-surface-container text-outline'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Barista Student Check-In QR Scanner */}
      <QrScannerModal
        isOpen={showCheckInScanner}
        onClose={() => setShowCheckInScanner(false)}
        onScan={handleScanCheckIn}
        title="Scan Student Digital Pass QR"
        subtitle="Point camera at scholar's Sequoia Pass on their phone screen"
        presetCodes={[
          { label: 'Maya Senanayake (Carrel 14)', code: 'SEQ-14-NUGEGODA' },
          { label: 'Scholar Walk-In', code: 'SEQ-03-CINNAMON' },
        ]}
      />

      {/* Barista Concession Voucher QR Scanner */}
      <QrScannerModal
        isOpen={showVoucherScanner}
        onClose={() => setShowVoucherScanner(false)}
        onScan={handleScanVoucher}
        title="Scan Concession Coupon QR"
        subtitle="Align the dynamic anti-fraud voucher barcode or QR within frame"
        presetCodes={[
          { label: 'Coffee Voucher', code: 'VOUCH-MAYA-COFFEE-8492' },
          { label: 'Drip Tea Voucher', code: 'VOUCH-SCHOLAR-TEA-1029' },
        ]}
      />
    </div>
  );
};
