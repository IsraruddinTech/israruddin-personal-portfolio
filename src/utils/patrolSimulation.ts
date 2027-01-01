import type { PortfolioLocation } from '../data/locations';
import { hasValidCoordinates } from './mapLinks';
import { getSiteClassification } from './traceMap';

export interface PatrolWaypoint {
  id: string;
  orderLabel: string;
  siteCode: string;
  roleLabel: string;
  identifiedMessage: string;
  name: string;
  lat: number;
  lng: number;
}

export type PursuitStatus = 'idle' | 'moving' | 'arrived';

export interface PursuitTiming {
  /** Base travel duration (ms) per chronological segment. */
  segmentDurationMs: number;
  /** Minimum travel duration (ms) for short glides or mid-segment retargets. */
  minDurationMs: number;
  /** Maximum travel duration (ms) for full 01 <-> 04 sweeps. */
  maxDurationMs: number;
  /** Initial spawn offset along segment 0->1 when user's very first click is SITE 01. */
  firstClickOriginApproachProgress: number;
}

export const DEFAULT_PURSUIT_TIMING: PursuitTiming = {
  segmentDurationMs: 1650,
  minDurationMs: 900,
  maxDurationMs: 4600,
  firstClickOriginApproachProgress: 0.22,
};

export interface PursuitTransition {
  startProgress: number;
  targetProgress: number;
  targetWaypointIndex: number;
  targetLocationId: string;
  direction: 'forward' | 'reverse';
  durationMs: number;
  startHeadingDeg: number;
  alreadyAtDestination: boolean;
}

export interface PursuitSnapshot {
  currentLat: number;
  currentLng: number;
  headingDeg: number;
  /** Continuous progress along the immutable canonical route in [0, waypoints.length - 1]. */
  routeProgress: number;
  /** Nearest / most recently passed waypoint index along canonical route. */
  currentWaypointIndex: number;
  /** Waypoint ID currently occupied or being passed. */
  currentSiteId: string;
  /** Destination waypoint object. */
  targetWaypoint: PatrolWaypoint;
  /** Direction along the canonical chronological route. */
  direction: 'forward' | 'reverse';
  /** Current pursuit lifecycle status. */
  status: 'moving' | 'arrived';
  /** True once progress reaches the exact target waypoint. */
  reached: boolean;
  /** Factual status annotation copy matching Section 9 spec. */
  statusHeadline: string;
  targetLabel: string;
  statusDetail: string;
  /** Solid forensic-yellow polyline up to vehicle position (>= 2 distinct vertices). */
  completedCoords: [number, number][];
  /** Dashed forensic-yellow polyline from vehicle position ahead (>= 2 distinct vertices). */
  remainingCoords: [number, number][];
}

/**
 * Extracts ordered chronological patrol waypoints strictly from valid stored
 * coordinates in `src/data/locations.ts`. Never invents road geometry.
 */
export function buildPatrolWaypoints(
  locations: PortfolioLocation[]
): PatrolWaypoint[] {
  return locations
    .filter((loc) => hasValidCoordinates(loc.latitude, loc.longitude))
    .map((loc) => {
      const classification = getSiteClassification(loc);
      return {
        id: loc.id,
        orderLabel: loc.orderLabel,
        siteCode: classification.siteCode,
        roleLabel: classification.roleLabel,
        identifiedMessage: `${classification.roleLabel} IDENTIFIED.`,
        name: loc.name,
        lat: loc.latitude!,
        lng: loc.longitude!,
      };
    });
}

/**
 * Builds the immutable canonical chronological route geometry strictly from
 * valid stored coordinates in `src/data/locations.ts` (01 -> 02 -> 03 -> 04).
 */
export function buildCanonicalRouteLatLngs(
  locations: PortfolioLocation[]
): [number, number][] {
  return buildPatrolWaypoints(locations).map((w) => [w.lat, w.lng]);
}

/**
 * Removes adjacent duplicate coordinates so Leaflet polylines never receive
 * zero-length duplicate vertices that cause visual gaps or stroke artifacts.
 */
export function dedupeConsecutiveCoords(
  coords: [number, number][]
): [number, number][] {
  const result: [number, number][] = [];
  for (const pt of coords) {
    if (!Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;
    const prev = result[result.length - 1];
    if (
      !prev ||
      Math.abs(prev[0] - pt[0]) > 1e-9 ||
      Math.abs(prev[1] - pt[1]) > 1e-9
    ) {
      result.push([pt[0], pt[1]]);
    }
  }
  return result;
}

export interface SelectionTokenGuard {
  next: () => number;
  current: () => number;
  isLatest: (token: number) => boolean;
}

/**
 * Monotonic request token guard to prevent rapid marker click race conditions:
 * only the most recent selection's async camera/transition callbacks are allowed to run.
 */
export function createSelectionTokenGuard(): SelectionTokenGuard {
  let version = 0;
  return {
    next: () => {
      version += 1;
      return version;
    },
    current: () => version,
    isLatest: (token: number) => token === version,
  };
}

/**
 * Smooth cubic ease-in-out curve for natural vehicle acceleration and braking.
 */
export function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/**
 * Normalizes any degree value into the [0, 360) range.
 */
export function normalizeDegrees(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  return ((deg % 360) + 360) % 360;
}

/**
 * Computes the screen-space compass heading in degrees (0 = North / up,
 * 90 = East / right, 180 = South / down, 270 = West / left) between two
 * geographic coordinates, accounting for cosine latitude scaling in Web Mercator.
 */
export function computeScreenHeadingDeg(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): number {
  const avgLatRad = (((fromLat + toLat) / 2) * Math.PI) / 180;
  const dx = (toLng - fromLng) * Math.cos(avgLatRad);
  const dy = toLat - fromLat;
  if (Math.abs(dx) < 1e-12 && Math.abs(dy) < 1e-12) {
    return 0;
  }
  const rad = Math.atan2(dx, dy);
  return normalizeDegrees((rad * 180) / Math.PI);
}

/**
 * Interpolates smoothly between two headings along the shortest angular arc.
 */
export function interpolateShortestAngle(
  fromDeg: number,
  toDeg: number,
  t: number
): number {
  const clamped = Math.max(0, Math.min(1, t));
  const a = normalizeDegrees(fromDeg);
  const b = normalizeDegrees(toDeg);
  let delta = b - a;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return normalizeDegrees(a + delta * clamped);
}

/**
 * Computes heading along segment `segIdx` in either forward (segIdx -> segIdx+1)
 * or reverse (segIdx+1 -> segIdx) direction.
 */
function getSegmentHeading(
  waypoints: PatrolWaypoint[],
  segIdx: number,
  direction: 'forward' | 'reverse'
): number {
  const clampedSeg = Math.max(0, Math.min(waypoints.length - 2, segIdx));
  const a = waypoints[clampedSeg];
  const b = waypoints[clampedSeg + 1];
  return direction === 'forward'
    ? computeScreenHeadingDeg(a.lat, a.lng, b.lat, b.lng)
    : computeScreenHeadingDeg(b.lat, b.lng, a.lat, a.lng);
}

/**
 * Computes smooth heading at a continuous `routeProgress` along the canonical
 * polyline, blending gently around intermediate waypoint corners.
 */
export function computeHeadingAtProgress(
  waypoints: PatrolWaypoint[],
  routeProgress: number,
  direction: 'forward' | 'reverse'
): number {
  if (waypoints.length < 2) return 0;
  const maxProgress = waypoints.length - 1;
  const clamped = Math.max(0, Math.min(maxProgress, routeProgress));
  const segIdx = Math.min(waypoints.length - 2, Math.floor(clamped));
  const baseHeading = getSegmentHeading(waypoints, segIdx, direction);

  // Gently blend heading within +-0.14 of internal waypoints so turns feel organic
  const cornerWindow = 0.14;
  const nearestInt = Math.round(clamped);
  if (nearestInt >= 1 && nearestInt <= waypoints.length - 2) {
    const dist = clamped - nearestInt;
    if (Math.abs(dist) < cornerWindow) {
      const prevSegHeading = getSegmentHeading(
        waypoints,
        direction === 'forward' ? nearestInt - 1 : nearestInt,
        direction
      );
      const nextSegHeading = getSegmentHeading(
        waypoints,
        direction === 'forward' ? nearestInt : nearestInt - 1,
        direction
      );
      const blendT =
        direction === 'forward'
          ? (dist + cornerWindow) / (cornerWindow * 2)
          : (cornerWindow - dist) / (cornerWindow * 2);
      return interpolateShortestAngle(
        prevSegHeading,
        nextSegHeading,
        easeInOutCubic(blendT)
      );
    }
  }

  return baseHeading;
}

/**
 * Builds guaranteed-continuous completed and remaining polyline coordinate
 * sequences along the immutable canonical route at any `routeProgress ∈ [0, N-1]`:
 * - Always >= 2 distinct vertices per polyline (never empty, never single-point).
 * - Zero consecutive duplicate vertices.
 * - Completed route's final vertex is identical to remaining route's first vertex.
 */
export function buildPursuitRouteSlices(
  waypoints: PatrolWaypoint[],
  routeProgress: number
): {
  currentLat: number;
  currentLng: number;
  completedCoords: [number, number][];
  remainingCoords: [number, number][];
} {
  const maxProgress = Math.max(0, waypoints.length - 1);
  const clamped = Math.max(0, Math.min(maxProgress, routeProgress));
  const allCoords = waypoints.map((w) => [w.lat, w.lng] as [number, number]);

  if (waypoints.length < 2) {
    const only = waypoints[0];
    const pt: [number, number] = only ? [only.lat, only.lng] : [0, 0];
    return {
      currentLat: pt[0],
      currentLng: pt[1],
      completedCoords: [],
      remainingCoords: [],
    };
  }

  const segIdx = Math.min(waypoints.length - 2, Math.floor(clamped));
  const localT = clamped - segIdx;
  const fromWp = waypoints[segIdx];
  const toWp = waypoints[segIdx + 1];

  const currentLat = fromWp.lat + (toWp.lat - fromWp.lat) * localT;
  const currentLng = fromWp.lng + (toWp.lng - fromWp.lng) * localT;
  const cur: [number, number] = [currentLat, currentLng];

  let completedCoords = dedupeConsecutiveCoords([
    ...allCoords.slice(0, segIdx + 1),
    cur,
  ]);
  let remainingCoords = dedupeConsecutiveCoords([
    cur,
    ...allCoords.slice(segIdx + 1),
  ]);

  // Exact SITE 01 endpoint: keep >= 2 distinct vertices joined cleanly at micro-split
  if (completedCoords.length < 2) {
    const w0 = waypoints[0];
    const w1 = waypoints[1];
    const splitPt: [number, number] = [
      w0.lat + (w1.lat - w0.lat) * 0.0005,
      w0.lng + (w1.lng - w0.lng) * 0.0005,
    ];
    completedCoords = [[w0.lat, w0.lng], splitPt];
    remainingCoords = [splitPt, ...allCoords.slice(1)];
  }

  // Exact final endpoint (SITE 04): completed shows full 01->04, remaining keeps clean 2-point anchor at SITE 04
  if (remainingCoords.length < 2) {
    const lastIdx = waypoints.length - 1;
    const wLast = waypoints[lastIdx];
    const wPrev = waypoints[lastIdx - 1];
    const anchorBack: [number, number] = [
      wLast.lat + (wPrev.lat - wLast.lat) * 0.0005,
      wLast.lng + (wPrev.lng - wLast.lng) * 0.0005,
    ];
    completedCoords = allCoords;
    remainingCoords = [[wLast.lat, wLast.lng], anchorBack];
  }

  return { currentLat, currentLng, completedCoords, remainingCoords };
}

/**
 * Plans a smooth on-demand pursuit transition along the immutable canonical route:
 * - On first deployment: spawns at SITE 01 (or short approach into SITE 01 if SITE 01 is clicked first).
 * - On subsequent marker clicks: departs smoothly from `currentProgress` (never teleports or resets to SITE 01).
 * - Supports both forward and reverse movement strictly along canonical segments.
 */
export function createPursuitTransition(params: {
  waypoints: PatrolWaypoint[];
  isFirstDeploy: boolean;
  currentProgress: number;
  currentHeadingDeg: number | null;
  targetLocationId: string;
  timing?: PursuitTiming;
}): PursuitTransition | null {
  const {
    waypoints,
    isFirstDeploy,
    currentProgress,
    currentHeadingDeg,
    targetLocationId,
    timing = DEFAULT_PURSUIT_TIMING,
  } = params;

  if (waypoints.length < 2) return null;
  const targetIdx = waypoints.findIndex((w) => w.id === targetLocationId);
  if (targetIdx === -1) return null;

  const maxProgress = waypoints.length - 1;
  const safeCurrent = Math.max(0, Math.min(maxProgress, currentProgress));

  if (isFirstDeploy) {
    // Clicking SITE 01 first: spawn slightly along segment 0->1 and glide cleanly into SITE 01
    if (targetIdx === 0) {
      const startProg = timing.firstClickOriginApproachProgress;
      const startHeading = computeHeadingAtProgress(waypoints, startProg, 'reverse');
      return {
        startProgress: startProg,
        targetProgress: 0,
        targetWaypointIndex: 0,
        targetLocationId,
        direction: 'reverse',
        durationMs: timing.minDurationMs,
        startHeadingDeg: startHeading,
        alreadyAtDestination: false,
      };
    }

    const distance = targetIdx;
    const durationMs = Math.max(
      timing.minDurationMs,
      Math.min(timing.maxDurationMs, Math.round(distance * timing.segmentDurationMs))
    );
    return {
      startProgress: 0,
      targetProgress: targetIdx,
      targetWaypointIndex: targetIdx,
      targetLocationId,
      direction: 'forward',
      durationMs,
      startHeadingDeg: computeHeadingAtProgress(waypoints, 0, 'forward'),
      alreadyAtDestination: false,
    };
  }

  const delta = targetIdx - safeCurrent;
  if (Math.abs(delta) < 1e-4) {
    const dir: 'forward' | 'reverse' = targetIdx === 0 ? 'reverse' : 'forward';
    return {
      startProgress: targetIdx,
      targetProgress: targetIdx,
      targetWaypointIndex: targetIdx,
      targetLocationId,
      direction: dir,
      durationMs: 0,
      startHeadingDeg:
        currentHeadingDeg ?? computeHeadingAtProgress(waypoints, targetIdx, dir),
      alreadyAtDestination: true,
    };
  }

  const direction: 'forward' | 'reverse' = delta > 0 ? 'forward' : 'reverse';
  const durationMs = Math.max(
    timing.minDurationMs,
    Math.min(
      timing.maxDurationMs,
      Math.round(Math.abs(delta) * timing.segmentDurationMs)
    )
  );
  const startHeadingDeg =
    currentHeadingDeg ?? computeHeadingAtProgress(waypoints, safeCurrent, direction);

  return {
    startProgress: safeCurrent,
    targetProgress: targetIdx,
    targetWaypointIndex: targetIdx,
    targetLocationId,
    direction,
    durationMs,
    startHeadingDeg,
    alreadyAtDestination: false,
  };
}

/**
 * Evaluates a pursuit transition deterministically at `elapsedMs`.
 */
export function evaluatePursuitTransition(
  waypoints: PatrolWaypoint[],
  transition: PursuitTransition,
  elapsedMs: number
): PursuitSnapshot | null {
  if (waypoints.length < 2) return null;
  const targetWp = waypoints[transition.targetWaypointIndex];
  if (!targetWp) return null;

  const safeElapsed = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const rawT =
    transition.alreadyAtDestination || transition.durationMs <= 0
      ? 1
      : Math.max(0, Math.min(1, safeElapsed / transition.durationMs));
  const easedT = easeInOutCubic(rawT);

  const routeProgress =
    transition.startProgress +
    (transition.targetProgress - transition.startProgress) * easedT;

  const routeHeading = computeHeadingAtProgress(
    waypoints,
    routeProgress,
    transition.direction
  );
  const turnBlendT = Math.min(1, rawT / 0.22);
  const headingDeg = interpolateShortestAngle(
    transition.startHeadingDeg,
    routeHeading,
    easeInOutCubic(turnBlendT)
  );

  const { currentLat, currentLng, completedCoords, remainingCoords } =
    buildPursuitRouteSlices(waypoints, routeProgress);

  const reached = rawT >= 1;
  const currentWaypointIndex = reached
    ? transition.targetWaypointIndex
    : Math.max(0, Math.min(waypoints.length - 1, Math.round(routeProgress)));
  const currentSiteId = waypoints[currentWaypointIndex]?.id ?? targetWp.id;

  return {
    currentLat,
    currentLng,
    headingDeg,
    routeProgress,
    currentWaypointIndex,
    currentSiteId,
    targetWaypoint: targetWp,
    direction: transition.direction,
    status: reached ? 'arrived' : 'moving',
    reached,
    statusHeadline: 'PATROL UNIT // DEPLOYED',
    targetLabel: `PURSUIT TARGET: ${targetWp.siteCode}`,
    statusDetail: reached
      ? `${targetWp.siteCode} REACHED.`
      : `EN ROUTE TO ${targetWp.siteCode}`,
    completedCoords,
    remainingCoords,
  };
}

/**
 * Generates clean custom inline SVG markup for the top-down black-and-white
 * police patrol interceptor with subtle forensic-yellow trim and a restrained
 * alternating red-and-blue roof lightbar (active while en route, subtle idle when parked).
 */
export function buildPatrolVehicleHtml(
  headingDeg: number,
  lightbarActive: boolean,
  justSpawned = false
): string {
  const safeHeading = Math.round(normalizeDegrees(headingDeg) * 10) / 10;
  const stateClasses = [
    'patrol-vehicle-shell',
    lightbarActive ? 'is-siren-active' : 'is-idle-parked',
    justSpawned ? 'is-spawning' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `
    <div
      class="${stateClasses}"
      data-testid="patrol-vehicle-marker"
      data-siren-active="${lightbarActive ? 'true' : 'false'}"
    >
      <div
        class="patrol-vehicle-rotator"
        style="transform: rotate(${safeHeading}deg);"
      >
        <span class="patrol-light-halo patrol-light-halo-red" aria-hidden="true"></span>
        <span class="patrol-light-halo patrol-light-halo-blue" aria-hidden="true"></span>
        <svg
          class="patrol-vehicle-svg"
          viewBox="0 0 36 64"
          width="30"
          height="54"
          fill="none"
          aria-hidden="true"
        >
          <!-- Soft ground shadow -->
          <ellipse cx="18" cy="34" rx="13.5" ry="26" fill="rgba(0,0,0,0.68)" />

          <!-- Subtle forward headlight cones when active -->
          <path class="patrol-headlight-cone" d="M11 8 L7 0 L15 2 Z" fill="rgba(245,213,42,0.22)" />
          <path class="patrol-headlight-cone" d="M25 8 L29 0 L21 2 Z" fill="rgba(245,213,42,0.22)" />

          <!-- Wheel arches (subtle dark silhouette) -->
          <rect x="4.5" y="13.5" width="3" height="9" rx="1.2" fill="#050608" />
          <rect x="28.5" y="13.5" width="3" height="9" rx="1.2" fill="#050608" />
          <rect x="4.5" y="42.5" width="3" height="9" rx="1.2" fill="#050608" />
          <rect x="28.5" y="42.5" width="3" height="9" rx="1.2" fill="#050608" />

          <!-- Interceptor chassis (matte obsidian black) -->
          <path
            d="M11.5 6.5 C14.5 4.8 21.5 4.8 24.5 6.5 C27.2 8.1 28.8 11.4 29 15.2 L29.2 49.5 C29 53.6 27.3 56.6 24.6 58 C21.4 59.3 14.6 59.3 11.4 58 C8.7 56.6 7 53.6 6.8 49.5 L7 15.2 C7.2 11.4 8.8 8.1 11.5 6.5 Z"
            fill="#101318"
            stroke="#2B313B"
            stroke-width="1.1"
          />

          <!-- White tactical midsection doors & roof -->
          <rect x="8.1" y="20.5" width="19.8" height="24.5" rx="3.2" fill="#ECEBE6" />

          <!-- Subtle forensic-yellow unit side accents -->
          <rect x="7.5" y="23.5" width="1.4" height="17" rx="0.7" fill="#F5D52A" />
          <rect x="27.1" y="23.5" width="1.4" height="17" rx="0.7" fill="#F5D52A" />

          <!-- Front hood crease lines -->
          <path d="M12.5 9.5 L13.8 19.5" stroke="rgba(255,255,255,0.14)" stroke-width="0.9" />
          <path d="M23.5 9.5 L22.2 19.5" stroke="rgba(255,255,255,0.14)" stroke-width="0.9" />

          <!-- Front windshield (dark tinted glass) -->
          <path
            d="M10.2 19.2 C12.8 17.5 23.2 17.5 25.8 19.2 L24.5 26.2 C22.1 25.3 13.9 25.3 11.5 26.2 Z"
            fill="#171E27"
            stroke="#090B0E"
            stroke-width="0.8"
          />
          <path d="M12.2 19.7 C15.2 18.8 20.8 18.8 23.8 19.7" stroke="rgba(255,255,255,0.18)" stroke-width="0.75" />

          <!-- Rear window -->
          <path
            d="M11.6 41.2 C14.2 42 21.8 42 24.4 41.2 L25.3 46.6 C22.6 47.8 13.4 47.8 10.7 46.6 Z"
            fill="#171E27"
            stroke="#090B0E"
            stroke-width="0.8"
          />

          <!-- White cabin roof panel -->
          <rect x="11.4" y="26.4" width="13.2" height="14.2" rx="2.4" fill="#F4F3EE" stroke="#CBD0D6" stroke-width="0.6" />

          <!-- Unit number micro-mark on roof -->
          <rect x="14.8" y="36.2" width="6.4" height="1.5" rx="0.6" fill="#101318" opacity="0.55" />

          <!-- Roof lightbar housing -->
          <rect x="10.4" y="29.4" width="15.2" height="4.2" rx="1.6" fill="#0B0D10" stroke="#2C323B" stroke-width="0.6" />
          <!-- Left Red LED module -->
          <rect class="patrol-led-red" x="11.2" y="30.2" width="5.8" height="2.6" rx="1" fill="#EF4444" />
          <!-- Center bridge -->
          <rect x="17.2" y="30.2" width="1.6" height="2.6" rx="0.4" fill="#E5E7EB" opacity="0.75" />
          <!-- Right Blue LED module -->
          <rect class="patrol-led-blue" x="19" y="30.2" width="5.8" height="2.6" rx="1" fill="#3B82F6" />

          <!-- Crisp warm headlights -->
          <rect x="9.6" y="6.8" width="4.4" height="2" rx="0.9" fill="#FEF3C7" />
          <rect x="22" y="6.8" width="4.4" height="2" rx="0.9" fill="#FEF3C7" />

          <!-- Subtle red taillights -->
          <rect x="9.8" y="56.2" width="4.2" height="1.6" rx="0.7" fill="#DC2626" opacity="0.82" />
          <rect x="22" y="56.2" width="4.2" height="1.6" rx="0.7" fill="#DC2626" opacity="0.82" />
        </svg>
      </div>
    </div>
  `.trim();
}
