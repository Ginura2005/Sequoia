/**
 * Geolocation and Mapping Utilities for Sequoia Sanctuaries.
 * Implements real Haversine distance calculations and navigational routing intents.
 */

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

/**
 * Calculates Great-Circle distance between two points using the Haversine formula.
 * @returns Distance in kilometers, rounded to 1 decimal place.
 */
export function calculateHaversineDistanceKm(
  coord1: GeoCoordinates,
  coord2: GeoCoordinates
): number {
  const R = 6371; // Earth's mean radius in km
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const lat1Rad = (coord1.lat * Math.PI) / 180;
  const lat2Rad = (coord2.lat * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) *
      Math.sin(dLng / 2) *
      Math.cos(lat1Rad) *
      Math.cos(lat2Rad);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10;
}

/**
 * Obtains user's current GPS location via the Browser Geolocation API.
 * Defaults to safe Colombo 07 coordinates if permission is denied or unavailable.
 */
export async function getCurrentUserLocation(): Promise<{
  coords: GeoCoordinates;
  isRealGps: boolean;
}> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ coords: { lat: 6.9085, lng: 79.8654 }, isRealGps: false });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          coords: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          isRealGps: true,
        });
      },
      () => {
        // Fallback: Colombo 07 University of Colombo Reid Avenue corridor
        resolve({ coords: { lat: 6.9085, lng: 79.8654 }, isRealGps: false });
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  });
}

/**
 * Maps GPS Latitude and Longitude to normalized SVG Canvas Coordinates (0..430, 0..520).
 * Bounded to the greater Colombo study district (lat ~6.86 to 6.93, lng ~79.84 to 79.91).
 */
export function projectGpsToMapCanvas(coords: GeoCoordinates): { mapX: number; mapY: number } {
  const minLat = 6.865;
  const maxLat = 6.925;
  const minLng = 79.845;
  const maxLng = 79.905;

  // Clamped interpolation
  const clampedLat = Math.max(minLat, Math.min(maxLat, coords.lat));
  const clampedLng = Math.max(minLng, Math.min(maxLng, coords.lng));

  // Latitude is inverted on screen (higher lat = lower y)
  const normY = 1 - (clampedLat - minLat) / (maxLat - minLat);
  const normX = (clampedLng - minLng) / (maxLng - minLng);

  const mapX = Math.round(normX * 380 + 25);
  const mapY = Math.round(normY * 460 + 30);

  return { mapX, mapY };
}

/**
 * Opens real turn-by-turn navigation intent in Google Maps / Apple Maps.
 */
export function openNavigationDirections(
  destination: GeoCoordinates,
  address?: string
): void {
  const isApple =
    typeof navigator !== 'undefined' &&
    (/Mac|iPhone|iPod|iPad/.test(navigator.userAgent) ||
      (navigator.platform && /Mac|iPhone|iPod|iPad/.test(navigator.platform)));

  const query = address ? encodeURIComponent(address) : `${destination.lat},${destination.lng}`;

  let url = `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;

  if (isApple) {
    url = `https://maps.apple.com/?daddr=${destination.lat},${destination.lng}&q=${query}`;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
}
