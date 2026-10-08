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

  const totalSavings = student.stats.monthlySavingsLkr;
  const deskSavings = Math.round(totalSavings * 0.48);
  const roasterySavings = Math.round(totalSavings * 0.38);
  const printSavings = Math.max(0, totalSavings - deskSavings - roasterySavings);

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

  const handleExportStatement = () => {
    const reportText = [
      '==================================================',
      '      SEQUOIA STUDY FELLOWSHIP SCHOLASTIC LEDGER   ',
      '==================================================',
      `Fellow: ${student.name} (${student.memberId})`,
      `Institution: ${student.university} · ${student.faculty}`,
      `Billing Cycle: Current Month`,
      '--------------------------------------------------',
      `Total Monthly Savings: LKR ${totalSavings.toLocaleString()}`,
      `Hours Focused: ${student.stats.monthlyHoursFocused}h logged in quiet zones`,
      `Focus Sessions: ${student.stats.sessionsCount} sessions`,
      `Sequoia Points: ${student.stats.totalPoints} pts`,
      '--------------------------------------------------',
      `Breakdown:`,
      `  • Desk Sessions & Carrels:         LKR ${deskSavings.toLocaleString()}`,
      `  • Collegiate Roastery Concessions: LKR ${roasterySavings.toLocaleString()}`,
      `  • Archival Paper & Printing:       LKR ${printSavings.toLocaleString()}`,
      '--------------------------------------------------',
      `Certified under Sequoia Cinnamon Gardens Chapter Charter.`,
      `Generated: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}`,
      '==================================================',
    ].join('\n');

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sequoia-scholastic-ledger-${student.memberId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Hero Header & Value Ledger */}
      <section className="text-center relative pt-2 pb-4">
        {/* Subtle Leaf Mark Watermark */}
        <div className="absolute top-0 right-4 pointer-events-none opacity-15">
          <div className="w-16 h-16">
            <img
              src="/assets/brand/sequoia-leaf.png"
              alt="Sequoia Leaf Watermark"
              className="w-full h-full object-contain"
            />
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
              LKR {deskSavings.toLocaleString()}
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
                  {Math.max(1, student.stats.sessionsCount)} daily pour-overs claimed during sessions
                </p>
              </div>
            </div>
            <span className="font-serif text-base font-semibold text-primary">
              LKR {roasterySavings.toLocaleString()}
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
                  Complimentary cotton rag thesis draft quota
                </p>
              </div>
            </div>
            <span className="font-serif text-base font-semibold text-primary">
              LKR {printSavings.toLocaleString()}
            </span>
          </div>
          <div className="pt-2 border-t border-surface-container-highest/60 flex items-center justify-between text-[11px] text-outline">
            <span>Free weekly print quota</span>
            <span className="text-secondary font-semibold">Complimentary</span>
          </div>
        </div>
      </div>

      {/* Share / Export Actions */}
      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          type="button"
          onClick={handleShare}
          className="py-3.5 px-3 rounded-full bg-surface-container-high text-on-surface text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 hover:bg-surface-container-highest active:scale-95 transition-all border border-outline-variant/40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-primary">share</span>
          <span>{copied ? 'Copied!' : 'Share Ledger'}</span>
        </button>

        <button
          type="button"
          onClick={handleExportStatement}
          className="py-3.5 px-3 rounded-full bg-surface-container-high text-on-surface text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 hover:bg-surface-container-highest active:scale-95 transition-all border border-outline-variant/40 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-secondary">download</span>
          <span>Export Report</span>
        </button>
      </div>
    </div>
  );
};
