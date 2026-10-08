import React, { useState } from 'react';
import { Benefit, BenefitCategory } from '../models/types';

interface BenefitsPageProps {
  benefits: Benefit[];
  onSelectBenefit: (benefitId: string) => void;
  onBack: () => void;
}

export const BenefitsPage: React.FC<BenefitsPageProps> = ({
  benefits,
  onSelectBenefit,
}) => {
  const [activeCategory, setActiveCategory] = useState<BenefitCategory>('all');

  const filteredBenefits = benefits.filter((b) => {
    if (activeCategory === 'all') return true;
    return b.category === activeCategory;
  });

  const featuredBenefit = benefits.find((b) => b.isFeatured) || benefits[0];

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Editorial Header */}
      <div>
        <span className="text-[10px] uppercase tracking-widest text-outline font-semibold">
          Collegiate Guild Ledger
        </span>
        <h1 className="font-serif text-2xl font-semibold text-primary tracking-tight mt-0.5">
          Good things for students.
        </h1>
        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
          Quiet, intentional concessions curated with our regional institutions and artisan spaces.
        </p>

        {/* Category Pill Filter Toggles */}
        <div className="flex items-center gap-2 pt-3 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
              activeCategory === 'all'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            All Perks
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('brew')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
              activeCategory === 'brew'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Study &amp; Brew
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('tools')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
              activeCategory === 'tools'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Academic Tools
          </button>
        </div>
      </div>

      {/* Featured Highlight Card */}
      {featuredBenefit && (
        <div
          onClick={() => onSelectBenefit(featuredBenefit.id)}
          className="clay-card rounded-2xl p-5 border border-outline-variant/30 shadow-md cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              Active Pass Perk
            </span>
            <span className="text-[10px] uppercase tracking-widest text-outline font-semibold">
              {featuredBenefit.perkNumber}
            </span>
          </div>

          <div className="space-y-0.5 mb-4">
            <span className="text-[11px] uppercase tracking-wider text-primary font-semibold block">
              Complimentary Daily
            </span>
            <h2 className="font-serif text-xl font-semibold text-on-surface group-hover:text-primary transition-colors">
              {featuredBenefit.title}
            </h2>
            <p className="text-xs text-on-surface-variant">
              {featuredBenefit.subtitle}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-container flex items-center justify-between border border-surface-container-highest shadow-inner">
            <div>
              <span className="text-[10px] text-outline block">Guild member benefit</span>
              <span className="text-xs font-medium text-on-surface">1 cup per study session</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectBenefit(featuredBenefit.id);
              }}
              className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-sm active:scale-95 transition-all cursor-pointer hover:bg-primary-container"
            >
              Present Pass
            </button>
          </div>
        </div>
      )}

      {/* Curated Privileges List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-serif text-lg font-semibold text-on-surface">Guild Privileges</h3>
          <span className="text-[10px] text-outline uppercase tracking-wider">
            {filteredBenefits.length} Available Today
          </span>
        </div>

        {filteredBenefits.map((benefit) => (
          <div
            key={benefit.id}
            onClick={() => onSelectBenefit(benefit.id)}
            className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm cursor-pointer hover:bg-surface-container transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface-container-highest text-primary text-[10px] font-semibold">
                  {benefit.discountBadge}
                </span>
                <h4 className="font-serif text-base font-semibold text-on-surface leading-snug">
                  {benefit.title}
                </h4>
                <p className="text-xs text-on-surface-variant">{benefit.subtitle}</p>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="text-[10px] text-outline block">Avg saving</span>
                <span className="font-serif text-base font-semibold text-secondary">
                  LKR {benefit.avgSavingLkr}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2.5 flex items-center justify-between border-t border-surface-container-highest/60 text-xs">
              <span className="text-[11px] text-outline flex items-center gap-1">
                <span className="material-symbols-outlined text-[15px]">menu_book</span>
                In-store voucher
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectBenefit(benefit.id);
                }}
                className="px-3.5 py-1 rounded-full bg-surface-container-lowest text-on-surface font-semibold text-xs shadow-sm border border-outline-variant/30 hover:bg-white active:scale-95 transition-all cursor-pointer"
              >
                Redeem
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
