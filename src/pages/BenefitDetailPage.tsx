import React, { useState, useEffect } from 'react';
import { Benefit } from '../models/types';
import { generateConcessionToken, markTokenAsRedeemed, ConcessionToken } from '../utils/voucherSecurity';
import { haptics } from '../utils/haptics';

interface BenefitDetailPageProps {
  benefit: Benefit;
  onBack: () => void;
}

export const BenefitDetailPage: React.FC<BenefitDetailPageProps> = ({
  benefit,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(600); // 10 minutes window
  const [isActivated, setIsActivated] = useState(false);
  const [token, setToken] = useState<ConcessionToken | null>(null);
  const [isClaimedByStaff, setIsClaimedByStaff] = useState(false);

  useEffect(() => {
    if (!isActivated || isClaimedByStaff) return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isActivated, isClaimedByStaff]);

  const handleActivate = () => {
    haptics.vibrate([40, 60]);
    haptics.playCalibrationChime(528, 0.5);
    const newToken = generateConcessionToken(benefit.id, 'student-maya', 10);
    setToken(newToken);
    setIsActivated(true);
  };

  const handleStaffClaim = () => {
    if (token) {
      markTokenAsRedeemed(token.serial);
      setIsClaimedByStaff(true);
      haptics.vibrate([60, 40, 80]);
    }
  };

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const remainingSecs = (secs % 60).toString().padStart(2, '0');
    return `${mins}:${remainingSecs}`;
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Top Badge & Header */}
      <div className="text-center pt-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant/50 text-[10px] font-semibold uppercase tracking-wider text-primary mb-2">
          <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            local_florist
          </span>
          <span>Partner Sanctuary Benefit</span>
        </div>
        <h1 className="font-serif text-3xl font-semibold text-on-surface tracking-tight">
          {benefit.partnerName}
        </h1>
        <p className="text-xs text-on-surface-variant max-w-[280px] mx-auto mt-0.5 leading-relaxed">
          {benefit.subtitle}
        </p>
      </div>

      {/* Tactile Single-Use Voucher Card */}
      <div className="p-5 rounded-2xl bg-surface-container-low shadow-[inset_0_2px_5px_rgba(52,38,32,0.06),0_1px_0_rgba(255,255,255,0.8)] border border-outline-variant/30 flex flex-col items-center text-center space-y-3">
        {/* Coffee/Perk Icon */}
        <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner border border-surface-container-highest">
          <span className="material-symbols-outlined text-[26px]">local_cafe</span>
        </div>

        <div>
          <span className="text-[10px] uppercase tracking-widest text-secondary font-bold block">
            Active Study Pass Valid
          </span>
          <h2 className="font-serif text-xl font-semibold text-on-surface mt-0.5">
            Single-Use Pour Voucher
          </h2>
          <p className="text-xs text-on-surface-variant max-w-[260px] mx-auto mt-1">
            {benefit.entitlement}
          </p>
        </div>

        {/* Dynamic Activation Window Box */}
        <div className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px] text-primary">schedule</span>
            <span>Activation Window</span>
          </div>
          <span className="font-mono text-sm font-bold text-primary">
            {isClaimedByStaff
              ? 'REDEEMED'
              : isActivated
              ? formatCountdown(secondsRemaining)
              : '10 Minutes'}
          </span>
        </div>

        {/* Token Serial & Anti-Fraud Seal when active */}
        {isActivated && token && !isClaimedByStaff && (
          <div className="w-full p-3 rounded-xl bg-surface-container-lowest border border-primary/20 space-y-1.5 animate-fade-in text-left">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase tracking-wider text-outline font-semibold">
                Single-Use Token
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary-container text-secondary font-bold animate-pulse">
                Anti-Screenshot Live
              </span>
            </div>
            <p className="font-mono text-sm font-bold text-primary tracking-wider text-center py-1">
              {token.serial}
            </p>
            <p className="text-[10px] text-on-surface-variant text-center">
              Verification PIN: <strong className="font-mono">{token.verificationCode}</strong>
            </p>
          </div>
        )}

        {/* Activation & Redemption Buttons */}
        {!isActivated ? (
          <button
            type="button"
            onClick={handleActivate}
            className="w-full py-3.5 px-4 rounded-xl bg-primary text-on-primary font-semibold text-xs tracking-wide shadow-md hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>Activate voucher at counter</span>
          </button>
        ) : !isClaimedByStaff ? (
          <div className="w-full space-y-2">
            <div className="w-full p-2.5 rounded-xl bg-secondary-container/80 text-secondary text-xs font-semibold flex items-center justify-center gap-2 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span>Present to Barista Fellow · Active</span>
            </div>
            <button
              type="button"
              onClick={handleStaffClaim}
              className="w-full py-2.5 rounded-xl bg-surface-container-high text-on-surface text-xs font-semibold hover:bg-surface-container-highest border border-outline-variant/40 active:scale-[0.98] transition-all cursor-pointer"
            >
              Confirm Counter Redemption
            </button>
          </div>
        ) : (
          <div className="w-full p-3 rounded-xl bg-surface-container-high text-on-surface text-xs font-semibold flex items-center justify-center gap-2 animate-fade-in border border-outline-variant/40">
            <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
            <span>Voucher Claim Confirmed &amp; Stamped</span>
          </div>
        )}
      </div>

      {/* Rules & Policy List */}
      <div className="space-y-2.5">
        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-primary text-[20px] mt-0.5">menu_book</span>
          <div>
            <span className="text-[10px] uppercase font-bold text-outline block">The Entitlement</span>
            <p className="text-xs text-on-surface leading-relaxed">{benefit.entitlement}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">verified_user</span>
          <div>
            <span className="text-[10px] uppercase font-bold text-outline block">Terms &amp; Cadence</span>
            <p className="text-xs text-on-surface leading-relaxed">{benefit.terms}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-outline text-[20px] mt-0.5">schedule</span>
          <div>
            <span className="text-[10px] uppercase font-bold text-outline block">Current Schedule</span>
            <p className="text-xs text-on-surface leading-relaxed">{benefit.schedule}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-tertiary text-[20px] mt-0.5">store</span>
          <div>
            <span className="text-[10px] uppercase font-bold text-outline block">Sanctuary Outposts</span>
            <p className="text-xs text-on-surface leading-relaxed">{benefit.outposts}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
