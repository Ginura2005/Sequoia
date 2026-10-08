import React, { useState, useRef } from 'react';
import { StudentProfile } from '../models/types';
import { downloadDigitalWalletPass } from '../utils/walletPass';
import { haptics } from '../utils/haptics';
import { QrScannerModal } from '../components/common/QrScannerModal';

interface PassPageProps {
  student: StudentProfile;
  onNavigateToBenefits: () => void;
  onNavigateToRewards: () => void;
  onNavigateToSavings: () => void;
}

export const PassPage: React.FC<PassPageProps> = ({
  student,
  onNavigateToBenefits,
  onNavigateToRewards,
  onNavigateToSavings,
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showCredentialModal, setShowCredentialModal] = useState(false);
  const [showGateQrScanner, setShowGateQrScanner] = useState(false);
  const [selectedEntitlement, setSelectedEntitlement] = useState<{
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    icon: string;
  } | null>(null);
  const [nfcBroadcasting, setNfcBroadcasting] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 3D Perspective Pointer Tilt Effect
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = (-y / rect.height) * 10;
    const rotateY = (x / rect.width) * 10;
    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  const handleQrWellClick = () => {
    haptics.vibrate([30, 40, 50]);
    haptics.playCalibrationChime(528, 0.6);
    setShowCredentialModal(true);
  };

  const handleAddToWallet = () => {
    downloadDigitalWalletPass(student);
    showToast(`Pass credential downloaded · Ready for Apple & Google Wallet`);
  };

  const handleBroadcastNfc = async () => {
    setNfcBroadcasting(true);
    await haptics.scanNfcBeacon(student.memberId);
    setNfcBroadcasting(false);
    showToast(`NFC Beacon transmitted for Fellow ${student.name}`);
  };

  const handleScanGateQr = async (gateCode: string) => {
    await haptics.scanNfcBeacon(gateCode);
    showToast(`Turnstile [${gateCode}] Unlocked! Welcome to Sequoia.`);
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Editorial Screen Header */}
      <div className="text-center flex flex-col items-center pt-2">
        <span className="text-[10px] uppercase tracking-widest text-primary font-semibold mb-1">
          Collegiate Access Credential
        </span>
        <h1 className="font-serif text-3xl font-semibold text-on-surface tracking-tight">
          Sequoia Pass
        </h1>
        <p className="text-xs text-on-surface-variant max-w-[280px] mt-1 leading-relaxed">
          Your tactile student identity &amp; contactless sanctuary access token.
        </p>
      </div>

      {/* Hero Tactile Clay Card Container with Gyro Tilt */}
      <div className="relative w-full perspective-1000">
        {/* Ambient Underglow */}
        <div className="absolute -inset-1.5 bg-gradient-to-b from-primary-fixed/40 via-surface-container-high/60 to-surface-dim/40 rounded-2xl blur-xl opacity-75 -z-10" />

        {/* Molded Clay Pass Card */}
        <div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative w-full bg-surface-container rounded-2xl p-5 shadow-[0px_16px_36px_-6px_rgba(52,38,32,0.12),0px_4px_12px_-2px_rgba(52,38,32,0.06),inset_0px_1.5px_0px_0px_rgba(255,255,255,0.85),inset_0px_-2px_4px_0px_rgba(52,38,32,0.05)] border border-outline-variant/30 transition-transform duration-200 ease-out select-none overflow-hidden"
        >
          {/* Card Header Strip: Brand Asset & Status Tier */}
          <div className="flex items-start justify-between gap-3 pb-3">
            <div className="flex flex-col">
              <div className="w-24 h-8 rounded-lg bg-surface-container-lowest/70 p-1 flex items-center justify-center shadow-inner border border-surface-container-highest/60">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4">
                    <img
                      src="/assets/brand/sequoia-leaf.png"
                      alt="Sequoia Leaf"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="font-serif text-xs font-semibold text-primary">SEQUOIA</span>
                </div>
              </div>
              <span className="text-[9px] uppercase tracking-widest text-on-surface-variant/80 font-semibold mt-1">
                Study Fellowship
              </span>
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container shadow-sm border border-secondary/20">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                <span className="text-[10px] font-bold text-on-secondary-container uppercase tracking-wider">
                  Sequoia Plus
                </span>
              </div>
              <div className="flex items-center gap-1 bg-surface-container-lowest/80 px-2 py-0.5 rounded-full text-[10px] font-semibold text-secondary shadow-sm">
                <span>ACTIVE</span>
                <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
              </div>
            </div>
          </div>

          {/* Divider Inset Line */}
          <div className="w-full h-[1px] bg-outline-variant/30 my-1 shadow-[0_1px_0_rgba(255,255,255,0.8)]" />

          {/* Identity Details & Ceramic QR Well */}
          <div className="pt-2 flex items-center justify-between gap-3">
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[10px] text-primary font-semibold uppercase tracking-wider">
                {student.studentType}
              </span>
              <h2 className="font-serif text-2xl font-semibold text-on-surface leading-tight truncate mt-0.5">
                {student.name}
              </h2>
              <div className="mt-1.5 space-y-0.5">
                <p className="text-xs font-medium text-on-surface-variant truncate">
                  {student.university}
                </p>
                <p className="text-[11px] text-on-surface-variant/70 truncate">
                  {student.faculty}
                </p>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="text-[10px] font-mono font-semibold text-on-surface-variant bg-surface-container-lowest/90 px-2 py-0.5 rounded-md shadow-sm border border-outline-variant/30">
                  {student.memberId}
                </span>
                <span className="text-[10px] text-on-surface-variant/70">
                  {student.enrolledSince}
                </span>
              </div>
            </div>

            {/* Recessed Ceramic QR Well with Tap Interaction */}
            <button
              type="button"
              onClick={handleQrWellClick}
              className="group flex-shrink-0 flex flex-col items-center justify-center p-2.5 rounded-xl bg-surface-container-low shadow-[inset_0_2px_4px_rgba(52,38,32,0.09),0_1px_0_rgba(255,255,255,0.7)] border border-surface-container-highest active:scale-95 transition-all text-left cursor-pointer"
              title="Tap to view verifiable credential"
            >
              {/* Minimalist Vector QR Code */}
              <div className="w-20 h-20 bg-surface-container-lowest p-1 rounded-lg border border-outline-variant/30 flex items-center justify-center">
                <svg className="w-full h-full text-on-surface" viewBox="0 0 100 100" fill="none">
                  {/* Top-Left Finder */}
                  <rect x="10" y="10" width="24" height="24" rx="4" className="fill-current text-primary-container" />
                  <rect x="14" y="14" width="16" height="16" rx="2" className="fill-surface-container-low" />
                  <rect x="18" y="18" width="8" height="8" rx="1.5" className="fill-current text-primary-container" />
                  {/* Top-Right Finder */}
                  <rect x="66" y="10" width="24" height="24" rx="4" className="fill-current text-primary-container" />
                  <rect x="70" y="14" width="16" height="16" rx="2" className="fill-surface-container-low" />
                  <rect x="74" y="18" width="8" height="8" rx="1.5" className="fill-current text-primary-container" />
                  {/* Bottom-Left Finder */}
                  <rect x="10" y="66" width="24" height="24" rx="4" className="fill-current text-primary-container" />
                  <rect x="14" y="70" width="16" height="16" rx="2" className="fill-surface-container-low" />
                  <rect x="18" y="74" width="8" height="8" rx="1.5" className="fill-current text-primary-container" />
                  {/* Academic Pattern Matrix */}
                  <rect x="40" y="12" width="6" height="6" rx="1.5" className="fill-current text-on-surface" />
                  <rect x="50" y="12" width="6" height="12" rx="1.5" className="fill-current text-on-surface" />
                  <rect x="42" y="24" width="14" height="6" rx="1.5" className="fill-current text-on-surface" />
                  <rect x="40" y="38" width="8" height="8" rx="2" className="fill-current text-secondary" />
                  <rect x="52" y="38" width="12" height="6" rx="1.5" className="fill-current text-on-surface" />
                  <rect x="40" y="52" width="14" height="6" rx="1.5" className="fill-current text-on-surface" />
                  <rect x="58" y="52" width="8" height="14" rx="1.5" className="fill-current text-primary" />
                  <rect x="40" y="66" width="6" height="18" rx="1.5" className="fill-current text-on-surface" />
                  <rect x="50" y="72" width="14" height="6" rx="1.5" className="fill-current text-on-surface" />
                  <rect x="68" y="68" width="8" height="8" rx="2" className="fill-current text-on-surface" />
                </svg>
              </div>

              {/* NFC Micro-label */}
              <div className="mt-1 flex items-center justify-center gap-1 text-on-surface-variant/80">
                <span className="material-symbols-outlined text-[13px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  contactless
                </span>
                <span className="text-[9px] uppercase tracking-wider font-semibold">Tap · NFC</span>
              </div>
            </button>
          </div>

          {/* Card Footer Bar */}
          <div className="mt-3 pt-2.5 border-t border-outline-variant/30 flex items-center justify-between text-xs text-on-surface-variant">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[15px] text-primary">meeting_room</span>
              <span>Cinnamon Gardens Archive · 24/7 Access</span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-on-surface">#9284-SEC</span>
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleAddToWallet}
          className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-surface-container text-on-surface text-[11px] font-semibold shadow-sm hover:bg-surface-container-high active:scale-95 transition-all border border-outline-variant/40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px] text-primary">account_balance_wallet</span>
          <span>Wallet</span>
        </button>

        <button
          type="button"
          onClick={() => setShowGateQrScanner(true)}
          className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-surface-container text-on-surface text-[11px] font-semibold shadow-sm hover:bg-surface-container-high active:scale-95 transition-all border border-outline-variant/40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px] text-secondary">qr_code_scanner</span>
          <span>Scan Gate</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: 'Maya Senanayake - Sequoia Pass',
                text: 'Sequoia Study Network Fellowship Credential SQ-84920',
              }).catch(() => {});
            } else {
              showToast('Credential link copied to clipboard');
            }
          }}
          className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-surface-container text-on-surface text-[11px] font-semibold shadow-sm hover:bg-surface-container-high active:scale-95 transition-all border border-outline-variant/40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px] text-tertiary">ios_share</span>
          <span>Share</span>
        </button>
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="p-3 rounded-xl bg-secondary-container text-on-secondary-container flex items-center gap-2 text-xs font-medium animate-fade-in shadow-md">
          <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            verified
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Membership Benefits & Savings Snapshot */}
      <div className="bg-surface-container-low rounded-2xl p-4 shadow-sm border border-outline-variant/30 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-primary">savings</span>
            <h3 className="font-serif text-lg font-semibold text-on-surface">Fellowship Balance</h3>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-secondary font-semibold">
            Tier V Perks
          </span>
        </div>

        {/* Metrics Bento Pair */}
        <div className="grid grid-cols-2 gap-2.5">
          <div
            onClick={onNavigateToSavings}
            className="p-3 rounded-xl bg-surface-container-lowest/80 border border-outline-variant/30 flex flex-col cursor-pointer hover:bg-white transition-colors"
          >
            <span className="text-[10px] text-on-surface-variant uppercase font-semibold">Monthly Savings</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-serif text-xl font-semibold text-primary">
                LKR {student.stats.monthlySavingsLkr.toLocaleString()}
              </span>
            </div>
            <span className="text-[10px] text-secondary font-medium mt-1 flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[12px]">trending_up</span> 18% vs last month
            </span>
          </div>

          <div
            onClick={onNavigateToRewards}
            className="p-3 rounded-xl bg-surface-container-lowest/80 border border-outline-variant/30 flex flex-col cursor-pointer hover:bg-white transition-colors"
          >
            <span className="text-[10px] text-on-surface-variant uppercase font-semibold">Available Points</span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-serif text-xl font-semibold text-on-surface">
                {student.stats.totalPoints}
              </span>
              <span className="text-[10px] text-on-surface-variant">pts</span>
            </div>
            <span className="text-[10px] text-on-surface-variant mt-1 flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[12px] text-tertiary">spa</span> Academic Tier
            </span>
          </div>
        </div>

        {/* Quick Nav Links */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onNavigateToBenefits}
            className="flex items-center justify-between p-3 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[17px] text-primary">local_cafe</span>
              <span className="text-xs font-medium text-on-surface">Student Benefits</span>
            </div>
            <span className="material-symbols-outlined text-[16px] text-outline">chevron_right</span>
          </button>

          <button
            type="button"
            onClick={onNavigateToRewards}
            className="flex items-center justify-between p-3 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[17px] text-secondary">redeem</span>
              <span className="text-xs font-medium text-on-surface">Redeem Points</span>
            </div>
            <span className="material-symbols-outlined text-[16px] text-outline">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Active Venue Entitlements */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px] text-secondary">domain_verification</span>
            <span className="text-xs font-semibold text-on-surface">Active Venue Entitlements</span>
          </div>
          <span className="text-[10px] text-primary font-semibold">3 Spaces Unlocked</span>
        </div>

        {student.activeEntitlements.map((ent) => (
          <div
            key={ent.id}
            onClick={() => setSelectedEntitlement(ent)}
            className="flex items-center justify-between p-3 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm cursor-pointer hover:bg-surface-container transition-all active:scale-[0.99]"
            title="Tap to view access credentials"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface shadow-inner">
                <span className="material-symbols-outlined text-[18px] text-secondary">{ent.icon}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-on-surface block">{ent.title}</span>
                <span className="text-[11px] text-outline block">{ent.subtitle}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-secondary bg-surface-container-lowest px-2 py-0.5 rounded-full font-semibold shadow-sm">
                {ent.badge}
              </span>
              <span className="material-symbols-outlined text-[16px] text-outline">chevron_right</span>
            </div>
          </div>
        ))}
      </div>

      {/* Verifiable Credential & NFC Beacon Modal */}
      {showCredentialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xs p-5 rounded-3xl bg-surface shadow-2xl border border-surface-container-highest space-y-4 text-center">
            <button
              onClick={() => setShowCredentialModal(false)}
              className="absolute top-4 right-4 text-outline hover:text-on-surface p-1"
            >
              ✕
            </button>

            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-widest text-primary font-bold">
                Digital Credential Token
              </span>
              <h3 className="font-serif text-xl font-semibold text-on-surface mt-0.5">
                {student.name}
              </h3>
              <p className="text-xs text-on-surface-variant">{student.university}</p>
            </div>

            {/* High-Contrast Large Verifiable Token QR Well */}
            <div className="p-3 bg-surface-container-lowest rounded-2xl border border-outline-variant/40 shadow-inner inline-block mx-auto">
              <div className="w-40 h-40 flex items-center justify-center">
                <svg className="w-full h-full text-on-surface" viewBox="0 0 100 100" fill="none">
                  <rect x="8" y="8" width="28" height="28" rx="4" className="fill-current text-primary-container" />
                  <rect x="13" y="13" width="18" height="18" rx="2" className="fill-surface-container-lowest" />
                  <rect x="18" y="18" width="8" height="8" rx="1.5" className="fill-current text-primary-container" />

                  <rect x="64" y="8" width="28" height="28" rx="4" className="fill-current text-primary-container" />
                  <rect x="69" y="13" width="18" height="18" rx="2" className="fill-surface-container-lowest" />
                  <rect x="74" y="18" width="8" height="8" rx="1.5" className="fill-current text-primary-container" />

                  <rect x="8" y="64" width="28" height="28" rx="4" className="fill-current text-primary-container" />
                  <rect x="13" y="69" width="18" height="18" rx="2" className="fill-surface-container-lowest" />
                  <rect x="18" y="74" width="8" height="8" rx="1.5" className="fill-current text-primary-container" />

                  {/* Matrix */}
                  <rect x="42" y="12" width="8" height="8" rx="2" className="fill-current text-secondary" />
                  <rect x="42" y="26" width="16" height="8" rx="2" className="fill-current text-on-surface" />
                  <rect x="42" y="42" width="16" height="16" rx="3" className="fill-current text-primary" />
                  <rect x="64" y="42" width="12" height="8" rx="2" className="fill-current text-on-surface" />
                  <rect x="12" y="42" width="16" height="8" rx="2" className="fill-current text-on-surface" />
                  <rect x="42" y="66" width="8" height="22" rx="2" className="fill-current text-on-surface" />
                  <rect x="58" y="66" width="28" height="8" rx="2" className="fill-current text-secondary" />
                  <rect x="68" y="80" width="18" height="8" rx="2" className="fill-current text-primary" />
                </svg>
              </div>
            </div>

            <div className="space-y-0.5">
              <span className="font-mono text-xs font-semibold text-primary block">
                TOKEN: {student.memberId}·VERIFIED
              </span>
              <span className="text-[10px] text-outline block">
                Cryptographically Signed · Valid 2026/27 Academic Term
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 w-full">
              <button
                type="button"
                disabled={nfcBroadcasting}
                onClick={handleBroadcastNfc}
                className="py-2.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold border border-outline-variant/40 hover:bg-white flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-primary">contactless</span>
                <span>{nfcBroadcasting ? 'Broadcasting...' : 'NFC Tap'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCredentialModal(false);
                  setShowGateQrScanner(true);
                }}
                className="py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-sm hover:opacity-95 flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
                <span>Scan Gate QR</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sanctuary Entitlement Detail Drawer */}
      {selectedEntitlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xs p-5 rounded-3xl bg-surface shadow-2xl border border-surface-container-highest space-y-4 text-center">
            <button
              onClick={() => setSelectedEntitlement(null)}
              className="absolute top-4 right-4 text-outline hover:text-on-surface p-1"
            >
              ✕
            </button>

            <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[24px]">{selectedEntitlement.icon}</span>
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-lg font-semibold text-on-surface">
                {selectedEntitlement.title}
              </h3>
              <p className="text-xs text-on-surface-variant">{selectedEntitlement.subtitle}</p>
            </div>

            <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30 text-left space-y-1">
              <span className="text-[10px] uppercase font-bold text-outline block">Passcode / Beacon</span>
              <p className="font-mono text-xs font-bold text-primary">#9284-SEC · Cinnamon Gardens Hub</p>
              <p className="text-[10px] text-on-surface-variant">Entrance turnstiles calibrate automatically upon NFC proximity or QR scan.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('#9284-SEC');
                  showToast('Passcode copied');
                  setSelectedEntitlement(null);
                }}
                className="py-2.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high border border-outline-variant/40 active:scale-95 transition-all cursor-pointer"
              >
                Copy Key
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedEntitlement(null);
                  setShowGateQrScanner(true);
                }}
                className="py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold hover:opacity-95 shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                Scan Turnstile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sanctuary Gate Turnstile QR Scanner */}
      <QrScannerModal
        isOpen={showGateQrScanner}
        onClose={() => setShowGateQrScanner(false)}
        onScan={handleScanGateQr}
        title="Scan Turnstile Gate QR"
        subtitle="Align the QR code on the sanctuary entrance gate turnstile within frame"
        presetCodes={[
          { label: 'Cinnamon Gardens Gate', code: 'GATE-CINNAMON-GARDENS-01' },
          { label: 'Nugegoda Sanctum Gate', code: 'GATE-NUGEGODA-02' },
          { label: 'Colombo 07 Turnstile', code: 'GATE-COLOMBO-07-MAIN' },
        ]}
      />
    </div>
  );
};
