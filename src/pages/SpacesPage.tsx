import React, { useState } from 'react';
import { Venue } from '../models/types';
import { CertificationBadge } from '../components/common/CertificationBadge';
import { AcousticBadge } from '../components/common/AcousticBadge';
import { FilterPill } from '../components/common/FilterPill';
import {
  calculateHaversineDistanceKm,
  getCurrentUserLocation,
  projectGpsToMapCanvas,
  GeoCoordinates,
} from '../utils/geo';

interface SpacesPageProps {
  venues: Venue[];
  onSelectVenue: (venueId: string) => void;
  onBookVenue: (venueId: string) => void;
  initialQuery?: string;
}

export const SpacesPage: React.FC<SpacesPageProps> = ({
  venues,
  onSelectVenue,
  onBookVenue,
  initialQuery = '',
}) => {
  const isFilterParam = ['silent', 'open-now', 'hub', 'all'].includes(initialQuery.toLowerCase());
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedFilter, setSelectedFilter] = useState<string>(isFilterParam ? initialQuery.toLowerCase() : 'all');
  const [searchQuery, setSearchQuery] = useState(isFilterParam ? '' : initialQuery);
  const [selectedVenueId, setSelectedVenueId] = useState<string>(venues[0]?.id || 'venue-focus-room');
  const [userLocationGranted, setUserLocationGranted] = useState(false);
  const [showLocationAlert, setShowLocationAlert] = useState(false);
  const [userLocation, setUserLocation] = useState<GeoCoordinates | null>(null);
  const [userMapPos, setUserMapPos] = useState<{ mapX: number; mapY: number } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Calculate live Haversine distances for each venue
  const venueDistances = React.useMemo(() => {
    const map = new Map<string, number>();
    venues.forEach((v) => {
      if (userLocation) {
        const d = calculateHaversineDistanceKm(userLocation, v.coordinates);
        map.set(v.id, d);
      } else {
        map.set(v.id, v.distanceKm);
      }
    });
    return map;
  }, [venues, userLocation]);

  // Filter venues based on query and filter pill
  const filteredVenues = venues.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.facilities.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedFilter === 'silent') return v.auditInfo.acousticDb <= 38.5;
    if (selectedFilter === 'open-now') return v.currentAvailability.openNow;
    if (selectedFilter === 'hub') return v.certificationLevel === 'HUB';

    return true;
  });

  const selectedVenue = venues.find((v) => v.id === selectedVenueId) || venues[0];

  const handleRecenter = async () => {
    const { coords, isRealGps } = await getCurrentUserLocation();
    setUserLocation(coords);
    setUserLocationGranted(isRealGps);
    const canvasPos = projectGpsToMapCanvas(coords);
    setUserMapPos(canvasPos);

    setShowLocationAlert(true);
    setStatusMessage(
      isRealGps
        ? `GPS coordinates calibrated (Lat: ${coords.lat.toFixed(4)}, Lng: ${coords.lng.toFixed(4)}). Distances updated!`
        : 'Centered to Colombo 07 University Corridor baseline coordinates'
    );
    setTimeout(() => setShowLocationAlert(false), 3500);
  };

  return (
    <div className="relative flex flex-col w-full flex-1 h-[calc(100dvh-8rem-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] min-h-[calc(100vh-8rem)] overflow-hidden">
      {/* Top Search & Filter Bar */}
      <div className="relative z-20 px-4 pt-3 pb-2 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest/40 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-outline font-semibold">
              Study Sanctuaries
            </span>
            <h1 className="font-serif text-2xl font-semibold text-on-surface tracking-tight leading-none mt-0.5">
              Find a space.
            </h1>
          </div>

          {/* LIST | MAP Tactile Switcher */}
          <div className="inline-flex p-1 rounded-full bg-surface-container-high border border-outline-variant/40 shadow-inner">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-4 py-1 rounded-full text-xs font-semibold transition-all ${
                viewMode === 'list'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              LIST
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-4 py-1 rounded-full text-xs font-semibold transition-all ${
                viewMode === 'map'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              MAP
            </button>
          </div>
        </div>

        {/* Tactile Search Field */}
        <div className="relative flex items-center w-full h-11 rounded-full bg-surface-container-low px-3.5 gap-2.5 border border-surface-container-highest/60 focus-within:border-primary/50 shadow-[inset_0_2px_4px_rgba(52,38,32,0.06)]">
          <span className="material-symbols-outlined text-outline text-[18px]">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search district, silent carrels, or pods"
            className="w-full bg-transparent border-none text-xs text-on-surface placeholder:text-outline focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-outline hover:text-on-surface text-xs p-1"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>

        {/* Filter Chips Scroll Tray */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <FilterPill
            label="All Sanctuaries"
            isActive={selectedFilter === 'all'}
            onClick={() => setSelectedFilter('all')}
          />
          <FilterPill
            label="Silent (<38dB)"
            icon="volume_off"
            isActive={selectedFilter === 'silent'}
            onClick={() => setSelectedFilter('silent')}
          />
          <FilterPill
            label="Open Now"
            isActive={selectedFilter === 'open-now'}
            onClick={() => setSelectedFilter('open-now')}
          />
          <FilterPill
            label="Sequoia Hubs"
            icon="local_library"
            isActive={selectedFilter === 'hub'}
            onClick={() => setSelectedFilter('hub')}
          />
        </div>
      </div>

      {/* Geolocation feedback toast */}
      {showLocationAlert && (
        <div className="absolute top-28 left-4 right-4 z-40 p-2.5 rounded-xl bg-surface-container-high/95 backdrop-blur-md border border-outline-variant/60 shadow-lg flex items-center justify-between text-xs text-on-surface animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[18px]">my_location</span>
            <span className="text-[11px] leading-snug">{statusMessage}</span>
          </div>
          <button onClick={() => setShowLocationAlert(false)} className="text-outline hover:text-on-surface">
            ✕
          </button>
        </div>
      )}

      {/* MAP VIEWPORT */}
      {viewMode === 'map' ? (
        <div className="relative flex-1 w-full overflow-hidden bg-[#faf4ef]">
          {/* Architectural Vector Map Canvas (Colombo District Layout matching Stitch) */}
          <svg
            className="absolute inset-0 w-full h-full object-cover"
            viewBox="0 0 430 520"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="waterGrad" cx="0%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#eddcd4" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#f5e8e2" stopOpacity="0.2" />
              </radialGradient>
              <pattern id="gridPattern" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#eedcd5" strokeWidth="0.5" strokeOpacity="0.6" />
              </pattern>
            </defs>

            {/* Architectural Ground */}
            <rect width="100%" height="100%" fill="#fcf7f3" />
            <rect width="100%" height="100%" fill="url(#gridPattern)" />

            {/* Indian Ocean Shoreline */}
            <path d="M -30,0 C 15,140 25,280 -10,520 L -80,520 L -80,0 Z" fill="url(#waterGrad)" />
            <path d="M -30,0 C 15,140 25,280 -10,520" stroke="#dfc9c0" strokeWidth="1.5" strokeDasharray="3 3" />

            {/* Galle Road Corridor */}
            <path d="M 45,0 C 65,160 70,300 48,520" stroke="#edd8d0" strokeWidth="6" strokeLinecap="round" />
            <path d="M 45,0 C 65,160 70,300 48,520" stroke="#fffcf9" strokeWidth="2.5" strokeLinecap="round" />

            {/* Duplication Road */}
            <path d="M 110,0 C 122,170 128,310 115,520" stroke="#edd8d0" strokeWidth="4.5" />
            <path d="M 110,0 C 122,170 128,310 115,520" stroke="#fffcf9" strokeWidth="1.5" />

            {/* Reid Avenue / Independence Square Area */}
            <path d="M 110,130 C 160,140 240,165 310,140" stroke="#ebd6ce" strokeWidth="3" />
            <path d="M 230,0 C 220,130 205,260 210,520" stroke="#ebd6ce" strokeWidth="4" />
            <path d="M 230,0 C 220,130 205,260 210,520" stroke="#fffcf9" strokeWidth="1.5" />

            {/* Havelock / High Level Rd to Nugegoda */}
            <path d="M 170,220 C 240,280 320,380 430,420" stroke="#ecd7cf" strokeWidth="5" />
            <path d="M 170,220 C 240,280 320,380 430,420" stroke="#fffcf9" strokeWidth="2" />

            {/* Cinnamon Gardens Quadrant */}
            <rect x="225" y="85" width="110" height="75" rx="16" fill="#f5e6df" fillOpacity="0.55" />
            <circle cx="280" cy="122" r="24" fill="#eed9cf" fillOpacity="0.45" />

            {/* Viharamahadevi Park Greenery */}
            <rect x="180" y="25" width="80" height="48" rx="12" fill="#e2ebd8" fillOpacity="0.5" />
            <text x="188" y="53" fill="#697a5e" fontSize="8" fontWeight="600" letterSpacing="0.08em" fontFamily="Inter">
              SANCTUARY PARK
            </text>

            {/* District Typography */}
            <text x="32" y="70" fill="#baa49c" fontSize="9" fontWeight="600" letterSpacing="0.1em" fontFamily="Inter">
              KOLLUPITIYA
            </text>
            <text x="238" y="102" fill="#baa49c" fontSize="9" fontWeight="600" letterSpacing="0.12em" fontFamily="Inter">
              CINNAMON GARDENS
            </text>
            <text x="145" y="175" fill="#c4afa7" fontSize="8.5" fontWeight="500" letterSpacing="0.06em" fontFamily="Inter">
              REID AVENUE
            </text>
            <text x="310" y="380" fill="#baa49c" fontSize="9" fontWeight="600" letterSpacing="0.1em" fontFamily="Inter">
              NUGEGODA
            </text>
          </svg>

          {/* Interactive Tactile Venue Pins */}
          {filteredVenues.map((venue) => {
            const isSelected = venue.id === selectedVenueId;

            return (
              <div
                key={venue.id}
                onClick={() => setSelectedVenueId(venue.id)}
                style={{ top: `${venue.coordinates.mapY}px`, left: `${venue.coordinates.mapX}px` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 ${
                  isSelected ? 'z-30 scale-105' : 'z-10 hover:scale-105'
                }`}
              >
                {/* Active Radiating Halo */}
                {isSelected && (
                  <>
                    <div className="absolute -inset-4 rounded-full bg-primary/10 animate-ping pointer-events-none" />
                    <div className="absolute -inset-2 rounded-full bg-primary/15 blur-sm pointer-events-none" />
                  </>
                )}

                {/* Pin Pill */}
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-md transition-all ${
                    isSelected
                      ? 'bg-primary text-on-primary border-on-primary/20 shadow-xl'
                      : 'bg-surface-container-lowest text-on-surface border-surface-container-highest/80'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      venue.auditInfo.acousticDb < 37
                        ? isSelected
                          ? 'bg-secondary-fixed'
                          : 'bg-secondary'
                        : isSelected
                        ? 'bg-white'
                        : 'bg-primary-container'
                    }`}
                  />
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {venue.name} · {venue.auditInfo.acousticDb} dB
                  </span>
                </div>

                {/* Pedestal Pointer */}
                <div
                  className={`w-2 h-2 rotate-45 mx-auto -mt-1 rounded-xs ${
                    isSelected ? 'bg-primary' : 'bg-surface-container-lowest'
                  }`}
                />
              </div>
            );
          })}

          {/* Live User Location Pin */}
          {userMapPos && (
            <div
              style={{ top: `${userMapPos.mapY}px`, left: `${userMapPos.mapX}px` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
            >
              <div className="w-6 h-6 rounded-full bg-primary/25 animate-ping absolute -inset-1" />
              <div className="relative w-4 h-4 rounded-full bg-primary border-2 border-white shadow-lg flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>
              <span className="absolute top-4 -left-7 px-1.5 py-0.5 rounded-md bg-surface text-[9px] font-bold text-primary shadow-sm border border-outline-variant/40 whitespace-nowrap">
                You are here
              </span>
            </div>
          )}

          {/* Recenter & Layer Floating Controls */}
          <div className="absolute right-4 top-4 z-20 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Recenter map"
              className="w-10 h-10 rounded-full bg-surface-container-lowest shadow-md border border-outline-variant/40 flex items-center justify-center text-outline hover:text-primary active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-[19px]">my_location</span>
            </button>
          </div>

          {/* Bottom Sheet Venue Preview (Restrained Claymorphism) */}
          {selectedVenue && (
            <div className="absolute bottom-3 left-4 right-4 z-30">
              <div className="clay-surface rounded-2xl p-4 border border-surface-container-highest/90 backdrop-blur-md transition-all shadow-xl">
                {/* Sheet Drag Pip */}
                <div className="w-8 h-1 rounded-full bg-outline-variant/60 mx-auto -mt-1 mb-3" />

                {/* Header Row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <CertificationBadge level={selectedVenue.certificationLevel} size="sm" />
                    <h2 className="font-serif text-xl font-semibold text-on-surface tracking-tight mt-1 truncate">
                      {selectedVenue.name}
                    </h2>
                    <p className="text-xs text-outline mt-0.5 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">near_me</span>
                      {selectedVenue.district} · {venueDistances.get(selectedVenue.id) ?? selectedVenue.distanceKm} km away
                    </p>
                  </div>

                  <AcousticBadge decibels={selectedVenue.auditInfo.acousticDb} />
                </div>

                {/* Divider */}
                <div className="h-px w-full bg-surface-container-highest/80 my-3" />

                {/* Metrics Row */}
                <div className="grid grid-cols-2 gap-2 text-left mb-3">
                  <div className="p-2.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/30">
                    <span className="text-[10px] text-outline uppercase font-semibold block">
                      Availability
                    </span>
                    <span className="text-xs font-semibold text-secondary flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                      {selectedVenue.currentAvailability.availableDesks} desks free now
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/30">
                    <span className="text-[10px] text-outline uppercase font-semibold block">
                      Pass Member Rate
                    </span>
                    <span className="text-xs font-semibold text-on-surface mt-0.5 block">
                      LKR {selectedVenue.pricing.passHourlyLkr}{' '}
                      <span className="text-[10px] font-normal text-outline">/ hr</span>
                    </span>
                  </div>
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  onClick={() => onSelectVenue(selectedVenue.id)}
                  className="w-full py-3 px-4 rounded-xl bg-primary text-on-primary font-semibold text-xs flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.99] transition-all shadow-md"
                >
                  <span>View space details</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 pb-6">
          {filteredVenues.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl text-outline mb-2">
                location_off
              </span>
              <p className="font-serif text-lg text-on-surface">No sanctuaries found</p>
              <p className="text-xs text-outline mt-1 max-w-[240px]">
                We are actively auditing and certifying new collegiate spaces in this district.
              </p>
            </div>
          ) : (
            filteredVenues.map((venue) => (
              <div
                key={venue.id}
                onClick={() => onSelectVenue(venue.id)}
                className="clay-card rounded-2xl overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <div className="relative h-40 w-full overflow-hidden bg-surface-container">
                  <img
                    src={venue.images.hero}
                    alt={venue.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <CertificationBadge level={venue.certificationLevel} size="sm" />
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-on-surface/85 backdrop-blur-md text-surface text-xs font-semibold shadow-md">
                    LKR {venue.pricing.passHourlyLkr} / hr
                  </div>
                </div>

                <div className="p-3.5 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-on-surface">
                        {venue.name}
                      </h3>
                      <p className="text-xs text-outline flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                        {venue.district} · {venueDistances.get(venue.id) ?? venue.distanceKm} km
                      </p>
                    </div>
                    <AcousticBadge decibels={venue.auditInfo.acousticDb} size="sm" />
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {venue.facilities.slice(0, 3).map((f, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[10px]"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-surface-container-highest/60">
                    <span className="text-xs text-secondary font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                      {venue.currentAvailability.availableDesks} desks free
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookVenue(venue.id);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary text-xs font-semibold shadow-sm hover:bg-primary active:scale-95 transition-all"
                    >
                      Book desk
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
