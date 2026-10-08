import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Venue } from '../models/types';
import { CertificationBadge } from '../components/common/CertificationBadge';
import { AcousticBadge } from '../components/common/AcousticBadge';
import { FilterPill } from '../components/common/FilterPill';
import {
  calculateHaversineDistanceKm,
  getCurrentUserLocation,
  projectGpsToMapCanvas,
  openNavigationDirections,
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
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);

  // Map Navigation & Transformation States (Pan & Zoom)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mapLayer, setMapLayer] = useState<'carto' | 'acoustic' | 'transit'>('carto');
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  // Geolocation states
  const [userLocationGranted, setUserLocationGranted] = useState(false);
  const [showLocationAlert, setShowLocationAlert] = useState(false);
  const [userLocation, setUserLocation] = useState<GeoCoordinates | null>(null);
  const [userMapPos, setUserMapPos] = useState<{ mapX: number; mapY: number } | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const mapViewportRef = useRef<HTMLDivElement>(null);

  // Calculate live Haversine distances for each venue
  const venueDistances = useMemo(() => {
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
  const filteredVenues = useMemo(() => {
    return venues.filter((v) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q) ||
        v.facilities.some((f) => f.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (selectedFilter === 'silent') return v.auditInfo.acousticDb <= 38.5;
      if (selectedFilter === 'open-now') return v.currentAvailability.openNow;
      if (selectedFilter === 'hub') return v.certificationLevel === 'HUB';
      if (selectedFilter === 'nugegoda') return v.district.toLowerCase() === 'nugegoda';
      if (selectedFilter === 'cinnamon') return v.district.toLowerCase().includes('cinnamon');

      return true;
    });
  }, [venues, searchQuery, selectedFilter]);

  // Search auto-complete suggestions
  const searchSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return venues.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.facilities.some((f) => f.toLowerCase().includes(q))
    ).slice(0, 4);
  }, [venues, searchQuery]);

  // Selected venue object and carousel index
  const selectedVenue = venues.find((v) => v.id === selectedVenueId) || filteredVenues[0] || venues[0];
  const currentVenueIndex = filteredVenues.findIndex((v) => v.id === selectedVenue?.id);

  // Pan & Zoom Handlers
  const handleZoomIn = () => {
    setZoom((prev) => Math.min(2.8, Math.round((prev + 0.3) * 10) / 10));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(0.7, Math.round((prev - 0.3) * 10) / 10));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Fly to venue on map
  const flyToVenue = (venue: Venue) => {
    setSelectedVenueId(venue.id);
    setShowSearchSuggestions(false);
    // Center venue: canvas is 430 x 520, center is (215, 260)
    const targetX = (215 - venue.coordinates.mapX) * 0.85;
    const targetY = (260 - venue.coordinates.mapY) * 0.85;
    setPan({ x: targetX, y: targetY });
    setZoom(1.35);
  };

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch drag handlers (Mobile)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - pan.x, y: e.touches[0].clientY - pan.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    setPan({ x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Recenter to live GPS
  const handleRecenter = async () => {
    const { coords, isRealGps } = await getCurrentUserLocation();
    setUserLocation(coords);
    setUserLocationGranted(isRealGps);
    const canvasPos = projectGpsToMapCanvas(coords);
    setUserMapPos(canvasPos);

    // Pan to user position
    const targetX = (215 - canvasPos.mapX) * 0.8;
    const targetY = (260 - canvasPos.mapY) * 0.8;
    setPan({ x: targetX, y: targetY });
    setZoom(1.25);

    setShowLocationAlert(true);
    setStatusMessage(
      isRealGps
        ? `GPS Calibrated! Lat: ${coords.lat.toFixed(4)}, Lng: ${coords.lng.toFixed(4)} · Distances updated`
        : 'Centered to Colombo 07 University Corridor baseline'
    );
    setTimeout(() => setShowLocationAlert(false), 3800);
  };

  // Carousel Next/Prev Navigation
  const handleNextVenue = () => {
    if (filteredVenues.length === 0) return;
    const nextIdx = (currentVenueIndex + 1) % filteredVenues.length;
    flyToVenue(filteredVenues[nextIdx]);
  };

  const handlePrevVenue = () => {
    if (filteredVenues.length === 0) return;
    const prevIdx = (currentVenueIndex - 1 + filteredVenues.length) % filteredVenues.length;
    flyToVenue(filteredVenues[prevIdx]);
  };

  // Estimated walking minutes based on distance
  const getWalkMinutes = (distKm: number) => {
    return Math.max(3, Math.round(distKm * 12));
  };

  return (
    <div className="relative flex flex-col w-full flex-1 h-[calc(100dvh-8rem-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] min-h-[calc(100vh-8rem)] overflow-hidden">
      {/* Top Header & View Toggle Strip */}
      <div className="relative z-30 px-4 pt-3 pb-2 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest/40 flex flex-col gap-2">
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
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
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
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              MAP
            </button>
          </div>
        </div>

        {/* Global Search Bar with Autocomplete Dropdown */}
        <div className="relative w-full">
          <div className="relative flex items-center w-full h-10.5 rounded-full bg-surface-container-low px-3.5 gap-2 border border-surface-container-highest/60 focus-within:border-primary/50 shadow-[inset_0_2px_4px_rgba(52,38,32,0.06)]">
            <span className="material-symbols-outlined text-outline text-[18px]">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => setShowSearchSuggestions(true)}
              placeholder="Search district, silent carrels, or coffee..."
              className="w-full bg-transparent border-none text-xs text-on-surface placeholder:text-outline focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchSuggestions(false);
                }}
                className="text-outline hover:text-on-surface text-xs p-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown Menu */}
          {showSearchSuggestions && searchSuggestions.length > 0 && (
            <div className="absolute top-12 left-0 right-0 z-50 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-xl overflow-hidden animate-fade-in divide-y divide-outline-variant/20">
              {searchSuggestions.map((sug) => (
                <div
                  key={sug.id}
                  onClick={() => flyToVenue(sug)}
                  className="p-3 flex items-center justify-between hover:bg-surface-container cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[18px]">local_library</span>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-on-surface block leading-tight">
                        {sug.name}
                      </span>
                      <span className="text-[10px] text-outline">
                        {sug.district} · {sug.auditInfo.acousticDb} dB SPL
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    {venueDistances.get(sug.id) ?? sug.distanceKm} km
                  </span>
                </div>
              ))}
            </div>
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
            label="Cinnamon Gardens"
            isActive={selectedFilter === 'cinnamon'}
            onClick={() => setSelectedFilter('cinnamon')}
          />
          <FilterPill
            label="Nugegoda"
            isActive={selectedFilter === 'nugegoda'}
            onClick={() => setSelectedFilter('nugegoda')}
          />
          <FilterPill
            label="Sequoia Hubs"
            icon="local_library"
            isActive={selectedFilter === 'hub'}
            onClick={() => setSelectedFilter('hub')}
          />
        </div>
      </div>

      {/* Geolocation Feedback Toast */}
      {showLocationAlert && (
        <div className="absolute top-28 left-4 right-4 z-40 p-2.5 rounded-xl bg-surface-container-high/95 backdrop-blur-md border border-outline-variant/60 shadow-lg flex items-center justify-between text-xs text-on-surface animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[18px]">my_location</span>
            <span className="text-[11px] leading-snug">{statusMessage}</span>
          </div>
          <button onClick={() => setShowLocationAlert(false)} className="text-outline hover:text-on-surface cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* MAP VIEWPORT */}
      {viewMode === 'map' ? (
        <div
          ref={mapViewportRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className={`relative flex-1 w-full overflow-hidden bg-[#faf4ef] select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Transforming Map Canvas Wrapper (Pan & Zoom Synchronizer) */}
          <div
            className="absolute inset-0 flex items-center justify-center transition-transform duration-75 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            <div className="relative w-[430px] h-[520px]">
              {/* Architectural Vector Map Canvas */}
              <svg
                className="absolute inset-0 w-full h-full"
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
                  REID AVENUE · UOC
                </text>
                <text x="310" y="380" fill="#baa49c" fontSize="9" fontWeight="600" letterSpacing="0.1em" fontFamily="Inter">
                  NUGEGODA
                </text>

                {/* LAYER OVERLAY: Acoustic Decibel Heatmap (<38dB green calm bubbles) */}
                {mapLayer === 'acoustic' && (
                  <g className="animate-fade-in" opacity="0.75">
                    {filteredVenues.map((v) => (
                      <g key={`heat-${v.id}`}>
                        <circle
                          cx={v.coordinates.mapX}
                          cy={v.coordinates.mapY}
                          r={v.auditInfo.acousticDb <= 37 ? 68 : 48}
                          fill={v.auditInfo.acousticDb <= 37 ? 'rgba(85, 98, 76, 0.22)' : 'rgba(139, 70, 55, 0.18)'}
                        />
                        <circle
                          cx={v.coordinates.mapX}
                          cy={v.coordinates.mapY}
                          r={v.auditInfo.acousticDb <= 37 ? 36 : 26}
                          fill={v.auditInfo.acousticDb <= 37 ? 'rgba(85, 98, 76, 0.38)' : 'rgba(139, 70, 55, 0.32)'}
                        />
                      </g>
                    ))}
                  </g>
                )}

                {/* LAYER OVERLAY: Academic Walking Radii (500m & 1km from Reid Ave) */}
                {mapLayer === 'transit' && (
                  <g className="animate-fade-in" opacity="0.6">
                    <circle cx="160" cy="180" r="75" fill="none" stroke="#8b4637" strokeWidth="1.2" strokeDasharray="4 4" />
                    <text x="165" y="112" fill="#8b4637" fontSize="7.5" fontWeight="600" fontFamily="Inter">
                      500m (5-min walk radius)
                    </text>
                    <circle cx="160" cy="180" r="145" fill="none" stroke="#8b4637" strokeWidth="1.2" strokeDasharray="3 3" />
                    <text x="165" y="42" fill="#8b4637" fontSize="7.5" fontWeight="600" fontFamily="Inter">
                      1.0 km (10-min walk radius)
                    </text>
                  </g>
                )}
              </svg>

              {/* Interactive Tactile Venue Pins */}
              {filteredVenues.map((venue) => {
                const isSelected = venue.id === selectedVenue?.id;

                return (
                  <div
                    key={venue.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      flyToVenue(venue);
                    }}
                    style={{ top: `${venue.coordinates.mapY}px`, left: `${venue.coordinates.mapX}px` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                      isSelected ? 'z-30 scale-110' : 'z-10 hover:scale-105'
                    }`}
                  >
                    {/* Active Radiating Halo */}
                    {isSelected && (
                      <>
                        <div className="absolute -inset-4 rounded-full bg-primary/15 animate-ping pointer-events-none" />
                        <div className="absolute -inset-2 rounded-full bg-primary/20 blur-sm pointer-events-none" />
                      </>
                    )}

                    {/* Pin Pill with Acoustic Color Dot */}
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-md transition-all ${
                        isSelected
                          ? 'bg-primary text-on-primary border-on-primary/20 shadow-xl'
                          : 'bg-surface-container-lowest text-on-surface border-surface-container-highest/80 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          venue.auditInfo.acousticDb <= 37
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
                  <div className="w-7 h-7 rounded-full bg-primary/25 animate-ping absolute -inset-1" />
                  <div className="relative w-4.5 h-4.5 rounded-full bg-primary border-2 border-white shadow-lg flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                  <span className="absolute top-5 -left-8 px-1.5 py-0.5 rounded-md bg-surface text-[9px] font-bold text-primary shadow-sm border border-outline-variant/40 whitespace-nowrap">
                    You are here
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Floating Map Controls Dock (Top Right) */}
          <div className="absolute right-4 top-4 z-20 flex flex-col gap-2">
            {/* Layer Switcher Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLayerMenu(!showLayerMenu)}
                className={`w-10 h-10 rounded-full shadow-md border flex items-center justify-center transition-all cursor-pointer ${
                  mapLayer !== 'carto'
                    ? 'bg-primary text-white border-primary shadow-lg'
                    : 'bg-surface-container-lowest text-outline hover:text-primary border-outline-variant/40'
                }`}
                title="Map Layers"
              >
                <span className="material-symbols-outlined text-[19px]">layers</span>
              </button>

              {/* Layer Selection Flyout */}
              {showLayerMenu && (
                <div className="absolute right-12 top-0 rounded-2xl bg-surface-container-lowest p-2 shadow-xl border border-outline-variant/40 space-y-1 w-44 z-50 animate-fade-in">
                  <button
                    type="button"
                    onClick={() => {
                      setMapLayer('carto');
                      setShowLayerMenu(false);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                      mapLayer === 'carto' ? 'bg-primary text-white' : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">map</span>
                    <span>Street Standard</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMapLayer('acoustic');
                      setShowLayerMenu(false);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                      mapLayer === 'acoustic' ? 'bg-primary text-white' : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                    <span>Acoustic Heatmap</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMapLayer('transit');
                      setShowLayerMenu(false);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                      mapLayer === 'transit' ? 'bg-primary text-white' : 'text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">directions_walk</span>
                    <span>Walking Radii</span>
                  </button>
                </div>
              )}
            </div>

            {/* Recenter to GPS */}
            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Recenter map"
              className="w-10 h-10 rounded-full bg-surface-container-lowest shadow-md border border-outline-variant/40 flex items-center justify-center text-outline hover:text-primary active:scale-95 transition-all cursor-pointer"
              title="Calibrate GPS Location"
            >
              <span className="material-symbols-outlined text-[19px]">my_location</span>
            </button>

            {/* Zoom In */}
            <button
              type="button"
              onClick={handleZoomIn}
              className="w-10 h-10 rounded-full bg-surface-container-lowest shadow-md border border-outline-variant/40 flex items-center justify-center text-outline hover:text-primary active:scale-95 transition-all cursor-pointer"
              title="Zoom In"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
            </button>

            {/* Zoom Out */}
            <button
              type="button"
              onClick={handleZoomOut}
              className="w-10 h-10 rounded-full bg-surface-container-lowest shadow-md border border-outline-variant/40 flex items-center justify-center text-outline hover:text-primary active:scale-95 transition-all cursor-pointer"
              title="Zoom Out"
            >
              <span className="material-symbols-outlined text-[20px]">remove</span>
            </button>

            {/* Reset Zoom */}
            {zoom !== 1 && (
              <button
                type="button"
                onClick={handleResetView}
                className="w-10 h-10 rounded-full bg-surface-container-lowest shadow-md border border-outline-variant/40 flex items-center justify-center text-[10px] font-bold text-primary active:scale-95 transition-all cursor-pointer"
                title="Reset View"
              >
                1x
              </button>
            )}
          </div>

          {/* Bottom Sheet Venue Preview (Interactive Carousel) */}
          {selectedVenue && (
            <div className="absolute bottom-3 left-4 right-4 z-30 animate-slide-up">
              <div className="clay-surface rounded-2xl p-4 border border-surface-container-highest/90 backdrop-blur-md transition-all shadow-xl space-y-3">
                {/* Header Row with Previous/Next Arrows */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <CertificationBadge level={selectedVenue.certificationLevel} size="sm" />
                    <span className="text-[10px] text-outline uppercase font-semibold">
                      {currentVenueIndex + 1} of {filteredVenues.length}
                    </span>
                  </div>

                  {/* Carousel Quick Navigation */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrevVenue}
                      className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface active:scale-95 transition-all cursor-pointer"
                      title="Previous Sanctuary"
                    >
                      <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextVenue}
                      className="w-7 h-7 rounded-full bg-surface-container flex items-center justify-center text-outline hover:text-on-surface active:scale-95 transition-all cursor-pointer"
                      title="Next Sanctuary"
                    >
                      <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    </button>
                  </div>
                </div>

                {/* Title & Distance/Walking Strip */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-serif text-xl font-semibold text-on-surface tracking-tight truncate">
                      {selectedVenue.name}
                    </h2>
                    <p className="text-xs text-outline mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span className="material-symbols-outlined text-[14px] text-primary">near_me</span>
                      <span>
                        {selectedVenue.district} · {venueDistances.get(selectedVenue.id) ?? selectedVenue.distanceKm} km
                      </span>
                      <span>·</span>
                      <span className="text-secondary font-medium">
                        ~{getWalkMinutes(venueDistances.get(selectedVenue.id) ?? selectedVenue.distanceKm)} min walk
                      </span>
                    </p>
                  </div>

                  <AcousticBadge decibels={selectedVenue.auditInfo.acousticDb} />
                </div>

                {/* Metrics Row */}
                <div className="grid grid-cols-2 gap-2 text-left">
                  <div className="p-2.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/30">
                    <span className="text-[10px] text-outline uppercase font-semibold block">
                      Availability
                    </span>
                    <span className="text-xs font-semibold text-secondary flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                      {selectedVenue.currentAvailability.availableDesks} desks free
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/30">
                    <span className="text-[10px] text-outline uppercase font-semibold block">
                      Fellow Hourly Rate
                    </span>
                    <span className="text-xs font-semibold text-on-surface mt-0.5 block">
                      LKR {selectedVenue.pricing.passHourlyLkr}{' '}
                      <span className="text-[10px] font-normal text-outline">/ hr</span>
                    </span>
                  </div>
                </div>

                {/* Action Buttons: Directions, Reserve, Details */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openNavigationDirections(selectedVenue.coordinates, selectedVenue.address)}
                    className="py-2.5 px-2 rounded-xl bg-surface-container text-on-surface text-xs font-semibold flex items-center justify-center gap-1 border border-outline-variant/40 hover:bg-white active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-primary">directions</span>
                    <span>Route</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onBookVenue(selectedVenue.id)}
                    className="py-2.5 px-2 rounded-xl bg-primary-container text-on-primary text-xs font-semibold flex items-center justify-center gap-1 hover:bg-primary active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">bookmark_add</span>
                    <span>Reserve</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectVenue(selectedVenue.id)}
                    className="py-2.5 px-2 rounded-xl bg-primary text-on-primary text-xs font-semibold flex items-center justify-center gap-1 hover:opacity-95 shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    <span>Details</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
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
