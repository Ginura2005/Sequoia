import React, { useState } from 'react';
import { Reward, ScholasticRoutine } from '../models/types';

interface RewardsPageProps {
  currentPoints: number;
  rewards: Reward[];
  waysToEarn: ScholasticRoutine[];
  onClaimReward: (rewardId: string, cost: number) => void;
  onBack: () => void;
}

export interface ClaimedVoucherModalData {
  reward: Reward;
  serialCode: string;
}

export const RewardsPage: React.FC<RewardsPageProps> = ({
  currentPoints,
  rewards,
  waysToEarn,
  onClaimReward,
}) => {
  const [claimedReward, setClaimedReward] = useState<string | null>(null);
  const [activeVoucher, setActiveVoucher] = useState<ClaimedVoucherModalData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  const handleClaim = (reward: Reward) => {
    if (currentPoints >= reward.pointsCost) {
      const serialCode = `SEQ-${reward.id.slice(4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      onClaimReward(reward.id, reward.pointsCost);
      setClaimedReward(reward.title);
      setActiveVoucher({ reward, serialCode });
      setTimeout(() => setClaimedReward(null), 3500);
    }
  };

  const handleRoutineClick = (routine: ScholasticRoutine) => {
    if (routine.id === 'earn-peer-referral') {
      const shareUrl = `${window.location.origin}/#/home?ref=FELLOW-MAYA-8492`;
      if (navigator.share) {
        navigator.share({
          title: 'Join Sequoia Fellowship',
          text: 'Join Sequoia with my scholar code FELLOW-MAYA-8492 for subsidized carrels and daily pour-over perks.',
          url: shareUrl,
        }).catch(() => {});
      } else {
        navigator.clipboard?.writeText(shareUrl);
      }
      showToast('Referral invite copied! Share with fellow scholars (+50 pts).');
    } else if (routine.id === 'earn-deep-study') {
      showToast('Reserve a carrel in Spaces and complete 2h+ focus to claim +10 pts.');
    } else {
      showToast('Seminar attendance verified automatically at chapter entrance beacon.');
    }
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Editorial Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-outline font-semibold">
            Scholastic Registry
          </span>
          <h1 className="font-serif text-2xl font-semibold text-on-surface tracking-tight mt-0.5">
            Your rewards.
          </h1>
        </div>
        <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner">
          <span className="material-symbols-outlined text-[18px]">history_edu</span>
        </div>
      </div>

      {/* Hero Ledger Clay Plaque */}
      <div className="relative w-full rounded-2xl bg-surface-container-high p-5 shadow-[0_8px_24px_-4px_rgba(52,38,32,0.08),0_2px_6px_-1px_rgba(52,38,32,0.04)] border border-outline-variant/40 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-surface-container-lowest/80 pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-1.5 text-on-surface-variant text-[11px] uppercase tracking-wider font-semibold mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>Active Standing</span>
          </div>

          <div className="font-serif text-5xl font-semibold text-primary tracking-tight my-1 leading-none">
            {currentPoints}
          </div>

          <div className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant font-bold">
            Sequoia Points
          </div>

          {/* Progress Bar */}
          <div className="w-full mt-4 space-y-1.5">
            <div className="w-full h-2 rounded-full bg-surface-container-highest shadow-inner overflow-hidden p-[1px]">
              <div
                className="h-full rounded-full bg-primary-container transition-all duration-700"
                style={{ width: `${Math.min(100, (currentPoints / 1000) * 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-on-surface-variant px-1">
              <span className="font-semibold text-on-surface">Fellow Scholar</span>
              <span>{Math.max(0, 1000 - currentPoints)} points to next tier</span>
            </div>
          </div>
        </div>
      </div>

      {/* Claim Toast */}
      {claimedReward && (
        <div className="p-3 rounded-xl bg-secondary-container text-on-secondary-container flex items-center gap-2 text-xs font-medium animate-fade-in shadow-md">
          <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            verified
          </span>
          <span>Claimed {claimedReward}! Pass updated.</span>
        </div>
      )}

      {/* Curated Rewards Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-serif text-lg font-semibold text-on-surface">Curated Rewards</h2>
          <span className="text-[10px] text-outline uppercase tracking-wider">
            {rewards.length} Available
          </span>
        </div>

        {rewards.map((reward) => {
          const isEligible = currentPoints >= reward.pointsCost;
          const pointsNeeded = reward.pointsCost - currentPoints;

          return (
            <div
              key={reward.id}
              className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm space-y-3"
            >
              <div className="flex gap-3 items-start">
                <div className="w-14 h-14 rounded-xl bg-surface-container flex-shrink-0 flex items-center justify-center text-primary shadow-inner">
                  <span className="material-symbols-outlined text-[26px]">{reward.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        isEligible
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-surface-container text-outline'
                      }`}
                    >
                      {isEligible ? 'Eligible' : `${reward.pointsCost} pts`}
                    </span>
                    {!isEligible && (
                      <span className="text-[10px] text-primary font-medium">
                        {pointsNeeded} pts away
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-base font-semibold text-on-surface mt-1 truncate">
                    {reward.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant truncate">{reward.subtitle}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-surface-container-highest/60 flex items-center justify-between">
                <span className="text-[11px] text-outline flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  {reward.locationAccess}
                </span>

                {isEligible ? (
                  <button
                    type="button"
                    onClick={() => handleClaim(reward)}
                    className="px-4 py-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-sm hover:bg-primary-container active:scale-95 transition-all"
                  >
                    Claim pass
                  </button>
                ) : (
                  <div className="flex items-center gap-1 text-[11px] text-outline font-medium px-3 py-1 rounded-full bg-surface-container">
                    <span className="material-symbols-outlined text-[14px]">lock</span>
                    <span>Locked</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ways to Earn (Scholastic Routine) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-serif text-lg font-semibold text-on-surface">Ways to Earn</h2>
          <span className="text-[10px] text-outline uppercase tracking-wider">
            Scholastic Routine
          </span>
        </div>

        {waysToEarn.map((routine) => (
          <div
            key={routine.id}
            onClick={() => handleRoutineClick(routine)}
            className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between cursor-pointer hover:bg-surface-container transition-all active:scale-[0.99]"
            title="Tap to view scholastic routine action"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner">
                <span className="material-symbols-outlined text-[20px]">{routine.icon}</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-on-surface">{routine.title}</h4>
                <p className="text-[11px] text-on-surface-variant leading-tight">{routine.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-serif font-semibold text-primary bg-surface-container px-2.5 py-1 rounded-full border border-outline-variant/30">
                +{routine.pointsReward} pts
              </span>
              <span className="material-symbols-outlined text-[16px] text-outline">chevron_right</span>
            </div>
          </div>
        ))}
      </div>

      {/* Routine Toast Feedback */}
      {toastMessage && (
        <div className="p-3 rounded-xl bg-secondary-container text-on-secondary-container flex items-center gap-2 text-xs font-medium animate-fade-in shadow-md">
          <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            verified
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Claimed Reward Voucher Modal */}
      {activeVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xs p-5 rounded-3xl bg-surface shadow-2xl border border-surface-container-highest space-y-4 text-center">
            <button
              onClick={() => setActiveVoucher(null)}
              className="absolute top-4 right-4 text-outline hover:text-on-surface p-1"
            >
              ✕
            </button>

            <div className="w-14 h-14 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center mx-auto shadow-md">
              <span className="material-symbols-outlined text-[28px]">{activeVoucher.reward.icon}</span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] uppercase tracking-widest text-secondary font-bold">
                Pass Entitlement Claimed
              </span>
              <h3 className="font-serif text-xl font-semibold text-on-surface">
                {activeVoucher.reward.title}
              </h3>
              <p className="text-xs text-on-surface-variant">{activeVoucher.reward.subtitle}</p>
            </div>

            {/* Attendant Scan Plaque */}
            <div className="p-3 bg-surface-container-low rounded-2xl border border-outline-variant/30 space-y-2">
              <span className="text-[10px] uppercase font-bold text-outline block">
                Carrel Attendant Scan Token
              </span>
              <div className="p-2 bg-surface-container-lowest rounded-xl flex items-center justify-center border border-outline-variant/20 shadow-inner">
                {/* Minimal Barcode Graphic */}
                <div className="flex items-center gap-1 h-8">
                  {[2, 4, 1, 3, 2, 5, 1, 3, 4, 2, 1, 4, 2].map((w, i) => (
                    <span key={i} className="bg-on-surface h-full rounded-xs" style={{ width: `${w * 2}px` }} />
                  ))}
                </div>
              </div>
              <p className="font-mono text-xs font-bold text-primary">{activeVoucher.serialCode}</p>
              <p className="text-[10px] text-on-surface-variant">
                Present to carrel attendant at {activeVoucher.reward.locationAccess}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                showToast(`Pass token ${activeVoucher.serialCode} saved to Active Entitlements`);
                setActiveVoucher(null);
              }}
              className="w-full py-3 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-md hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
            >
              Done · Saved to Pass
            </button>
          </div>
        </div>
      )}

      {/* Footer Bylaw Stamp */}
      <div className="text-center pt-2 pb-4 space-y-1 opacity-75">
        <div className="w-5 h-5 mx-auto mb-1">
          <img
            src="/assets/brand/sequoia-leaf.png"
            alt="Sequoia Guild Seal"
            className="w-full h-full object-contain opacity-75"
          />
        </div>
        <p className="text-[10px] text-on-surface-variant max-w-[260px] mx-auto leading-relaxed">
          Points reflect sustained scholastic dedication. Never expire while actively enrolled.
        </p>
        <span className="text-[9px] uppercase tracking-widest text-outline font-semibold block">
          Chapter VII · Guild By-Laws
        </span>
      </div>
    </div>
  );
};
