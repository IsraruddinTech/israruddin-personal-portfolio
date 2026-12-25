import type { PortfolioLocation } from '../data/locations';

/**
 * Builds a dynamic Google Maps search link from a full address or query string.
 */
export function buildGoogleMapsSearchUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
}

/**
 * Builds a dynamic Google Maps directions link targeting the given destination address.
 */
export function buildGoogleMapsDirectionsUrl(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address.trim())}`;
}

/**
 * Validates coordinates so Leaflet never plots null, NaN, or 0,0 markers.
 */
export function hasValidCoordinates(
  latitude: number | null,
  longitude: number | null
): boolean {
  if (latitude === null || longitude === null) return false;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  if (latitude === 0 && longitude === 0) return false;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return false;
  }
  return true;
}

/**
 * Formats coordinates cleanly for display, or returns a fallback label when unavailable.
 */
export function formatCoordinates(
  latitude: number | null,
  longitude: number | null
): string {
  if (!hasValidCoordinates(latitude, longitude)) {
    return 'Coordinates unavailable';
  }
  return `${latitude!.toFixed(6)}, ${longitude!.toFixed(6)}`;
}

/**
 * Returns the preferred Google Maps search string for a portfolio location.
 */
export function getLocationMapsQuery(location: PortfolioLocation): string {
  return location.googleMapsQuery ?? location.address;
}
