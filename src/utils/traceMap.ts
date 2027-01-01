import type { PortfolioLocation } from '../data/locations';
import { formatCoordinates, hasValidCoordinates } from './mapLinks';

export interface SiteClassification {
  siteNumber: string;
  siteCode: string;
  roleLabel: string;
  fullLabel: string;
  shortTitle: string;
}

const SITE_ROLE_BY_ID: Record<string, { roleLabel: string; shortTitle: string }> = {
  'smk-letris': {
    roleLabel: 'ORIGIN POINT',
    shortTitle: 'SMK Letris 2',
  },
  'uin-jakarta': {
    roleLabel: 'ACADEMIC BASE',
    shortTitle: 'UIN Jakarta',
  },
  'apotek-parakan': {
    roleLabel: 'OPERATIONAL SITE',
    shortTitle: 'Apotek Parakan',
  },
  'digital-hasanah-alamanda': {
    roleLabel: 'INTERNSHIP SITE',
    shortTitle: 'PT Digital Hasanah',
  },
};

const FALLBACK_ROLE_BY_CATEGORY: Record<PortfolioLocation['category'], string> = {
  education: 'ACADEMIC SITE',
  work: 'OPERATIONAL SITE',
  internship: 'INTERNSHIP SITE',
};

/**
 * Returns consistent Field Operations UI classification labels derived from
 * existing location metadata without mutating original categories or data.
 */
export function getSiteClassification(location: PortfolioLocation): SiteClassification {
  const mapped = SITE_ROLE_BY_ID[location.id];
  const roleLabel =
    mapped?.roleLabel ?? FALLBACK_ROLE_BY_CATEGORY[location.category];
  const siteNumber = location.orderLabel;
  const siteCode = `SITE ${siteNumber}`;
  return {
    siteNumber,
    siteCode,
    roleLabel,
    fullLabel: `${siteCode} — ${roleLabel}`,
    shortTitle: mapped?.shortTitle ?? location.name,
  };
}

/**
 * Resolves the active location from a filtered list while preserving data order.
 * Returns null only when the filtered list itself is empty.
 */
export function resolveSelectedLocation(
  filteredLocations: PortfolioLocation[],
  selectedLocationId: string
): PortfolioLocation | null {
  if (filteredLocations.length === 0) {
    return null;
  }
  return (
    filteredLocations.find((loc) => loc.id === selectedLocationId) ??
    filteredLocations[0]
  );
}

/**
 * Clamps the vertical pixel anchor for the subtle desktop marker-to-dossier
 * connecting line so it always terminates cleanly within the map frame.
 */
export function computeBridgeAnchorY(
  markerContainerY: number | null,
  containerHeight: number,
  edgeInset = 44
): number | null {
  if (
    markerContainerY === null ||
    !Number.isFinite(markerContainerY) ||
    !Number.isFinite(containerHeight) ||
    containerHeight <= edgeInset * 2
  ) {
    return null;
  }
  const min = edgeInset;
  const max = containerHeight - edgeInset;
  return Math.round(Math.min(max, Math.max(min, markerContainerY)));
}

export interface TraceCoordinateAnnotation {
  siteCode: string;
  recordCode: string;
  coordinatesLabel: string;
  shortArea: string;
  hasCoords: boolean;
}

/**
 * Builds a strictly factual coordinate annotation for the map overlay using
 * only real stored coordinates from `src/data/locations.ts`.
 */
export function buildCoordinateAnnotation(
  location: PortfolioLocation | null
): TraceCoordinateAnnotation | null {
  if (!location) return null;
  const classification = getSiteClassification(location);
  const valid = hasValidCoordinates(location.latitude, location.longitude);
  return {
    siteCode: classification.siteCode,
    recordCode: location.recordCode,
    coordinatesLabel: formatCoordinates(location.latitude, location.longitude),
    shortArea: location.shortArea,
    hasCoords: valid,
  };
}

export const CARTO_DARK_MATTER_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>';

export const CARTO_API_KEY_URL = 'https://carto.com/basemaps/apikey/';

const PLACEHOLDER_KEY_PATTERNS = [
  'YOUR_CARTO_KEY',
  'MY_CARTO_BASEMAP_KEY',
  'REPLACE_ME',
  'CHANGEME',
];

/**
 * Validates and trims a configured CARTO basemap key, rejecting blank values
 * and template placeholders so unconfigured keys never fire bogus requests.
 */
export function resolveCartoBasemapKey(rawKey?: string | null): string | null {
  if (!rawKey) return null;
  const trimmed = rawKey.trim();
  if (trimmed.length === 0) return null;
  const upper = trimmed.toUpperCase();
  if (PLACEHOLDER_KEY_PATTERNS.some((pattern) => upper.includes(pattern))) {
    return null;
  }
  return trimmed;
}

export interface CartoBasemapConfig {
  url: string;
  minZoom: number;
  maxZoom: number;
  attribution: string;
}

/**
 * Builds the official CARTO Dark Matter raster tile layer configuration.
 * Never falls back to standard OpenStreetMap or Voyager tiles.
 */
export function buildCartoDarkMatterConfig(
  rawKey?: string | null
): CartoBasemapConfig | null {
  const key = resolveCartoBasemapKey(rawKey);
  if (!key) return null;
  const baseUrl = 'https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png';
  const params = new URLSearchParams();
  params.set('key', key);
  return {
    url: `${baseUrl}?${params.toString()}`,
    minZoom: 0,
    maxZoom: 20,
    attribution: CARTO_DARK_MATTER_ATTRIBUTION,
  };
}

/**
 * Generates clean inline SVG markup for a recognizable forensic-yellow map pin
 * with a dark circular core and subtle site index number.
 */
export function buildYellowMapPinHtml(
  locationId: string,
  orderLabel: string,
  isActive: boolean,
  isApproximate = false
): string {
  const safeId = locationId.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeOrder = orderLabel.replace(/[^0-9A-Za-z]/g, '').slice(0, 3);
  return `
    <div class="trace-pin-shell ${isActive ? 'is-active' : ''} ${
      isApproximate ? 'is-approximate' : ''
    }" data-location-id="${safeId}" data-pin-type="yellow-map-pin">
      <span class="trace-pin-ground-ring"></span>
      <span class="trace-pin-pulse"></span>
      <span class="trace-pin-sweep"></span>
      <svg class="trace-pin-svg" viewBox="0 0 36 46" width="34" height="44" fill="none" aria-hidden="true">
        <ellipse cx="18" cy="42.5" rx="7.5" ry="2.6" fill="rgba(0,0,0,0.78)" />
        <path
          class="trace-pin-body"
          d="M18 2C9.716 2 3 8.716 3 17C3 26.8 14.4 37.6 17.32 40.25C17.71 40.6 18.29 40.6 18.68 40.25C21.6 37.6 33 26.8 33 17C33 8.716 26.284 2 18 2Z"
          stroke="#050608"
          stroke-width="1.6"
        />
        <circle cx="18" cy="16.5" r="7.4" fill="#0B0D10" stroke="#050608" stroke-width="0.9" />
        <text
          x="18"
          y="19.6"
          text-anchor="middle"
          fill="#FFD928"
          font-family="JetBrains Mono, ui-monospace, monospace"
          font-size="8.5"
          font-weight="700"
        >${safeOrder}</text>
      </svg>
    </div>
  `.trim();
}

export interface SpiderfyPointInput {
  id: string;
  x: number;
  y: number;
}

export interface SpiderfyPointResult {
  id: string;
  anchorX: number;
  anchorY: number;
  displayX: number;
  displayY: number;
  offsetX: number;
  offsetY: number;
  isSpiderfied: boolean;
  clusterSize: number;
}

export interface SpiderfyOptions {
  /** Pixel distance below which two markers are treated as overlapping. */
  collisionThresholdPx?: number;
  /** Minimum radial distance from cluster centroid when fanned out. */
  spiderRadiusPx?: number;
}

/**
 * Computes screen-space spiderfy offsets for markers that visually collide at
 * lower map zoom levels while keeping every marker's underlying geographic
 * coordinate untouched. When markers are farther apart than `collisionThresholdPx`
 * (e.g. when zoomed in), returns exact zero offset (`isSpiderfied: false`).
 */
export function computeSpiderfyLayout(
  points: SpiderfyPointInput[],
  options: SpiderfyOptions = {}
): Map<string, SpiderfyPointResult> {
  const threshold = options.collisionThresholdPx ?? 56;
  const baseRadius = options.spiderRadiusPx ?? 36;
  const results = new Map<string, SpiderfyPointResult>();

  if (points.length === 0) {
    return results;
  }

  // Build connected components for markers within collisionThresholdPx
  const visited = new Set<number>();
  const clusters: number[][] = [];

  for (let i = 0; i < points.length; i += 1) {
    if (visited.has(i)) continue;
    const queue = [i];
    visited.add(i);
    const component: number[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      component.push(current);
      const a = points[current];
      for (let j = 0; j < points.length; j += 1) {
        if (visited.has(j)) continue;
        const b = points[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < threshold) {
          visited.add(j);
          queue.push(j);
        }
      }
    }

    clusters.push(component);
  }

  for (const indices of clusters) {
    if (indices.length === 1) {
      const pt = points[indices[0]];
      results.set(pt.id, {
        id: pt.id,
        anchorX: pt.x,
        anchorY: pt.y,
        displayX: pt.x,
        displayY: pt.y,
        offsetX: 0,
        offsetY: 0,
        isSpiderfied: false,
        clusterSize: 1,
      });
      continue;
    }

    // Compute cluster centroid in pixel coordinates
    const cx =
      indices.reduce((sum, idx) => sum + points[idx].x, 0) / indices.length;
    const cy =
      indices.reduce((sum, idx) => sum + points[idx].y, 0) / indices.length;

    if (indices.length === 2) {
      // Preserve natural geographic orientation between the two colliding sites
      const p0 = points[indices[0]];
      const p1 = points[indices[1]];
      let dx = p0.x - p1.x;
      let dy = p0.y - p1.y;
      let dist = Math.hypot(dx, dy);

      if (dist < 0.001) {
        // Identical pixel coordinates: fan horizontally
        dx = 1;
        dy = 0;
        dist = 1;
      }

      const ux = dx / dist;
      const uy = dy / dist;
      const radius = Math.max(baseRadius, threshold * 0.64);

      const d0x = cx + ux * radius;
      const d0y = cy + uy * radius;
      const d1x = cx - ux * radius;
      const d1y = cy - uy * radius;

      results.set(p0.id, {
        id: p0.id,
        anchorX: p0.x,
        anchorY: p0.y,
        displayX: d0x,
        displayY: d0y,
        offsetX: d0x - p0.x,
        offsetY: d0y - p0.y,
        isSpiderfied: true,
        clusterSize: 2,
      });
      results.set(p1.id, {
        id: p1.id,
        anchorX: p1.x,
        anchorY: p1.y,
        displayX: d1x,
        displayY: d1y,
        offsetX: d1x - p1.x,
        offsetY: d1y - p1.y,
        isSpiderfied: true,
        clusterSize: 2,
      });
    } else {
      // Distribute 3+ colliding points evenly around the centroid
      const radius = Math.max(baseRadius, indices.length * 13);
      const step = (Math.PI * 2) / indices.length;
      indices.forEach((idx, pos) => {
        const pt = points[idx];
        const angle = -Math.PI / 2 + pos * step;
        const dx = cx + Math.cos(angle) * radius;
        const dy = cy + Math.sin(angle) * radius;
        results.set(pt.id, {
          id: pt.id,
          anchorX: pt.x,
          anchorY: pt.y,
          displayX: dx,
          displayY: dy,
          offsetX: dx - pt.x,
          offsetY: dy - pt.y,
          isSpiderfied: true,
          clusterSize: indices.length,
        });
      });
    }
  }

  return results;
}


