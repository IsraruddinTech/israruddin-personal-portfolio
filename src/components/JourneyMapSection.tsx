import L from 'leaflet';
import { AlertTriangle, Compass, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  portfolioLocations,
  type LocationFilter,
  type PortfolioLocation,
} from '../data/locations';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  buildGoogleMapsSearchUrl,
  getLocationMapsQuery,
  hasValidCoordinates,
} from '../utils/mapLinks';
import {
  createPatrolSirenController,
  markGlobalUserActivated,
  SIREN_TARGET_GAIN,
  type PatrolSirenController,
  type PatrolSirenStatus,
} from '../utils/patrolSiren';
import {
  buildCanonicalRouteLatLngs,
  buildPatrolVehicleHtml,
  buildPatrolWaypoints,
  createPursuitTransition,
  createSelectionTokenGuard,
  DEFAULT_PURSUIT_TIMING,
  evaluatePursuitTransition,
  type PursuitStatus,
  type PursuitTransition,
} from '../utils/patrolSimulation';
import {
  appendDispatchLogEntries,
  buildBeaconTrailSegments,
  buildDispatchArrivalMessages,
  buildDispatchSelectionMessages,
  DEFAULT_BEACON_TRAIL_CONFIG,
  formatLiveCoordinateDisplay,
  pruneBeaconTrail,
  pushBeaconTrailPoint,
  recordVisitedLocation,
  sanitizeVisitedLocationIds,
  VISITED_SESSION_STORAGE_KEY,
  type BeaconTrailPoint,
  type DispatchLogEntry,
  type DispatchLogTone,
} from '../utils/operationTrace';
import { filterJourneyLocations } from '../utils/portfolioFilters';
import {
  buildCartoDarkMatterConfig,
  buildCoordinateAnnotation,
  buildYellowMapPinHtml,
  CARTO_API_KEY_URL,
  CARTO_DARK_MATTER_ATTRIBUTION,
  computeBridgeAnchorY,
  computeSpiderfyLayout,
  getSiteClassification,
  resolveSelectedLocation,
} from '../utils/traceMap';
import { JourneyLocationPopup } from './JourneyLocationPopup';
import { TraceSequenceBar } from './TraceSequenceBar';
import { StaggeredHeading } from './motion/StaggeredHeading';

const MAP_FILTERS: { id: LocationFilter; label: string }[] = [
  { id: 'all', label: 'All Places' },
  { id: 'education', label: 'Education' },
  { id: 'work', label: 'Work' },
  { id: 'internship', label: 'Internship' },
];

interface JourneyMapSectionProps {
  selectedLocationId: string;
  focusRequestCount: number;
  onSelectLocation: (id: string) => void;
}

export function JourneyMapSection({
  selectedLocationId,
  focusRequestCount,
  onSelectLocation,
}: JourneyMapSectionProps) {
  const reducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<LocationFilter>('all');
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [routeRevealed, setRouteRevealed] = useState(false);
  const [bridgeAnchorY, setBridgeAnchorY] = useState<number | null>(null);
  const [sweepTick, setSweepTick] = useState(0);
  const [tileLoadError, setTileLoadError] = useState(false);
  const [tilesLoaded, setTilesLoaded] = useState(false);

  // On-demand police pursuit state (vehicle starts strictly hidden in standby until a marker/node is clicked)
  const [vehicleVisible, setVehicleVisible] = useState(false);
  const [pursuitStatus, setPursuitStatus] = useState<PursuitStatus>('idle');
  const [pursuitDestinationId, setPursuitDestinationId] = useState<string | null>(null);
  const [pursuitCurrentSiteId, setPursuitCurrentSiteId] = useState<string | null>(null);
  const [pursuitStatusHeadline, setPursuitStatusHeadline] = useState<string>(
    'PATROL UNIT // STANDBY'
  );
  const [pursuitTargetLabel, setPursuitTargetLabel] = useState<string>(
    'SELECT A LOCATION TO DEPLOY.'
  );
  const [pursuitDetailLabel, setPursuitDetailLabel] = useState<string | null>(null);
  const [sirenStatus, setSirenStatus] = useState<PatrolSirenStatus>('inactive');

  // Feature 01: Compact Dispatch Log (strictly latest 3 radio entries with actual timestamps)
  const [dispatchLog, setDispatchLog] = useState<DispatchLogEntry[]>([]);

  // Feature 02: Session-only Visited Location Stamps (populated ONLY upon actual vehicle arrival)
  const validLocationIdSet = useMemo(
    () => new Set(portfolioLocations.map((loc) => loc.id)),
    []
  );
  const [visitedLocationIds, setVisitedLocationIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.sessionStorage.getItem(VISITED_SESSION_STORAGE_KEY);
      if (!raw) return [];
      return sanitizeVisitedLocationIds(
        JSON.parse(raw),
        new Set(portfolioLocations.map((loc) => loc.id))
      );
    } catch {
      return [];
    }
  });
  const visitedLocationSet = useMemo(
    () => new Set(visitedLocationIds),
    [visitedLocationIds]
  );
  const [justStampedLocationId, setJustStampedLocationId] = useState<string | null>(null);
  const stampTimerRef = useRef<number | null>(null);

  const cartoConfig = useMemo(
    () => buildCartoDarkMatterConfig(import.meta.env.VITE_CARTO_BASEMAP_KEY),
    []
  );

  // Immutable canonical chronological route & waypoints built ONCE from src/data/locations.ts
  const canonicalWaypoints = useMemo(
    () => buildPatrolWaypoints(portfolioLocations),
    []
  );
  const canonicalRouteLatLngs = useMemo(
    () => buildCanonicalRouteLatLngs(portfolioLocations),
    []
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const cursorCrosshairRef = useRef<HTMLDivElement | null>(null);
  const targetLockReticleRef = useRef<HTMLDivElement | null>(null);
  const compassNeedleRef = useRef<HTMLSpanElement | null>(null);

  // Feature 03: Live Coordinate Inspector direct DOM refs (zero React re-renders on cursor move)
  const liveCoordRowRef = useRef<HTMLDivElement | null>(null);
  const liveCoordPrefixRef = useRef<HTMLSpanElement | null>(null);
  const liveCoordValueRef = useRef<HTMLSpanElement | null>(null);
  const liveCoordRafRef = useRef<number | null>(null);
  const pendingLiveCoordRef = useRef<{
    lat: number;
    lng: number;
    mode: 'cursor' | 'touch';
  } | null>(null);

  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const spiderfyLayerRef = useRef<L.LayerGroup | null>(null);
  const patrolLayerRef = useRef<L.LayerGroup | null>(null);

  // Persistent Leaflet polyline layer refs (created once, never destroyed on marker click or filter change)
  const baseRouteCasingLayerRef = useRef<L.Polyline | null>(null);
  const baseRouteLayerRef = useRef<L.Polyline | null>(null);
  const completedRouteLayerRef = useRef<L.Polyline | null>(null);
  const remainingRouteLayerRef = useRef<L.Polyline | null>(null);
  const patrolMarkerRef = useRef<L.Marker | null>(null);

  // Feature 04: Reusable yellow fading Vehicle Beacon Trail polyline pool
  const beaconTrailLayersRef = useRef<L.Polyline[]>([]);
  const beaconTrailPointsRef = useRef<BeaconTrailPoint[]>([]);
  const trailFadeRafIdRef = useRef<number | null>(null);

  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const markerOriginsRef = useRef<Map<string, [number, number]>>(new Map());

  // Single-loop pursuit simulation, siren, and rapid-click race-guard refs
  const rafIdRef = useRef<number | null>(null);
  const vehicleVisibleRef = useRef<boolean>(false);
  const vehiclePositionRef = useRef<[number, number] | null>(null);
  const pursuitStatusRef = useRef<PursuitStatus>('idle');
  const pursuitProgressRef = useRef<number>(0);
  const pursuitHeadingRef = useRef<number | null>(null);
  const activeTransitionRef = useRef<PursuitTransition | null>(null);
  const transitionElapsedRef = useRef<number>(0);
  const pursuitLastTsRef = useRef<number | null>(null);
  const lastCurrentSiteIdRef = useRef<string | null>(null);
  const isSectionVisibleRef = useRef<boolean>(false);

  const patrolSirenRef = useRef<PatrolSirenController | null>(null);
  const selectionGuardRef = useRef(createSelectionTokenGuard());
  const pursuitGuardRef = useRef(createSelectionTokenGuard());
  const activeCameraMoveEndRef = useRef<(() => void) | null>(null);

  const routeRevealedRef = useRef(routeRevealed);
  routeRevealedRef.current = routeRevealed;
  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const filteredLocations = useMemo(
    () => filterJourneyLocations(portfolioLocations, activeFilter),
    [activeFilter]
  );

  const matchingLocationIds = useMemo(
    () => new Set(filteredLocations.map((loc) => loc.id)),
    [filteredLocations]
  );
  const matchingLocationIdsRef = useRef(matchingLocationIds);
  matchingLocationIdsRef.current = matchingLocationIds;

  const filterCounts = useMemo(
    () => ({
      all: portfolioLocations.length,
      education: filterJourneyLocations(portfolioLocations, 'education').length,
      work: filterJourneyLocations(portfolioLocations, 'work').length,
      internship: filterJourneyLocations(portfolioLocations, 'internship').length,
    }),
    []
  );

  // User-controlled active Location Dossier (displaying default location does NOT deploy vehicle)
  const activeLocation: PortfolioLocation | null = useMemo(
    () => resolveSelectedLocation(filteredLocations, selectedLocationId),
    [filteredLocations, selectedLocationId]
  );

  const activeLocationRef = useRef<PortfolioLocation | null>(activeLocation);
  activeLocationRef.current = activeLocation;

  const coordinateAnnotation = useMemo(
    () => buildCoordinateAnnotation(activeLocation),
    [activeLocation]
  );

  const updateBridgeAnchor = useCallback(() => {
    const map = mapRef.current;
    const container = mapContainerRef.current;
    const loc = activeLocationRef.current;
    if (!map || !container || !loc || !hasValidCoordinates(loc.latitude, loc.longitude)) {
      setBridgeAnchorY(null);
      return;
    }
    const activeMarker = markersRef.current.get(loc.id);
    const anchorLatLng = activeMarker
      ? activeMarker.getLatLng()
      : L.latLng(loc.latitude!, loc.longitude!);
    const point = map.latLngToContainerPoint(anchorLatLng);
    const clamped = computeBridgeAnchorY(point.y, container.clientHeight, 48);
    setBridgeAnchorY(clamped);
  }, []);

  // Recompute pixel-space spiderfy layout on mount and zoomend without altering stored coordinates
  const syncSpiderfyPositions = useCallback(() => {
    const map = mapRef.current;
    const spiderfyLayer = spiderfyLayerRef.current;
    if (!map || !spiderfyLayer) return;

    spiderfyLayer.clearLayers();
    const zoom = map.getZoom();

    const projectedPoints: { id: string; x: number; y: number }[] = [];
    markerOriginsRef.current.forEach(([lat, lng], id) => {
      const pt = map.project([lat, lng], zoom);
      projectedPoints.push({ id, x: pt.x, y: pt.y });
    });

    const layout = computeSpiderfyLayout(projectedPoints, {
      collisionThresholdPx: 56,
      spiderRadiusPx: 36,
    });

    markerOriginsRef.current.forEach(([lat, lng], id) => {
      const marker = markersRef.current.get(id);
      const entry = layout.get(id);
      if (!marker || !entry) return;

      const originLatLng = L.latLng(lat, lng);
      const shell = marker.getElement()?.querySelector('.trace-pin-shell');

      if (entry.isSpiderfied) {
        const displayLatLng = map.unproject(
          L.point(entry.displayX, entry.displayY),
          zoom
        );
        marker.setLatLng(displayLatLng);

        L.polyline([originLatLng, displayLatLng], {
          color: '#F5D52A',
          weight: 1.25,
          opacity: 0.65,
          dashArray: '2 3',
          interactive: false,
          className: 'trace-spider-leg',
        }).addTo(spiderfyLayer);

        L.circleMarker(originLatLng, {
          radius: 2.6,
          color: '#F5D52A',
          fillColor: '#050608',
          fillOpacity: 1,
          weight: 1.3,
          interactive: false,
          className: 'trace-spider-anchor',
        }).addTo(spiderfyLayer);

        if (shell) {
          shell.setAttribute('data-spiderfied', 'true');
        }
      } else {
        marker.setLatLng(originLatLng);
        if (shell) {
          shell.setAttribute('data-spiderfied', 'false');
        }
      }
    });

    updateBridgeAnchor();
  }, [updateBridgeAnchor]);

  const pulseMarkerById = useCallback((siteId: string) => {
    if (reducedMotionRef.current) return;
    const marker = markersRef.current.get(siteId);
    const shell = marker?.getElement()?.querySelector('.trace-pin-shell');
    if (shell) {
      shell.classList.remove('is-sweeping');
      void (shell as HTMLElement).offsetWidth;
      shell.classList.add('is-sweeping');
    }
  }, []);

  // Feature 05: Crisp crosshair target lock over clicked marker (direct DOM update, zero React re-renders)
  const triggerTargetLockOnLocation = useCallback((loc: PortfolioLocation) => {
    if (reducedMotionRef.current) return;
    const map = mapRef.current;
    const reticle = targetLockReticleRef.current;
    if (!map || !reticle || !hasValidCoordinates(loc.latitude, loc.longitude)) return;

    const marker = markersRef.current.get(loc.id);
    const latLng = marker ? marker.getLatLng() : L.latLng(loc.latitude!, loc.longitude!);
    const pt = map.latLngToContainerPoint(latLng);

    reticle.style.left = `${Math.round(pt.x)}px`;
    reticle.style.top = `${Math.round(pt.y - 18)}px`;
    reticle.setAttribute('data-locked-site', loc.id);
    reticle.classList.remove('is-locking');
    void reticle.offsetWidth;
    reticle.classList.add('is-locking');
  }, []);

  // Feature 01: Append contextual radio log entries with actual local timestamps (capped at 3)
  const pushDispatchLog = useCallback(
    (incoming: Array<{ message: string; tone: DispatchLogTone }>) => {
      const actualNow = new Date();
      setDispatchLog((prev) => appendDispatchLogEntries(prev, incoming, actualNow));
    },
    []
  );

  // Feature 02: Stamp site as VISITED strictly upon actual vehicle arrival (session-only)
  const markSiteVisitedOnArrival = useCallback(
    (siteId: string) => {
      setVisitedLocationIds((prev) => {
        const { nextVisitedIds, newlyVisited } = recordVisitedLocation(
          prev,
          siteId,
          validLocationIdSet
        );
        if (!newlyVisited) return prev;

        try {
          window.sessionStorage.setItem(
            VISITED_SESSION_STORAGE_KEY,
            JSON.stringify(nextVisitedIds)
          );
        } catch {
          // Ignore storage quota or private-mode errors gracefully
        }

        setJustStampedLocationId(siteId);
        if (stampTimerRef.current !== null) {
          window.clearTimeout(stampTimerRef.current);
        }
        stampTimerRef.current = window.setTimeout(() => {
          setJustStampedLocationId((curr) => (curr === siteId ? null : curr));
          stampTimerRef.current = null;
        }, 520);

        return nextVisitedIds;
      });
    },
    [validLocationIdSet]
  );

  // Feature 04: Vehicle Beacon Trail pooling + smooth post-arrival fade-out (zero idle RAF)
  const stopBeaconTrailFadeLoop = useCallback(() => {
    if (trailFadeRafIdRef.current !== null) {
      window.cancelAnimationFrame(trailFadeRafIdRef.current);
      trailFadeRafIdRef.current = null;
    }
  }, []);

  const renderBeaconTrailAtTime = useCallback((nowMs: number) => {
    const pool = beaconTrailLayersRef.current;
    if (pool.length === 0) return 0;

    if (reducedMotionRef.current) {
      beaconTrailPointsRef.current = [];
      pool.forEach((segLayer) => {
        segLayer.setLatLngs([]);
        segLayer.setStyle({ opacity: 0 });
      });
      return 0;
    }

    const pruned = pruneBeaconTrail(
      beaconTrailPointsRef.current,
      nowMs,
      DEFAULT_BEACON_TRAIL_CONFIG.lifetimeMs
    );
    beaconTrailPointsRef.current = pruned;

    const segments = buildBeaconTrailSegments(
      pruned,
      nowMs,
      DEFAULT_BEACON_TRAIL_CONFIG.lifetimeMs
    );

    for (let i = 0; i < pool.length; i += 1) {
      const segLayer = pool[i];
      const seg = segments[i];
      if (seg) {
        segLayer.setLatLngs(seg.coords);
        segLayer.setStyle({
          opacity: seg.opacity,
          weight: seg.weight,
        });
      } else {
        segLayer.setLatLngs([]);
        segLayer.setStyle({ opacity: 0 });
      }
    }

    return segments.length;
  }, []);

  const startBeaconTrailFadeOut = useCallback(() => {
    stopBeaconTrailFadeLoop();
    if (reducedMotionRef.current || beaconTrailPointsRef.current.length === 0) {
      renderBeaconTrailAtTime(performance.now());
      return;
    }

    const fadeTick = (now: number) => {
      if (pursuitStatusRef.current === 'moving') {
        trailFadeRafIdRef.current = null;
        return;
      }
      const remainingSegments = renderBeaconTrailAtTime(now);
      if (remainingSegments === 0 || beaconTrailPointsRef.current.length < 2) {
        beaconTrailPointsRef.current = [];
        renderBeaconTrailAtTime(now);
        trailFadeRafIdRef.current = null;
        return;
      }
      trailFadeRafIdRef.current = window.requestAnimationFrame(fadeTick);
    };

    trailFadeRafIdRef.current = window.requestAnimationFrame(fadeTick);
  }, [renderBeaconTrailAtTime, stopBeaconTrailFadeLoop]);

  const stopPursuitAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    pursuitLastTsRef.current = null;
  }, []);

  // Update persistent completed/remaining route layers, fading beacon trail, and single police vehicle marker in place
  const applyPursuitFrameToMap = useCallback(
    (
      transition: PursuitTransition,
      elapsedMs: number,
      lightbarActive: boolean,
      justSpawned: boolean
    ) => {
      const patrolLayer = patrolLayerRef.current;
      if (!patrolLayer || canonicalWaypoints.length < 2) return null;

      const snap = evaluatePursuitTransition(
        canonicalWaypoints,
        transition,
        elapsedMs
      );
      if (!snap) return null;

      pursuitProgressRef.current = snap.routeProgress;
      pursuitHeadingRef.current = snap.headingDeg;
      vehiclePositionRef.current = [snap.currentLat, snap.currentLng];

      // Update persistent completed & remaining polylines in place (>= 2 distinct vertices, zero gaps)
      if (snap.completedCoords.length >= 2) {
        if (!completedRouteLayerRef.current) {
          completedRouteLayerRef.current = L.polyline(snap.completedCoords, {
            color: '#FFD928',
            weight: 2.5,
            opacity: 0.92,
            lineCap: 'round',
            lineJoin: 'round',
            interactive: false,
            className: 'patrol-route-traced',
          }).addTo(patrolLayer);
        } else {
          completedRouteLayerRef.current.setLatLngs(snap.completedCoords);
        }
      }

      if (snap.remainingCoords.length >= 2) {
        if (!remainingRouteLayerRef.current) {
          remainingRouteLayerRef.current = L.polyline(snap.remainingCoords, {
            color: '#F5D52A',
            weight: 1.9,
            opacity: 0.45,
            dashArray: '6 7',
            lineCap: 'round',
            interactive: false,
            className: 'trace-route-path is-revealed patrol-route-remaining',
          }).addTo(patrolLayer);
        } else {
          remainingRouteLayerRef.current.setLatLngs(snap.remainingCoords);
        }
      }

      // Feature 04: Append bounded fading yellow beacon trail while moving (never modifies canonical route)
      const nowMs = performance.now();
      if (!reducedMotionRef.current && lightbarActive) {
        stopBeaconTrailFadeLoop();
        beaconTrailPointsRef.current = pushBeaconTrailPoint(
          beaconTrailPointsRef.current,
          snap.currentLat,
          snap.currentLng,
          nowMs,
          DEFAULT_BEACON_TRAIL_CONFIG
        );
        renderBeaconTrailAtTime(nowMs);
      } else if (reducedMotionRef.current) {
        renderBeaconTrailAtTime(nowMs);
      }

      // Mount single police vehicle marker on first deployment; update position/heading/lightbar thereafter
      if (!patrolMarkerRef.current) {
        const vehicleIcon = L.divIcon({
          className: 'patrol-vehicle-div-icon',
          html: buildPatrolVehicleHtml(
            snap.headingDeg,
            lightbarActive,
            justSpawned && !reducedMotionRef.current
          ),
          iconSize: [36, 56],
          iconAnchor: [18, 28],
        });
        patrolMarkerRef.current = L.marker([snap.currentLat, snap.currentLng], {
          icon: vehicleIcon,
          interactive: false,
          keyboard: false,
          zIndexOffset: 900,
        }).addTo(patrolLayer);
      } else {
        patrolMarkerRef.current.setLatLng([snap.currentLat, snap.currentLng]);
        const el = patrolMarkerRef.current.getElement();
        const rotator = el?.querySelector('.patrol-vehicle-rotator') as HTMLElement | null;
        if (rotator) {
          rotator.style.transform = `rotate(${Math.round(snap.headingDeg * 10) / 10}deg)`;
        }
        const shell = el?.querySelector('.patrol-vehicle-shell');
        if (shell) {
          shell.classList.toggle('is-siren-active', lightbarActive);
          shell.classList.toggle('is-idle-parked', !lightbarActive);
          shell.setAttribute('data-siren-active', lightbarActive ? 'true' : 'false');
        }
      }

      if (compassNeedleRef.current && !reducedMotionRef.current) {
        compassNeedleRef.current.style.transform = `rotate(${Math.round(snap.headingDeg * 0.35)}deg)`;
      }

      if (snap.currentSiteId !== lastCurrentSiteIdRef.current) {
        lastCurrentSiteIdRef.current = snap.currentSiteId;
        setPursuitCurrentSiteId(snap.currentSiteId);
      }

      return snap;
    },
    [canonicalWaypoints, renderBeaconTrailAtTime, stopBeaconTrailFadeLoop]
  );

  // Move map camera cleanly to a selected location with selectionVersionRef race-condition protection.
  // Calls map.stop() ONLY to cancel superseded camera animations — never touches patrol RAF, route layers, or siren.
  const moveCameraForSelection = useCallback(
    (loc: PortfolioLocation, targetZoom: number) => {
      const map = mapRef.current;
      const requestToken = selectionGuardRef.current.next();

      if (!map || !hasValidCoordinates(loc.latitude, loc.longitude)) {
        return;
      }

      if (activeCameraMoveEndRef.current) {
        map.off('moveend', activeCameraMoveEndRef.current);
        activeCameraMoveEndRef.current = null;
      }

      map.closePopup();
      map.stop();

      const handleMoveEnd = () => {
        if (activeCameraMoveEndRef.current === handleMoveEnd) {
          activeCameraMoveEndRef.current = null;
        }
        if (!selectionGuardRef.current.isLatest(requestToken)) {
          return;
        }
        syncSpiderfyPositions();
        updateBridgeAnchor();
      };

      activeCameraMoveEndRef.current = handleMoveEnd;
      map.once('moveend', handleMoveEnd);

      const safeZoom = Math.max(map.getZoom(), targetZoom);
      if (reducedMotionRef.current) {
        map.setView([loc.latitude!, loc.longitude!], safeZoom, { animate: false });
      } else {
        map.flyTo([loc.latitude!, loc.longitude!], safeZoom, {
          duration: 0.65,
          easeLinearity: 0.25,
        });
      }
    },
    [syncSpiderfyPositions, updateBridgeAnchor]
  );

  const ensureSinglePursuitLoop = useCallback(
    (pursuitToken: number) => {
      if (rafIdRef.current !== null) {
        return;
      }

      pursuitLastTsRef.current = null;

      const tick = (now: number) => {
        // Abort cleanly if superseded, hidden, or no longer moving
        if (
          !pursuitGuardRef.current.isLatest(pursuitToken) ||
          pursuitStatusRef.current !== 'moving' ||
          !activeTransitionRef.current ||
          !isSectionVisibleRef.current ||
          document.hidden
        ) {
          rafIdRef.current = null;
          pursuitLastTsRef.current = null;
          return;
        }

        if (pursuitLastTsRef.current === null) {
          pursuitLastTsRef.current = now;
        }
        const dt = Math.min(64, Math.max(0, now - pursuitLastTsRef.current));
        pursuitLastTsRef.current = now;
        transitionElapsedRef.current += dt;

        const transition = activeTransitionRef.current;
        const reachedNow = transitionElapsedRef.current >= transition.durationMs;
        const snap = applyPursuitFrameToMap(
          transition,
          transitionElapsedRef.current,
          !reachedNow,
          false
        );

        if (!snap || snap.reached) {
          rafIdRef.current = null;
          pursuitLastTsRef.current = null;
          pursuitStatusRef.current = 'arrived';
          setPursuitStatus('arrived');

          if (snap) {
            setPursuitStatusHeadline(snap.statusHeadline);
            setPursuitTargetLabel(snap.targetLabel);
            setPursuitDetailLabel(snap.statusDetail);
            pulseMarkerById(snap.targetWaypoint.id);

            // Feature 01 & 02: Record arrival in Dispatch Log and stamp site VISITED only on true arrival
            pushDispatchLog(
              buildDispatchArrivalMessages(snap.targetWaypoint.siteCode)
            );
            markSiteVisitedOnArrival(snap.targetWaypoint.id);
          }

          // Feature 04: Gently fade out remaining beacon trail after vehicle stops
          startBeaconTrailFadeOut();

          // Stop siren smoothly upon arrival (lightbar already switched to idle parked state)
          void patrolSirenRef.current?.setShouldPlay(false);
          return;
        }

        rafIdRef.current = window.requestAnimationFrame(tick);
      };

      rafIdRef.current = window.requestAnimationFrame(tick);
    },
    [
      applyPursuitFrameToMap,
      markSiteVisitedOnArrival,
      pulseMarkerById,
      pushDispatchLog,
      startBeaconTrailFadeOut,
    ]
  );

  /**
   * User-triggered deployment / retargeting along the canonical chronological route.
   * Executes the crisp Target Acquisition sequence:
   * 1. Yellow marker radial pulse
   * 2. Crosshair target lock
   * 3. Dispatch radio message
   * 4. Vehicle spawn / departure from current position
   * 5. Red-blue lightbar & siren activation
   * 6. Chronological pursuit + fading yellow beacon trail
   */
  const deployPursuitToLocation = useCallback(
    (loc: PortfolioLocation, targetZoom: number) => {
      markGlobalUserActivated();

      // Update user-controlled Dossier and camera cleanly (independent of canonical route geometry)
      if (!matchingLocationIdsRef.current.has(loc.id)) {
        setActiveFilter('all');
      }
      onSelectRef.current(loc.id);
      setSweepTick((t) => t + 1);

      // Step 1 & 2: Immediate yellow marker radial pulse + crosshair target lock (interruptible on rapid clicks)
      pulseMarkerById(loc.id);
      triggerTargetLockOnLocation(loc);
      moveCameraForSelection(loc, targetZoom);

      const isFirstDeploy = !vehicleVisibleRef.current;
      const transition = createPursuitTransition({
        waypoints: canonicalWaypoints,
        isFirstDeploy,
        currentProgress: pursuitProgressRef.current,
        currentHeadingDeg: pursuitHeadingRef.current,
        targetLocationId: loc.id,
        timing: DEFAULT_PURSUIT_TIMING,
      });
      if (!transition) return;

      const targetClassification = getSiteClassification(loc);

      // Clicking the already-reached site: no new journey or siren; pulse + confirm location identified
      if (transition.alreadyAtDestination && pursuitStatusRef.current === 'arrived') {
        setPursuitDestinationId(loc.id);
        setPursuitStatusHeadline('PATROL UNIT // DEPLOYED');
        setPursuitTargetLabel(`PURSUIT TARGET: ${targetClassification.siteCode}`);
        setPursuitDetailLabel(`${targetClassification.siteCode} REACHED.`);
        pushDispatchLog(
          buildDispatchSelectionMessages({
            siteCode: targetClassification.siteCode,
            isFirstDeploy: false,
            alreadyAtDestination: true,
          })
        );
        markSiteVisitedOnArrival(loc.id);
        return;
      }

      // Step 3: Contextual radio Dispatch Log update (latest 3 entries with actual local timestamps)
      pushDispatchLog(
        buildDispatchSelectionMessages({
          siteCode: targetClassification.siteCode,
          isFirstDeploy,
          alreadyAtDestination: false,
        })
      );

      // Cancel any superseded travel target cleanly while keeping vehicle & siren continuous
      const pursuitToken = pursuitGuardRef.current.next();
      stopPursuitAnimationLoop();
      stopBeaconTrailFadeLoop();

      vehicleVisibleRef.current = true;
      setVehicleVisible(true);
      activeTransitionRef.current = transition;
      transitionElapsedRef.current = 0;
      setPursuitDestinationId(loc.id);

      // Reduced-motion mode: simpler direct waypoint step without continuous RAF motion or trail
      if (reducedMotionRef.current) {
        pursuitStatusRef.current = 'arrived';
        setPursuitStatus('arrived');
        const arrivedSnap = applyPursuitFrameToMap(
          transition,
          transition.durationMs,
          false,
          isFirstDeploy
        );
        if (arrivedSnap) {
          setPursuitStatusHeadline(arrivedSnap.statusHeadline);
          setPursuitTargetLabel(arrivedSnap.targetLabel);
          setPursuitDetailLabel(arrivedSnap.statusDetail);
          pushDispatchLog(
            buildDispatchArrivalMessages(arrivedSnap.targetWaypoint.siteCode)
          );
          markSiteVisitedOnArrival(arrivedSnap.targetWaypoint.id);
        }
        void patrolSirenRef.current?.setShouldPlay(false);
        return;
      }

      pursuitStatusRef.current = 'moving';
      setPursuitStatus('moving');
      setPursuitStatusHeadline('PATROL UNIT // DEPLOYED');
      setPursuitTargetLabel(`PURSUIT TARGET: ${targetClassification.siteCode}`);
      setPursuitDetailLabel(`EN ROUTE TO ${targetClassification.siteCode}`);

      // Step 4 & 5: Immediate spawn / retarget frame from exact current position + active lightbar
      applyPursuitFrameToMap(transition, 0, true, isFirstDeploy);

      // Activate siren directly inside the trusted marker click handler (reuses single AudioContext)
      const siren = patrolSirenRef.current;
      if (siren) {
        void siren.setShouldPlay(true);
        void siren.handleUserActivation();
      }

      // Step 6: Start single smooth pursuit RAF loop
      ensureSinglePursuitLoop(pursuitToken);
    },
    [
      applyPursuitFrameToMap,
      canonicalWaypoints,
      ensureSinglePursuitLoop,
      markSiteVisitedOnArrival,
      moveCameraForSelection,
      pulseMarkerById,
      pushDispatchLog,
      stopBeaconTrailFadeLoop,
      stopPursuitAnimationLoop,
      triggerTargetLockOnLocation,
    ]
  );

  const deployPursuitRef = useRef(deployPursuitToLocation);
  deployPursuitRef.current = deployPursuitToLocation;

  // Pause active pursuit movement + siren if Section 02 leaves viewport or tab becomes hidden;
  // resume ONLY if a user-initiated pursuit is currently in progress ('moving').
  const syncActivePursuitVisibility = useCallback(() => {
    const isVisible = isSectionVisibleRef.current;
    const isTabVisible = typeof document === 'undefined' ? true : !document.hidden;

    if (pursuitStatusRef.current !== 'moving' || !activeTransitionRef.current) {
      return;
    }

    if (!isVisible || !isTabVisible) {
      stopPursuitAnimationLoop();
      void patrolSirenRef.current?.setShouldPlay(false);
      return;
    }

    void patrolSirenRef.current?.setShouldPlay(true);
    ensureSinglePursuitLoop(pursuitGuardRef.current.current());
  }, [ensureSinglePursuitLoop, stopPursuitAnimationLoop]);

  // Viewport IntersectionObserver for entrance animations + pausing active pursuit when scrolled away
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    if (typeof IntersectionObserver === 'undefined') {
      isSectionVisibleRef.current = true;
      setHasEnteredViewport(true);
      setRouteRevealed(true);
      return;
    }

    let routeTimer: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        isSectionVisibleRef.current = visible;

        if (visible) {
          setHasEnteredViewport((prev) => {
            if (!prev && !reducedMotion) {
              routeTimer = window.setTimeout(() => {
                setRouteRevealed(true);
              }, 360);
            } else {
              setRouteRevealed(true);
            }
            return true;
          });
        }

        syncActivePursuitVisibility();
      },
      { threshold: 0.08 }
    );

    observer.observe(sectionEl);
    return () => {
      observer.disconnect();
      if (routeTimer !== null) {
        window.clearTimeout(routeTimer);
      }
    };
  }, [reducedMotion, syncActivePursuitVisibility]);

  // Page Visibility API: pause active pursuit & siren if tab hides, resume only if mid-pursuit
  useEffect(() => {
    const handleVisibilityChange = () => {
      syncActivePursuitVisibility();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [syncActivePursuitVisibility]);

  // Single lazy Web Audio siren controller (stays strictly inactive until first user-triggered deployment)
  useEffect(() => {
    const siren = createPatrolSirenController({
      targetGain: SIREN_TARGET_GAIN,
      onStatusChange: (nextStatus) => {
        setSirenStatus(nextStatus);
      },
    });
    patrolSirenRef.current = siren;

    const handlePageHide = () => {
      void siren.pause();
    };
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      stopPursuitAnimationLoop();
      stopBeaconTrailFadeLoop();
      if (stampTimerRef.current !== null) {
        window.clearTimeout(stampTimerRef.current);
        stampTimerRef.current = null;
      }
      siren.dispose();
      patrolSirenRef.current = null;
    };
  }, [stopBeaconTrailFadeLoop, stopPursuitAnimationLoop]);

  // Apply route reveal class directly to persistent base SVG path without tearing down layers
  useEffect(() => {
    if (!routeRevealed) return;
    const pathEl = baseRouteLayerRef.current?.getElement();
    if (pathEl) {
      pathEl.classList.add('is-revealed');
    }
  }, [routeRevealed]);

  // Initialize Leaflet ONCE with CARTO Dark Matter, immutable canonical base route, and all 4 persistent pins.
  // Police vehicle is intentionally NOT created here — it spawns only on first marker/node click.
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [-6.322, 106.755],
      zoom: 12,
      minZoom: 3,
      maxZoom: 20,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    map.attributionControl.setPrefix(false);

    if (cartoConfig) {
      const tileLayer = L.tileLayer(cartoConfig.url, {
        minZoom: cartoConfig.minZoom,
        maxZoom: cartoConfig.maxZoom,
        attribution: cartoConfig.attribution,
        className: 'carto-dark-matter-tiles',
      });
      tileLayer.on('tileerror', () => {
        setTileLoadError(true);
      });
      tileLayer.on('tileload', () => {
        setTileLoadError(false);
        setTilesLoaded(true);
      });
      tileLayer.addTo(map);
    } else {
      map.attributionControl.addAttribution(CARTO_DARK_MATTER_ATTRIBUTION);
    }

    L.control
      .scale({
        metric: true,
        imperial: false,
        maxWidth: 92,
        position: 'bottomright',
      })
      .addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    const spiderfyLayer = L.layerGroup().addTo(map);
    const patrolLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerGroupRef.current = layerGroup;
    spiderfyLayerRef.current = spiderfyLayer;
    patrolLayerRef.current = patrolLayer;

    // Pre-allocate compact reusable polyline pool for the fading yellow Vehicle Beacon Trail
    const trailPoolSize = Math.max(2, DEFAULT_BEACON_TRAIL_CONFIG.maxPoints - 1);
    const trailPool: L.Polyline[] = [];
    for (let i = 0; i < trailPoolSize; i += 1) {
      const segLayer = L.polyline([], {
        color: '#FFD928',
        weight: 2,
        opacity: 0,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
        className: 'patrol-beacon-trail-seg',
      }).addTo(patrolLayer);
      trailPool.push(segLayer);
    }
    beaconTrailLayersRef.current = trailPool;

    // 1. Mount persistent canonical chronological base route ONCE (never destroyed on click or filter)
    if (canonicalRouteLatLngs.length >= 2) {
      baseRouteCasingLayerRef.current = L.polyline(canonicalRouteLatLngs, {
        color: '#050608',
        weight: 4,
        opacity: 0.45,
        lineCap: 'round',
        interactive: false,
        className: 'trace-route-casing',
      }).addTo(layerGroup);

      const baseRoute = L.polyline(canonicalRouteLatLngs, {
        color: '#F5D52A',
        weight: 2,
        opacity: 0.52,
        dashArray: '6 7',
        lineCap: 'round',
        interactive: true,
        bubblingMouseEvents: true,
        className: `trace-route-path ${
          routeRevealedRef.current ? 'is-revealed' : ''
        }`,
      }).addTo(layerGroup);

      baseRoute.on('mouseover', () => {
        baseRoute.setStyle({ weight: 3, opacity: 0.8 });
      });
      baseRoute.on('mouseout', () => {
        baseRoute.setStyle({ weight: 2, opacity: 0.52 });
      });

      baseRouteLayerRef.current = baseRoute;
    }

    // 2. Mount all 4 authentic yellow SVG pins ONCE (never recreated on selection or filter change)
    const mappableLocations = portfolioLocations.filter((loc) =>
      hasValidCoordinates(loc.latitude, loc.longitude)
    );
    const currentActiveId = activeLocationRef.current?.id ?? null;

    mappableLocations.forEach((loc, idx) => {
      const isApproximate = loc.accuracy === 'approximate';
      const isInitiallyActive = loc.id === currentActiveId;
      const classification = getSiteClassification(loc);
      const icon = L.divIcon({
        className: 'journey-custom-div-icon',
        html: buildYellowMapPinHtml(
          loc.id,
          loc.orderLabel,
          isInitiallyActive,
          isApproximate
        ),
        iconSize: [44, 52],
        iconAnchor: [22, 46],
        popupAnchor: [0, -40],
      });

      const marker = L.marker([loc.latitude!, loc.longitude!], {
        icon,
        title: `${classification.siteCode} · ${loc.name}`,
        alt: `${classification.fullLabel}: ${loc.name}`,
        zIndexOffset: isInitiallyActive ? 600 : 200,
      });

      marker.bindTooltip(`${classification.siteCode} · ${loc.name}`, {
        direction: 'top',
        offset: [0, -42],
        opacity: 0.96,
        className: 'trace-map-tooltip',
      });

      const mapsHref = buildGoogleMapsSearchUrl(getLocationMapsQuery(loc));

      marker.bindPopup(
        `<div style="min-width:220px;max-width:270px;padding:2px;">
          <div style="font-size:10px;font-family:monospace;color:#FFD928;text-transform:uppercase;letter-spacing:0.12em;font-weight:700;">
            ${classification.fullLabel}
          </div>
          <div style="font-weight:700;font-size:14px;margin-top:4px;color:#F1EEE4;line-height:1.25;">${loc.name}</div>
          <div style="font-size:11px;color:#9BA3AD;margin-top:5px;line-height:1.45;overflow-wrap:anywhere;">${loc.shortArea}</div>
          <div style="margin-top:7px;">
            <a href="${mapsHref}" target="_blank" rel="noopener noreferrer" style="font-size:11px;font-family:monospace;color:#FFD928;text-decoration:underline;">Open in Google Maps &rarr;</a>
          </div>
        </div>`,
        {
          autoPanPaddingTopLeft: L.point(24, 68),
          autoPanPaddingBottomRight: L.point(24, 108),
        }
      );

      // Clicking a yellow pin spawns/deploys the police unit along the canonical trace toward this site
      marker.on('click', () => {
        deployPursuitRef.current(loc, 13);
      });

      marker.addTo(layerGroup);

      const shell = marker.getElement()?.querySelector('.trace-pin-shell') as HTMLElement | null;
      if (shell) {
        shell.style.setProperty('--pin-delay', `${160 + idx * 85}ms`);
        shell.setAttribute('data-filter-matched', 'true');
      }

      markersRef.current.set(loc.id, marker);
      markerOriginsRef.current.set(loc.id, [loc.latitude!, loc.longitude!]);
    });

    // 3. Initial map framing across all 4 authentic sites
    if (canonicalRouteLatLngs.length >= 2) {
      const bounds = L.latLngBounds(canonicalRouteLatLngs);
      map.fitBounds(bounds, {
        paddingTopLeft: [64, 118],
        paddingBottomRight: [74, 112],
        maxZoom: 13,
        animate: false,
      });
    }

    syncSpiderfyPositions();

    // Feature 03: Live Coordinate Inspector via Leaflet event.latlng (direct DOM writes, ZERO React re-renders)
    const flushLiveCoord = () => {
      liveCoordRafRef.current = null;
      const pending = pendingLiveCoordRef.current;
      if (!pending) return;
      const formatted = formatLiveCoordinateDisplay(pending.lat, pending.lng, 5);
      if (!formatted) return;

      if (liveCoordPrefixRef.current) {
        liveCoordPrefixRef.current.textContent =
          pending.mode === 'touch' ? 'TOUCH' : 'CURSOR';
      }
      if (liveCoordValueRef.current) {
        liveCoordValueRef.current.textContent = formatted;
      }
      if (liveCoordRowRef.current) {
        liveCoordRowRef.current.setAttribute('data-coord-mode', pending.mode);
      }
    };

    const scheduleLiveCoordUpdate = (
      latlng: L.LatLng | undefined,
      mode: 'cursor' | 'touch'
    ) => {
      if (!latlng) return;
      pendingLiveCoordRef.current = { lat: latlng.lat, lng: latlng.lng, mode };
      if (liveCoordRafRef.current === null) {
        liveCoordRafRef.current = window.requestAnimationFrame(flushLiveCoord);
      }
    };

    const handleMapMouseMove = (event: L.LeafletMouseEvent) => {
      const orig = event.originalEvent as PointerEvent | MouseEvent | undefined;
      // Ignore emulated mousemove from touch devices so mobile updates only on deliberate tap/touch
      if (orig && 'pointerType' in orig && orig.pointerType === 'touch') {
        return;
      }
      scheduleLiveCoordUpdate(event.latlng, 'cursor');
    };

    const handleMapClickCoord = (event: L.LeafletMouseEvent) => {
      const isCoarsePointer =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches;
      scheduleLiveCoordUpdate(event.latlng, isCoarsePointer ? 'touch' : 'cursor');
    };

    const handleMapMouseOut = () => {
      if (liveCoordRowRef.current?.getAttribute('data-coord-mode') === 'touch') {
        return;
      }
      pendingLiveCoordRef.current = null;
      if (liveCoordRafRef.current !== null) {
        window.cancelAnimationFrame(liveCoordRafRef.current);
        liveCoordRafRef.current = null;
      }
      if (liveCoordPrefixRef.current) {
        liveCoordPrefixRef.current.textContent = 'INSPECT';
      }
      if (liveCoordValueRef.current) {
        liveCoordValueRef.current.textContent = 'MOVE OR TAP MAP';
      }
      if (liveCoordRowRef.current) {
        liveCoordRowRef.current.setAttribute('data-coord-mode', 'idle');
      }
    };

    map.on('mousemove', handleMapMouseMove);
    map.on('click', handleMapClickCoord);
    map.on('mouseout', handleMapMouseOut);
    map.on('move zoom moveend zoomend', updateBridgeAnchor);
    map.on('zoomend', syncSpiderfyPositions);

    const settleTimer = window.setTimeout(() => {
      map.invalidateSize();
      syncSpiderfyPositions();
    }, 220);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
            syncSpiderfyPositions();
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                map.invalidateSize();
                syncSpiderfyPositions();
              }
            },
            { threshold: 0.1 }
          )
        : null;
    intersectionObserver?.observe(container);

    return () => {
      window.clearTimeout(settleTimer);
      stopPursuitAnimationLoop();
      stopBeaconTrailFadeLoop();
      if (liveCoordRafRef.current !== null) {
        window.cancelAnimationFrame(liveCoordRafRef.current);
        liveCoordRafRef.current = null;
      }
      if (activeCameraMoveEndRef.current) {
        map.off('moveend', activeCameraMoveEndRef.current);
        activeCameraMoveEndRef.current = null;
      }
      map.off('mousemove', handleMapMouseMove);
      map.off('click', handleMapClickCoord);
      map.off('mouseout', handleMapMouseOut);
      map.off('move zoom moveend zoomend', updateBridgeAnchor);
      map.off('zoomend', syncSpiderfyPositions);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      spiderfyLayerRef.current = null;
      patrolLayerRef.current = null;
      baseRouteCasingLayerRef.current = null;
      baseRouteLayerRef.current = null;
      completedRouteLayerRef.current = null;
      remainingRouteLayerRef.current = null;
      patrolMarkerRef.current = null;
      beaconTrailLayersRef.current = [];
      beaconTrailPointsRef.current = [];
      markersRef.current.clear();
      markerOriginsRef.current.clear();
    };
  }, [
    canonicalRouteLatLngs,
    cartoConfig,
    stopBeaconTrailFadeLoop,
    stopPursuitAnimationLoop,
    syncSpiderfyPositions,
    updateBridgeAnchor,
  ]);

  // Non-destructive filter emphasis & marker highlight (never destroys markers, canonical route, or pursuit state)
  useEffect(() => {
    const activeId = activeLocation?.id ?? null;
    markersRef.current.forEach((marker, id) => {
      const el = marker.getElement();
      const shell = el?.querySelector('.trace-pin-shell');
      const isSelected = id === activeId;
      const isMatched = matchingLocationIds.has(id);

      if (shell) {
        shell.classList.toggle('is-active', isSelected);
        shell.classList.toggle('is-muted-filter', !isMatched);
        shell.setAttribute('data-filter-matched', isMatched ? 'true' : 'false');

        if (isSelected && !reducedMotion && sweepTick > 0) {
          shell.classList.remove('is-sweeping');
          void (shell as HTMLElement).offsetWidth;
          shell.classList.add('is-sweeping');
        } else if (!isSelected) {
          shell.classList.remove('is-sweeping');
        }
      }

      marker.setZIndexOffset(isSelected ? 600 : isMatched ? 200 : 0);
    });

    updateBridgeAnchor();
  }, [activeLocation?.id, matchingLocationIds, reducedMotion, sweepTick, updateBridgeAnchor]);

  // Handle external jumps from Section 03 (Professional Records) — focuses camera cleanly without auto-spawning
  useEffect(() => {
    if (focusRequestCount === 0) return;
    setActiveFilter('all');
    const target = portfolioLocations.find((l) => l.id === selectedLocationId);
    if (!target) return;

    const timer = window.setTimeout(() => {
      setSweepTick((t) => t + 1);
      moveCameraForSelection(target, 14);
    }, 320);

    return () => window.clearTimeout(timer);
  }, [focusRequestCount, selectedLocationId, moveCameraForSelection]);

  const handleFilterChange = (nextFilter: LocationFilter) => {
    setActiveFilter(nextFilter);
    const nextList = filterJourneyLocations(portfolioLocations, nextFilter);
    if (nextList.length > 0) {
      const currentStillVisible = nextList.some((l) => l.id === selectedLocationId);
      if (!currentStillVisible) {
        onSelectLocation(nextList[0].id);
      }
      setSweepTick((t) => t + 1);
    }

    // Gently frame the matched filter subset without touching canonical route or pursuit state
    const map = mapRef.current;
    const mappableFiltered = nextList.filter((loc) =>
      hasValidCoordinates(loc.latitude, loc.longitude)
    );
    if (!map || mappableFiltered.length === 0) return;

    const requestToken = selectionGuardRef.current.next();
    if (activeCameraMoveEndRef.current) {
      map.off('moveend', activeCameraMoveEndRef.current);
      activeCameraMoveEndRef.current = null;
    }
    map.closePopup();
    map.stop();

    const handleMoveEnd = () => {
      if (activeCameraMoveEndRef.current === handleMoveEnd) {
        activeCameraMoveEndRef.current = null;
      }
      if (!selectionGuardRef.current.isLatest(requestToken)) return;
      syncSpiderfyPositions();
      updateBridgeAnchor();
    };
    activeCameraMoveEndRef.current = handleMoveEnd;
    map.once('moveend', handleMoveEnd);

    if (mappableFiltered.length === 1) {
      const target = mappableFiltered[0];
      if (reducedMotionRef.current) {
        map.setView([target.latitude!, target.longitude!], 14, { animate: false });
      } else {
        map.flyTo([target.latitude!, target.longitude!], 14, {
          duration: 0.65,
          easeLinearity: 0.25,
        });
      }
    } else {
      const bounds = L.latLngBounds(
        mappableFiltered.map((l) => [l.latitude!, l.longitude!] as [number, number])
      );
      map.fitBounds(bounds, {
        paddingTopLeft: [64, 118],
        paddingBottomRight: [74, 112],
        maxZoom: 13,
        animate: !reducedMotionRef.current,
      });
    }
  };

  // Clicking a Trace Sequence node deploys/dispatches the patrol unit to that location
  const handleSelectAndFocus = (loc: PortfolioLocation) => {
    deployPursuitToLocation(loc, 14);
  };

  // Clicking "View on Map" in the Dossier focuses the selected location camera without forcing a duplicate spawn
  const handleFocusActiveOnMap = (loc: PortfolioLocation) => {
    setSweepTick((t) => t + 1);
    moveCameraForSelection(loc, 14);
  };

  // Subtle pointer-following tactical crosshair (direct DOM transform, zero React re-renders)
  const handleMapPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cursorCrosshairRef.current || !mapStageRef.current) return;
    const rect = mapStageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cursorCrosshairRef.current.style.opacity = '1';
    cursorCrosshairRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handleMapPointerLeave = () => {
    if (cursorCrosshairRef.current) {
      cursorCrosshairRef.current.style.opacity = '0';
    }
  };

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="journey-map-heading"
      className="relative bg-[#0E1013] py-20 sm:py-24 lg:py-28 text-[#F1EEE4] border-t border-[#F1EEE4]/10 overflow-x-clip"
    >
      {/* Subtle Top Atmospheric Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_65%_50%_at_25%_0%,rgba(245,213,42,0.06),transparent_75%)]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Unit Metadata Strip */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={hasEnteredViewport ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-5 border-b border-[#F1EEE4]/10 font-mono text-[11px] uppercase tracking-[0.2em]"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-[#F5D52A]">02 // FIELD OPERATIONS</span>
            <span aria-hidden="true" className="text-[#F1EEE4]/25">
              ·
            </span>
            <span className="text-[#A4B0A0]">THE TRACE MAP</span>
          </div>

          <span className="text-[#7E8680] tracking-[0.16em]">
            FIELD PURSUIT // CHRONOLOGICAL TRACE
          </span>
        </motion.div>

        {/* Editorial Headline + Open Unboxed Editorial Category Filters */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={hasEnteredViewport ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.46, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-7"
        >
          <div className="max-w-2xl">
            <StaggeredHeading
              as="h2"
              id="journey-map-heading"
              lines={['FOLLOW THE TRACE.']}
              className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#F1EEE4] [text-wrap:balance]"
            />

            <p className="mt-3.5 font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#F5D52A]">
              “EVERY COORDINATE LEAVES A LEAD.”
            </p>

            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#A4B0A0]">
              Every coordinate marks a chapter in the journey — a mapped archive through the places that shaped my education, work, and professional development.
            </p>
          </div>

          {/* Open Editorial Category Navigation (No Outer Rectangular Box) */}
          <nav
            role="tablist"
            aria-label="Filter trace map locations"
            className="flex flex-nowrap overflow-x-auto max-w-full items-center gap-x-3 sm:gap-x-5 border-b border-[#F1EEE4]/10 shrink-0 self-start lg:self-end [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {MAP_FILTERS.map((filter, idx) => {
              const selected = activeFilter === filter.id;
              const count = filterCounts[filter.id];
              return (
                <div
                  key={filter.id}
                  className="inline-flex items-center gap-3 sm:gap-5 shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-testid={`map-filter-${filter.id}`}
                    onClick={() => handleFilterChange(filter.id)}
                    className={`group relative inline-flex min-h-[40px] items-center gap-1 sm:gap-2 pb-2.5 pt-1 font-mono text-[9.5px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.16em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] ${
                      selected
                        ? 'font-bold text-[#F5D52A]'
                        : 'font-medium text-[#9BA3AD] hover:text-[#F1EEE4]'
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={`inline-flex items-center justify-center rounded-full px-1 sm:px-1.5 py-0.5 tabular-nums text-[9px] sm:text-[9.5px] leading-none transition-colors ${
                        selected
                          ? 'bg-[#F5D52A] font-bold text-[#050608]'
                          : 'text-[#7E8680] group-hover:text-[#C8CECB]'
                      }`}
                    >
                      {count.toString().padStart(2, '0')}
                    </span>
                    {selected ? (
                      <motion.span
                        layoutId="trace-filter-underline"
                        aria-hidden="true"
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-[#F5D52A]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-[#F5D52A]/40 opacity-0 transition-opacity duration-200 group-hover:opacity-60"
                      />
                    )}
                  </button>
                  {idx < MAP_FILTERS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline-block mb-1.5 h-3 w-px rotate-[18deg] bg-[#F1EEE4]/14"
                    />
                  )}
                </div>
              );
            })}
          </nav>
        </motion.div>

        {/* Main ~66% Open Cartographic Canvas + ~34% Floating Field Notes */}
        <div className="relative mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.92fr)_minmax(340px,1fr)] gap-9 lg:gap-12 items-start">
          {/* LEFT (~66%): Open Investigation Map Canvas (Corner Brackets, No Full Rectangular Frame) */}
          <div className="relative flex flex-col">
            <div
              ref={mapStageRef}
              onMouseMove={handleMapPointerMove}
              onMouseLeave={handleMapPointerLeave}
              className={`trace-map-stage isolate z-0 relative overflow-hidden bg-[#050608] shadow-[0_36px_80px_-42px_rgba(0,0,0,0.95)] ${
                hasEnteredViewport ? 'is-entered' : ''
              }`}
            >
              {/* Four Crisp Cartographic Corner Registration Brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-[410] h-5 w-5 border-t-2 border-l-2 border-[#F5D52A]/85"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 z-[410] h-5 w-5 border-t-2 border-r-2 border-[#F5D52A]/85"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 z-[410] h-5 w-5 border-b-2 border-l-2 border-[#F5D52A]/85"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 z-[410] h-5 w-5 border-b-2 border-r-2 border-[#F5D52A]/85"
              />

              {/* Subtle Mid-Edge Perimeter Drafting Ticks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 z-[410] h-2 w-px -translate-x-1/2 bg-[#F1EEE4]/25"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-1/2 z-[410] h-2 w-px -translate-x-1/2 bg-[#F1EEE4]/25"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1/2 z-[410] h-px w-2 -translate-y-1/2 bg-[#F1EEE4]/25"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-1/2 z-[410] h-px w-2 -translate-y-1/2 bg-[#F1EEE4]/25"
              />

              {/* Interactive Leaflet Map Surface (Never clipped via clip-path) */}
              <div
                ref={mapContainerRef}
                data-testid="journey-leaflet-map"
                aria-label="Interactive CARTO Dark Matter field operations map showing SMK Letris Indonesia 2, UIN Syarif Hidayatullah Jakarta, Apotek Parakan, and PT Digital Hasanah Indonesia at Alamanda Tower Jakarta Selatan"
                className="h-[395px] sm:h-[475px] lg:h-[600px] w-full z-10"
              />

              {/* Subtle Low-Opacity Technical Coordinate Grid + Edge Vignette */}
              <div
                aria-hidden="true"
                className="trace-map-grid-overlay pointer-events-none absolute inset-0 z-[380]"
              />

              {/* Subtle Cursor-Following Tactical Crosshair (Desktop Fine Pointer Only) */}
              <div
                ref={cursorCrosshairRef}
                aria-hidden="true"
                className="pointer-events-none hidden lg:block absolute top-0 left-0 z-[385] -ml-4 -mt-4 h-8 w-8 opacity-0 transition-opacity duration-200 will-change-transform"
              >
                <span className="absolute left-1/2 top-0 h-2 w-px -translate-x-1/2 bg-[#F5D52A]/55" />
                <span className="absolute left-1/2 bottom-0 h-2 w-px -translate-x-1/2 bg-[#F5D52A]/55" />
                <span className="absolute top-1/2 left-0 h-px w-2 -translate-y-1/2 bg-[#F5D52A]/55" />
                <span className="absolute top-1/2 right-0 h-px w-2 -translate-y-1/2 bg-[#F5D52A]/55" />
                <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F5D52A]/65" />
              </div>

              {/* Feature 05: Crisp Target Acquisition Lock Reticle (Direct DOM Positioning, Zero React Re-render) */}
              <div
                ref={targetLockReticleRef}
                data-testid="target-lock-reticle"
                aria-hidden="true"
                className="trace-target-lock pointer-events-none absolute top-0 left-0 z-[390] h-14 w-14"
              >
                <span className="absolute top-0 left-0 h-3 w-3 border-t-[1.5px] border-l-[1.5px] border-[#F5D52A]" />
                <span className="absolute top-0 right-0 h-3 w-3 border-t-[1.5px] border-r-[1.5px] border-[#F5D52A]" />
                <span className="absolute bottom-0 left-0 h-3 w-3 border-b-[1.5px] border-l-[1.5px] border-[#F5D52A]" />
                <span className="absolute bottom-0 right-0 h-3 w-3 border-b-[1.5px] border-r-[1.5px] border-[#F5D52A]" />
                <span className="absolute left-1/2 top-0.5 h-2 w-px -translate-x-1/2 bg-[#F5D52A]/70" />
                <span className="absolute left-1/2 bottom-0.5 h-2 w-px -translate-x-1/2 bg-[#F5D52A]/70" />
                <span className="absolute top-1/2 left-0.5 h-px w-2 -translate-y-1/2 bg-[#F5D52A]/70" />
                <span className="absolute top-1/2 right-0.5 h-px w-2 -translate-y-1/2 bg-[#F5D52A]/70" />
              </div>

              {/* Compact Floating Pursuit Status + Hairline Radio Dispatch Log (No Dashboard Box, No Manual Controls) */}
              <div
                data-testid="pursuit-status-readout"
                data-pursuit-status={pursuitStatus}
                data-vehicle-visible={vehicleVisible ? 'true' : 'false'}
                data-pursuit-destination={pursuitDestinationId ?? ''}
                aria-label="Patrol unit deployment status and radio dispatch log"
                className="pointer-events-none absolute top-3.5 left-[54px] z-[405] flex flex-col items-start max-w-[calc(100%-70px)] sm:max-w-[300px]"
              >
                <div className="bg-gradient-to-r from-[#050608]/92 via-[#050608]/78 to-transparent pl-3 pr-5 py-1.5 border-l-2 border-[#F5D52A]/85 backdrop-blur-[2px] font-mono">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em]">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                        pursuitStatus === 'moving'
                          ? 'bg-[#5CD68D] animate-pulse'
                          : pursuitStatus === 'arrived'
                            ? 'bg-[#F5D52A]'
                            : 'bg-[#8E9690]'
                      }`}
                    />
                    <span
                      data-testid="pursuit-status-headline"
                      className={
                        pursuitStatus === 'moving'
                          ? 'text-[#7BD4A0]'
                          : pursuitStatus === 'arrived'
                            ? 'text-[#F5D52A]'
                            : 'text-[#C8CECB]'
                      }
                    >
                      {pursuitStatusHeadline}
                    </span>
                  </div>

                  <p
                    data-testid="pursuit-target-readout"
                    className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.13em] tabular-nums ${
                      vehicleVisible ? 'text-[#F5D52A]' : 'text-[#8E9690]'
                    }`}
                  >
                    {pursuitTargetLabel}
                  </p>

                  {pursuitDetailLabel && (
                    <p
                      data-testid="pursuit-detail-readout"
                      role="status"
                      aria-live="polite"
                      className={`mt-0.5 text-[9px] font-semibold uppercase tracking-[0.15em] ${
                        pursuitStatus === 'arrived'
                          ? 'text-[#7BD4A0]'
                          : 'text-[#D6D4CC]'
                      }`}
                    >
                      {pursuitDetailLabel}
                    </p>
                  )}

                  {pursuitStatus === 'moving' && sirenStatus === 'active' && (
                    <p
                      data-testid="patrol-siren-status"
                      data-siren-audio-state={sirenStatus}
                      className="mt-0.5 text-[8.5px] font-semibold uppercase tracking-[0.15em] text-[#7BD4A0]"
                    >
                      SIREN // ACTIVE
                    </p>
                  )}

                  {/* Feature 01: Compact Radio Dispatch Log (Latest 3 Entries, Minimal Terminal Typography) */}
                  {dispatchLog.length > 0 && (
                    <div
                      data-testid="dispatch-log"
                      role="log"
                      aria-live="polite"
                      aria-label="Field dispatch radio log"
                      className="mt-1.5 pt-1.5 border-t border-[#F1EEE4]/12 space-y-0.5"
                    >
                      {dispatchLog.map((entry) => (
                        <p
                          key={entry.id}
                          data-testid="dispatch-log-entry"
                          className="dispatch-log-line flex items-baseline gap-1.5 text-[8.5px] leading-[1.35] uppercase tracking-[0.1em] tabular-nums"
                        >
                          {entry.timestamp && (
                            <span className="text-[#6F7873] shrink-0">
                              [{entry.timestamp}]
                            </span>
                          )}
                          <span
                            className={
                              entry.tone === 'yellow'
                                ? 'text-[#F5D52A] font-semibold'
                                : entry.tone === 'green'
                                  ? 'text-[#7BD4A0]'
                                  : 'text-[#C8CECB]'
                            }
                          >
                            {entry.message}
                          </span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Floating Top-Right Open Cartographic Pin Count & Dynamic Compass */}
              <div
                data-testid="map-tactical-compass"
                aria-label="Yellow trace pin count and north compass indicator"
                className="pointer-events-none hidden sm:flex absolute top-3.5 right-3.5 z-[400] items-center gap-3 rounded-full bg-[#050608]/76 pl-3.5 pr-1.5 py-1 backdrop-blur-sm font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6D4CC] trace-entry-control"
              >
                <span className="inline-flex items-center gap-1.5 text-[#F5D52A] font-semibold">
                  <svg
                    width="10"
                    height="13"
                    viewBox="0 0 28 36"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path
                      d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14C1.5 22.8 11.4 31.8 13.3 33.4C13.7 33.8 14.3 33.8 14.7 33.4C16.6 31.8 26.5 22.8 26.5 14C26.5 7.1 20.9 1.5 14 1.5Z"
                      fill="#F5D52A"
                    />
                    <circle cx="14" cy="13.8" r="4.5" fill="#050608" />
                  </svg>
                  <span className="tabular-nums">
                    {filteredLocations.length.toString().padStart(2, '0')} Pins
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-[#F1EEE4]/18"
                />

                <span className="relative inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#F5D52A]/45 bg-[#050608]/85 text-[#F1EEE4]">
                  <span
                    ref={compassNeedleRef}
                    className="inline-flex items-center justify-center transition-transform duration-150"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#F5D52A]" aria-hidden="true" />
                  </span>
                  <span className="ml-0.5 text-[8.5px] font-bold tracking-normal text-[#F1EEE4]">
                    N
                  </span>
                </span>
              </div>

              {/* Floating Bottom-Left Open Coordinate Annotation (Drafting Hairlines, No Box Card) */}
              {coordinateAnnotation && (
                <div
                  data-testid="map-coordinate-annotation"
                  aria-label="Selected site geographic coordinates"
                  className="pointer-events-none absolute bottom-5 left-3.5 z-[400] max-w-[calc(100%-108px)] sm:max-w-[330px] pl-3 py-1.5 border-l border-[#F5D52A]/75 bg-gradient-to-r from-[#050608]/88 via-[#050608]/72 to-transparent backdrop-blur-[2px] trace-entry-control"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 h-px w-3 bg-[#F5D52A]/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-px w-3 bg-[#F5D52A]/75"
                  />
                  <div className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em]">
                    <span className="font-bold text-[#F5D52A]">
                      {coordinateAnnotation.siteCode}
                    </span>
                    <span aria-hidden="true" className="text-[#F1EEE4]/25">
                      ·
                    </span>
                    <span className="text-[#9BA3AD]">
                      {coordinateAnnotation.recordCode}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] font-bold tracking-[0.06em] text-[#F1EEE4] tabular-nums">
                    {coordinateAnnotation.coordinatesLabel}
                  </p>
                  <p className="mt-0.5 font-mono text-[9.5px] text-[#9BA3AD] truncate">
                    {coordinateAnnotation.shortArea}
                  </p>
                  {/* Feature 03: Live Coordinate Inspector (Zero React re-renders, direct Leaflet latlng) */}
                  <div
                    ref={liveCoordRowRef}
                    data-testid="live-coordinate-inspector"
                    data-coord-mode="idle"
                    className="mt-1.5 pt-1 border-t border-[#F1EEE4]/12 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] tabular-nums"
                  >
                    <span
                      ref={liveCoordPrefixRef}
                      className="text-[#7BD4A0] font-semibold shrink-0"
                    >
                      INSPECT
                    </span>
                    <span aria-hidden="true" className="text-[#F1EEE4]/25">
                      //
                    </span>
                    <span
                      ref={liveCoordValueRef}
                      data-testid="live-coordinate-value"
                      className="text-[#C8CECB] truncate"
                    >
                      MOVE OR TAP MAP
                    </span>
                  </div>
                </div>
              )}

              {/* Honest API Key Missing Notice (Only when VITE_CARTO_BASEMAP_KEY is missing/placeholder) */}
              {!cartoConfig && (
                <div
                  role="status"
                  data-testid="carto-key-notice"
                  className="pointer-events-auto absolute top-16 left-4 right-4 sm:right-auto sm:max-w-md z-[405] border-l-2 border-[#F5D52A] bg-[#0B0D10]/94 px-4 py-3 text-left shadow-xl backdrop-blur-md"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F5D52A]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#F5D52A]">
                        CARTO DARK MATTER KEY REQUIRED
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#C8CECB]">
                        Set <code className="font-mono text-[#F1EEE4]">VITE_CARTO_BASEMAP_KEY</code> in{' '}
                        <code className="font-mono text-[#F1EEE4]">.env.local</code> to render CARTO Dark Matter raster tiles. All four yellow location pins and chronological routes remain active.
                      </p>
                      <a
                        href={CARTO_API_KEY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#F5D52A] underline underline-offset-4 hover:text-[#FCE254]"
                      >
                        <span>Request CARTO API Key</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Subtle Non-Blocking Tile Authorization Notice (Only if CARTO returns 403/load failure) */}
            {cartoConfig && tileLoadError && !tilesLoaded && (
              <div
                role="status"
                data-testid="carto-tile-error-notice"
                className="mt-3 flex items-start gap-2.5 border-l-2 border-[#F5D52A]/70 bg-[#12151A]/85 px-3.5 py-2.5 font-mono text-[10.5px] leading-relaxed text-[#C8CECB]"
              >
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5D52A]"
                  aria-hidden="true"
                />
                <span>
                  CARTO Dark Matter tiles returned an authorization/load error (HTTP 403). Verify that{' '}
                  <strong className="text-[#F1EEE4]">VITE_CARTO_BASEMAP_KEY</strong> in{' '}
                  <strong className="text-[#F1EEE4]">.env.local</strong> is complete and authorized for this host/domain in CARTO Basemaps settings.
                </span>
              </div>
            )}

            {/* Quiet Unboxed Cartographic Footnote */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] tracking-[0.06em] text-[#7E8680]">
              <span>
                FIELD PURSUIT // CHRONOLOGICAL TRACE · Select any pin or waypoint to deploy unit.
              </span>
              <span className="text-[#6F7873]">
                {cartoConfig
                  ? 'CARTO Dark Matter basemap · Zoom & pan enabled'
                  : 'Tactical dark canvas · Zoom & pan enabled'}
              </span>
            </div>

            {/* Desktop Connecting Hairline Bridging Map Canvas to Floating Location Dossier */}
            {bridgeAnchorY !== null && activeLocation && (
              <div
                aria-hidden="true"
                data-testid="trace-dossier-bridge"
                style={{ top: `${bridgeAnchorY}px` }}
                className="pointer-events-none hidden lg:flex items-center absolute right-0 translate-x-full w-12 z-20 -translate-y-1/2 transition-[top] duration-300 ease-out"
              >
                <span className="h-2 w-2 -ml-1 rounded-full border border-[#F5D52A] bg-[#050608] shadow-[0_0_8px_rgba(245,213,42,0.55)]" />
                <span className="flex-1 border-t border-dashed border-[#F5D52A]/55" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#F5D52A]" />
              </div>
            )}
          </div>

          {/* RIGHT (~34%): Floating Unboxed Field Notes (Location Dossier) */}
          <aside
            aria-label="Selected location field notes"
            className="lg:sticky lg:top-24 min-w-0"
          >
            {activeLocation && (
              <JourneyLocationPopup
                location={activeLocation}
                onFocusMap={handleFocusActiveOnMap}
              />
            )}
          </aside>
        </div>

        {/* Bottom Open Circular Trace Sequence (All 4 Chronological Nodes + Session Visited Stamps) */}
        <TraceSequenceBar
          locations={portfolioLocations}
          matchingLocationIds={matchingLocationIds}
          selectedLocationId={activeLocation?.id ?? null}
          patrolCurrentSiteId={vehicleVisible ? pursuitCurrentSiteId : null}
          visitedLocationIds={visitedLocationSet}
          justStampedLocationId={justStampedLocationId}
          hasEnteredViewport={hasEnteredViewport}
          onSelectLocation={handleSelectAndFocus}
          onResetFilter={() => handleFilterChange('all')}
        />
      </div>
    </section>
  );
}
