export type DispatchLogTone = 'green' | 'yellow' | 'neutral';

export interface DispatchLogEntry {
  id: string;
  message: string;
  tone: DispatchLogTone;
  /** Actual local HH:MM:SS timestamp captured when the event occurred, or null if unavailable. */
  timestamp: string | null;
}

export const DISPATCH_LOG_MAX_ENTRIES = 3;
export const VISITED_SESSION_STORAGE_KEY = 'isr001_operation_trace_visited_session';

/**
 * Formats an actual Date instance into a compact 24-hour HH:MM:SS radio timestamp.
 * Returns null if no valid Date is available (never fabricates timestamps).
 */
export function formatActualDispatchTimestamp(date?: Date | null): string | null {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

let dispatchLogSequence = 0;

/**
 * Appends one or more dispatch radio entries while keeping only the latest
 * `maxEntries` (default 3) activities in chronological order.
 */
export function appendDispatchLogEntries(
  current: DispatchLogEntry[],
  incoming: Array<{ message: string; tone: DispatchLogTone; id?: string }>,
  now?: Date | null,
  maxEntries = DISPATCH_LOG_MAX_ENTRIES
): DispatchLogEntry[] {
  const limit = Math.max(1, Math.floor(maxEntries));
  const timestamp = formatActualDispatchTimestamp(now);
  const next = [...current];

  incoming.forEach((item) => {
    const trimmed = item.message.trim();
    if (!trimmed) return;
    dispatchLogSequence += 1;
    next.push({
      id: item.id ?? `dl-${dispatchLogSequence}`,
      message: trimmed,
      tone: item.tone,
      timestamp,
    });
  });

  if (next.length <= limit) {
    return next;
  }
  return next.slice(next.length - limit);
}

/**
 * Builds contextual dispatch messages for marker selection / deployment.
 */
export function buildDispatchSelectionMessages(params: {
  siteCode: string;
  isFirstDeploy: boolean;
  alreadyAtDestination: boolean;
}): Array<{ message: string; tone: DispatchLogTone }> {
  const { siteCode, isFirstDeploy, alreadyAtDestination } = params;

  if (alreadyAtDestination) {
    return [
      { message: `LOCATION IDENTIFIED · ${siteCode}.`, tone: 'yellow' },
    ];
  }

  if (isFirstDeploy) {
    return [
      { message: 'DISPATCH RECEIVED.', tone: 'green' },
      { message: `TARGET SITE ACQUIRED · ${siteCode}.`, tone: 'yellow' },
      { message: 'PATROL UNIT DEPLOYED.', tone: 'green' },
    ];
  }

  return [
    { message: 'DISPATCH RECEIVED.', tone: 'green' },
    { message: `TARGET SITE ACQUIRED · ${siteCode}.`, tone: 'yellow' },
    { message: 'UNIT EN ROUTE.', tone: 'green' },
  ];
}

/**
 * Builds contextual arrival dispatch messages once the patrol vehicle actually
 * reaches its target waypoint.
 */
export function buildDispatchArrivalMessages(
  siteCode: string
): Array<{ message: string; tone: DispatchLogTone }> {
  return [
    { message: 'LOCATION IDENTIFIED.', tone: 'green' },
    { message: `${siteCode} REACHED.`, tone: 'yellow' },
  ];
}

/**
 * Records a visited site ONLY upon verified vehicle arrival.
 * Rejects unknown IDs and preserves insertion order without duplicates.
 */
export function recordVisitedLocation(
  visitedIds: string[],
  arrivedLocationId: string,
  validLocationIds: Set<string>
): { nextVisitedIds: string[]; newlyVisited: boolean } {
  if (!validLocationIds.has(arrivedLocationId)) {
    return { nextVisitedIds: visitedIds, newlyVisited: false };
  }
  if (visitedIds.includes(arrivedLocationId)) {
    return { nextVisitedIds: visitedIds, newlyVisited: false };
  }
  return {
    nextVisitedIds: [...visitedIds, arrivedLocationId],
    newlyVisited: true,
  };
}

/**
 * Sanitizes a session-restored visited ID array against valid portfolio locations.
 */
export function sanitizeVisitedLocationIds(
  raw: unknown,
  validLocationIds: Set<string>
): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && validLocationIds.has(item) && !seen.has(item)) {
      seen.add(item);
      clean.push(item);
    }
  }
  return clean;
}

/**
 * Formats actual session visited progress strictly from visited vs total count.
 */
export function formatVisitedProgressLabel(
  visitedCount: number,
  totalCount: number
): string {
  const safeTotal = Math.max(0, Math.floor(totalCount));
  const safeVisited = Math.max(0, Math.min(safeTotal, Math.floor(visitedCount)));
  return `${safeVisited} / ${safeTotal} VISITED`;
}

/**
 * Formats real Leaflet cursor/touch coordinates (`event.latlng`) with clean
 * cartographic precision (5 decimal places ~ 1.1m precision).
 * Returns null for invalid/non-finite coordinates.
 */
export function formatLiveCoordinateDisplay(
  lat: number,
  lng: number,
  decimals = 5
): string | null {
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  const safeDecimals = Math.max(2, Math.min(6, Math.floor(decimals)));
  return `${lat.toFixed(safeDecimals)}, ${lng.toFixed(safeDecimals)}`;
}

export interface BeaconTrailPoint {
  lat: number;
  lng: number;
  timestampMs: number;
}

export interface BeaconTrailConfig {
  maxPoints: number;
  lifetimeMs: number;
  minStepDeg: number;
}

export const DEFAULT_BEACON_TRAIL_CONFIG: BeaconTrailConfig = {
  maxPoints: 14,
  lifetimeMs: 1250,
  minStepDeg: 0.00022,
};

export interface BeaconTrailSegment {
  coords: [[number, number], [number, number]];
  opacity: number;
  weight: number;
}

/**
 * Prunes expired beacon trail points older than `lifetimeMs` so the trail
 * naturally fades out and disappears completely after the vehicle stops.
 */
export function pruneBeaconTrail(
  points: BeaconTrailPoint[],
  nowMs: number,
  lifetimeMs = DEFAULT_BEACON_TRAIL_CONFIG.lifetimeMs
): BeaconTrailPoint[] {
  if (!Number.isFinite(nowMs) || lifetimeMs <= 0) return [];
  const cutoff = nowMs - lifetimeMs;
  return points.filter((p) => p.timestampMs >= cutoff && p.timestampMs <= nowMs + 100);
}

/**
 * Appends the vehicle's current geographic coordinate into the bounded fading
 * beacon trail buffer, skipping sub-threshold jitter to preserve performance.
 */
export function pushBeaconTrailPoint(
  points: BeaconTrailPoint[],
  lat: number,
  lng: number,
  nowMs: number,
  config: BeaconTrailConfig = DEFAULT_BEACON_TRAIL_CONFIG
): BeaconTrailPoint[] {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(nowMs)) {
    return points;
  }

  const active = pruneBeaconTrail(points, nowMs, config.lifetimeMs);
  const last = active[active.length - 1];

  if (last) {
    const dist = Math.hypot(lat - last.lat, lng - last.lng);
    if (dist < config.minStepDeg) {
      return active;
    }
  }

  const next = [...active, { lat, lng, timestampMs: nowMs }];
  const cap = Math.max(2, Math.floor(config.maxPoints));
  if (next.length > cap) {
    return next.slice(next.length - cap);
  }
  return next;
}

/**
 * Converts active beacon trail points into progressively fading polyline
 * segments (oldest tail transparent, newest segment near vehicle brightest).
 */
export function buildBeaconTrailSegments(
  points: BeaconTrailPoint[],
  nowMs: number,
  lifetimeMs = DEFAULT_BEACON_TRAIL_CONFIG.lifetimeMs
): BeaconTrailSegment[] {
  const active = pruneBeaconTrail(points, nowMs, lifetimeMs);
  if (active.length < 2) return [];

  const segments: BeaconTrailSegment[] = [];
  const totalSegments = active.length - 1;

  for (let i = 0; i < totalSegments; i += 1) {
    const a = active[i];
    const b = active[i + 1];
    if (
      Math.abs(a.lat - b.lat) < 1e-9 &&
      Math.abs(a.lng - b.lng) < 1e-9
    ) {
      continue;
    }

    const midAgeMs = Math.max(0, nowMs - (a.timestampMs + b.timestampMs) / 2);
    const ageFactor = Math.max(0, Math.min(1, 1 - midAgeMs / lifetimeMs));
    const positionFactor = (i + 1) / totalSegments;
    const strength = ageFactor * positionFactor;

    const opacity = Math.round(Math.max(0.03, Math.min(0.66, strength * 0.68)) * 1000) / 1000;
    const weight = Math.round((1.5 + strength * 2.1) * 100) / 100;

    segments.push({
      coords: [
        [a.lat, a.lng],
        [b.lat, b.lng],
      ],
      opacity,
      weight,
    });
  }

  return segments;
}
