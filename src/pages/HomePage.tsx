import React, { useState } from 'react';
import { Venue, StudentProfile } from '../models/types';
import { ClayCard } from '../components/common/ClayCard';
import { CertificationBadge } from '../components/common/CertificationBadge';
import { FilterPill } from '../components/common/FilterPill';
import { DebossedInput } from '../components/common/DebossedInput';

interface HomePageProps {
  student: StudentProfile;
  featuredVenue: Venue;
  onNavigateToVenue: (venueId: string) => void;
  onNavigateToSavings: () => void;
  onNavigateToSpaces: (query?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  student,
  featuredVenue,
  onNavigateToVenue,
  onNavigateToSavings,
  onNavigateToSpaces,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'silent' | 'group' | 'open-now'>('silent');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigateToSpaces(searchQuery);
    }
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-6 space-y-6">
      {/* Brand & Editorial Hero Header */}
      <section className="flex flex-col items-center text-center pt-2">
        {/* Official Botanical Leaf Emblem Card */}
        <div className="w-28 h-16 rounded-xl bg-surface-container-low flex flex-col items-center justify-center p-2 mb-3 shadow-[0_2px_8px_rgba(52,38,32,0.04),inset_0_1.5px_0_rgba(255,255,255,0.8)] border border-surface-container-highest/60">
          <div className="w-6 h-6 mb-0.5">
            <img
              src="/assets/brand/sequoia-leaf.png"
              alt="Sequoia Leaf"
              className="w-full h-full object-contain filter drop-shadow-sm"
            />
          </div>
          <span className="font-serif text-xs tracking-wider text-primary font-semibold">SEQUOIA</span>
          <span className="text-[8px] uppercase tracking-widest text-on-surface-variant/70">Study Network</span>
        </div>

        {/* Quiet Sub-greeting */}
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-on-surface-variant/70 mb-1">
          Good morning, {student.name.split(' ')[0]}
        </p>

        {/* Editorial Sanctuary Headline */}
        <h1 className="font-serif text-3xl font-semibold text-on-surface tracking-tight leading-tight">
          Find your focus.
        </h1>
      </section>

      {/* Tactile Clay Search & Pill Controls */}
      <section className="flex flex-col gap-3 w-full">
        <form onSubmit={handleSearchSubmit} className="w-full">
          <DebossedInput
            placeholder="Where do you want to study?"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            showFilterBtn
            onFilterClick={() => onNavigateToSpaces()}
          />
        </form>

        {/* Restrained Clay Filter Pills */}
        <div className="flex items-center gap-2 pt-0.5">
          <FilterPill
            label="Silent"
            isActive={activeFilter === 'silent'}
            onClick={() => {
              setActiveFilter('silent');
              onNavigateToSpaces('silent');
            }}
          />
          <FilterPill
            label="Group"
            isActive={activeFilter === 'group'}
            onClick={() => {
              setActiveFilter('group');
              onNavigateToSpaces('collab');
            }}
          />
          <FilterPill
            label="Open now"
            isActive={activeFilter === 'open-now'}
            onClick={() => {
              setActiveFilter('open-now');
              onNavigateToSpaces('open-now');
            }}
          />
        </div>
      </section>

      {/* Curated Single Recommendation (Strict Minimalism) */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] uppercase tracking-widest text-on-surface-variant/70 font-semibold">
            Nearby
          </span>
          <span className="text-xs text-primary font-medium tracking-wide">
            Curated for deep work
          </span>
        </div>

        {/* Featured Sanctuary Card (Level 1 Molded Clay Surface) */}
        <ClayCard
          level={1}
          className="overflow-hidden cursor-pointer group"
          onClick={() => onNavigateToVenue(featuredVenue.id)}
        >
          {/* Serene Architectural Photography Space */}
          <div className="relative w-full h-52 overflow-hidden bg-surface-container">
            <img
              src={featuredVenue.images.hero}
              alt={featuredVenue.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Soft Vignette Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-on-surface/50 via-transparent to-transparent pointer-events-none" />

            {/* Overlaid Minimal Certification Badge */}
            <div className="absolute top-3 left-3">
              <CertificationBadge level={featuredVenue.certificationLevel} size="sm" />
            </div>

            {/* Price Plaque (Tactile overlay) */}
            <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-on-surface/85 backdrop-blur-md shadow-md">
              <span className="text-xs text-surface font-semibold">
                LKR {featuredVenue.pricing.walkInHourlyLkr}{' '}
                <span className="text-surface/75 text-[10px] font-normal">/ hr</span>
              </span>
            </div>
          </div>

          {/* Venue Information Details */}
          <div className="flex flex-col p-4 gap-2.5 bg-surface-container-low shadow-[inset_0_1.5px_0_rgba(255,255,255,0.7)]">
            <div>
              <h2 className="font-serif text-xl font-semibold text-on-surface tracking-tight group-hover:text-primary transition-colors">
                {featuredVenue.name}
              </h2>
              <p className="text-xs text-on-surface-variant flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[15px] text-primary">
                  location_on
                </span>
                {featuredVenue.district} · {featuredVenue.distanceKm} km
              </p>
            </div>

            {/* Facility Chips */}
            <div className="flex flex-wrap items-center gap-1.5 py-0.5">
              {featuredVenue.facilities.slice(0, 3).map((facility, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.8 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-medium"
                >
                  {facility}
                </span>
              ))}
            </div>

            {/* Action Row */}
            <div className="flex items-center justify-between pt-1 border-t border-surface-container-highest/60">
              <div className="flex items-center gap-1.5 text-secondary text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                <span>{featuredVenue.currentAvailability.availableDesks} desks available now</span>
              </div>

              {/* Tactile Primary Clay Action Pill */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateToVenue(featuredVenue.id);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary-container text-on-primary text-xs font-semibold shadow-[0_4px_14px_rgba(139,70,55,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-primary transition-all active:scale-95"
              >
                <span>View space</span>
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </ClayCard>
      </section>

      {/* Bottom Personal Summary (Debossed Clay Strip) */}
      <section className="pt-1">
        <button
          type="button"
          onClick={onNavigateToSavings}
          className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-surface-container shadow-[inset_0_2px_4px_rgba(52,38,32,0.06),0_1px_0_rgba(255,255,255,0.6)] hover:bg-surface-container-high transition-all active:scale-[0.99] text-left"
        >
          {/* Monthly Focus Metrics */}
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-primary select-none">
              schedule
            </span>
            <span className="text-xs text-on-surface-variant">
              <strong className="font-semibold text-on-surface">
                {student.stats.monthlyHoursFocused}h
              </strong>{' '}
              focused this month
            </span>
          </div>

          {/* Divider Pip */}
          <span className="w-1 h-1 rounded-full bg-outline-variant" />

          {/* Financial Savings Metrics */}
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-secondary select-none">
              savings
            </span>
            <span className="text-xs text-on-surface-variant">
              <strong className="font-semibold text-on-surface">
                LKR {student.stats.monthlySavingsLkr.toLocaleString()}
              </strong>{' '}
              saved
            </span>
          </div>
        </button>
      </section>
    </div>
  );
};
