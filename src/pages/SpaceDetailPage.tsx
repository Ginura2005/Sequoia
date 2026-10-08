import React from 'react';
import { Venue } from '../models/types';
import { CertificationBadge } from '../components/common/CertificationBadge';

interface SpaceDetailPageProps {
  venue: Venue;
  onBack: () => void;
  onBook: () => void;
  onDirections: () => void;
}

export const SpaceDetailPage: React.FC<SpaceDetailPageProps> = ({
  venue,
  onBook,
  onDirections,
}) => {
  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Venue Title & Pricing Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-serif text-2xl font-semibold text-on-surface tracking-tight">
              {venue.name}
            </h1>
            <CertificationBadge level={venue.certificationLevel} size="sm" />
          </div>
          <p className="text-xs text-on-surface-variant flex items-center gap-1">
            <span className="material-symbols-outlined text-[15px] text-primary">location_on</span>
            {venue.district} · {venue.distanceKm} km away
          </p>
        </div>

        {/* Pricing Badge */}
        <div className="text-right flex-shrink-0">
          <span className="font-serif text-xl font-semibold text-primary block leading-none">
            LKR {venue.pricing.passHourlyLkr}
          </span>
          <span className="text-[10px] text-outline">/ hr (Pass Rate)</span>
        </div>
      </div>

      {/* Acoustic & Facility Highlights Grid */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 rounded-2xl bg-surface-container-low text-center shadow-sm border border-surface-container-highest/60 flex flex-col items-center">
          <span className="material-symbols-outlined text-primary text-[20px] mb-1">graphic_eq</span>
          <span className="font-serif text-base font-semibold text-on-surface leading-tight">
            {venue.auditInfo.acousticDb} dB
          </span>
          <span className="text-[10px] text-outline mt-0.5">Deep Silence</span>
        </div>

        <div className="p-3 rounded-2xl bg-surface-container-low text-center shadow-sm border border-surface-container-highest/60 flex flex-col items-center">
          <span className="material-symbols-outlined text-secondary text-[20px] mb-1">desk</span>
          <span className="font-serif text-base font-semibold text-on-surface leading-tight">
            {venue.currentAvailability.availableDesks} Open
          </span>
          <span className="text-[10px] text-outline mt-0.5">Carrels free</span>
        </div>

        <div className="p-3 rounded-2xl bg-surface-container-low text-center shadow-sm border border-surface-container-highest/60 flex flex-col items-center">
          <span className="material-symbols-outlined text-tertiary text-[20px] mb-1">wifi</span>
          <span className="font-serif text-base font-semibold text-on-surface leading-tight">
            200 Mbps
          </span>
          <span className="text-[10px] text-outline mt-0.5">Low Latency</span>
        </div>
      </div>

      {/* Serene Photography Gallery */}
      <div className="space-y-2">
        <span className="text-[11px] uppercase tracking-wider text-outline font-semibold block px-1">
          Sanctuary Environment
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="relative rounded-2xl overflow-hidden h-36 bg-surface-container group">
            <img
              src={venue.images.hero}
              alt="Teak Carrel"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-on-surface/80 backdrop-blur-md text-surface text-[10px] font-medium">
              Teak Carrels
            </span>
          </div>

          <div className="relative rounded-2xl overflow-hidden h-36 bg-surface-container group">
            <img
              src={venue.images.carrel}
              alt="Garden Alcove"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-on-surface/80 backdrop-blur-md text-surface text-[10px] font-medium">
              Reading Alcove
            </span>
          </div>
        </div>
      </div>

      {/* Facilities & Amenities Checklist */}
      <div className="p-4 rounded-2xl bg-surface-container-low shadow-sm border border-outline-variant/30 space-y-2.5">
        <span className="text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold block">
          Audited Facilities
        </span>
        <div className="grid grid-cols-2 gap-2 text-xs text-on-surface">
          {venue.facilities.map((facility, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-secondary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                check_circle
              </span>
              <span>{facility}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Academic Reviews */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-serif text-lg font-semibold text-on-surface">
            Verified Academic Reviews
          </h2>
          <div className="flex items-center gap-1 text-xs text-outline">
            <span className="font-semibold text-primary">★ 4.8</span>
            <span>({venue.auditInfo.verifiedFellowsCount} Fellows)</span>
          </div>
        </div>

        {/* Review Badges */}
        <div className="flex flex-wrap gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-secondary-container/70 text-on-secondary-container text-[10px] font-semibold">
            Audited &lt;40dB
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant text-[10px] font-semibold">
            Ergonomic Seating
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant text-[10px] font-semibold">
            Focus Verified
          </span>
        </div>

        {/* Review Cards */}
        {venue.reviews.map((review) => (
          <div
            key={review.id}
            className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-xs font-semibold">
                  {review.avatarLetter}
                </div>
                <div>
                  <span className="text-xs font-semibold text-on-surface">{review.authorName}</span>
                  <span className="text-[10px] text-outline ml-1.5">✓ {review.authorRole}</span>
                </div>
              </div>
              <span className="text-[10px] text-outline">{review.timeAgo}</span>
            </div>
            <p className="text-xs text-on-surface-variant italic leading-relaxed">
              "{review.content}"
            </p>
          </div>
        ))}
      </div>

      {/* Floating Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 max-w-md mx-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] bg-surface/90 backdrop-blur-xl border-t border-x border-surface-container-highest/60 shadow-lg">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onDirections}
            className="col-span-1 py-3.5 px-3 rounded-full bg-surface-container-high text-on-surface text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">near_me</span>
            <span>Directions</span>
          </button>
          <button
            type="button"
            onClick={onBook}
            className="col-span-2 py-3.5 px-4 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-md flex items-center justify-center gap-2 hover:bg-primary-container active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">event_seat</span>
            <span>Book desk now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
