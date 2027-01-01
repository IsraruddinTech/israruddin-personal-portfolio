import L from 'leaflet';
import { AlertTriangle, Compass, ExternalLink } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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
import { filterJourneyLocations } from '../utils/portfolioFilters';
import {
  buildCartoDarkMatterConfig,
  buildCoordinateAnnotation,
  buildYellowMapPinHtml,
  CARTO_API_KEY_URL,
  CARTO_DARK_MATTER_ATTRIBUTION,
  computeBridgeAnchorY,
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
  const [routeRevealed, setRouteRevealed] = useState(false);
  const [bridgeAnchorY, setBridgeAnchorY] = useState<number | null>(null);
  const [sweepTick, setSweepTick] = useState(0);
  const [tileLoadError, setTileLoadError] = useState(false);
  const [tilesLoaded, setTilesLoaded] = useState(false);

  const cartoConfig = useMemo(
    () => buildCartoDarkMatterConfig(import.meta.env.VITE_CARTO_BASEMAP_KEY),
    []
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const routeRevealedRef = useRef(routeRevealed);
  routeRevealedRef.current = routeRevealed;
  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  const filteredLocations = useMemo(
    () => filterJourneyLocations(portfolioLocations, activeFilter),
    [activeFilter]
  );

  const filterCounts = useMemo(
    () => ({
      all: portfolioLocations.length,
      education: filterJourneyLocations(portfolioLocations, 'education').length,
      work: filterJourneyLocations(portfolioLocations, 'work').length,
      internship: filterJourneyLocations(portfolioLocations, 'internship').length,
    }),
    []
  );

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
    const point = map.latLngToContainerPoint([loc.latitude!, loc.longitude!]);
    const clamped = computeBridgeAnchorY(point.y, container.clientHeight, 48);
    setBridgeAnchorY(clamped);
  }, []);

  const flyToLocation = useCallback(
    (loc: PortfolioLocation) => {
      const map = mapRef.current;
      const marker = markersRef.current.get(loc.id);
      setSweepTick((t) => t + 1);

      if (map && hasValidCoordinates(loc.latitude, loc.longitude)) {
        map.invalidateSize();
        if (reducedMotion) {
          map.setView([loc.latitude!, loc.longitude!], 14, { animate: false });
          updateBridgeAnchor();
        } else {
          map.flyTo([loc.latitude!, loc.longitude!], 14, {
            duration: 0.72,
            easeLinearity: 0.25,
          });
        }
      } else if (marker) {
        marker.openPopup();
      }
    },
    [reducedMotion, updateBridgeAnchor]
  );

  // Trigger subtle chronological route reveal once Section 02 enters viewport
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setRouteRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRouteRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [reducedMotion]);

  // Apply route reveal class directly to SVG path without tearing down markers
  useEffect(() => {
    if (!routeRevealed) return;
    const pathEl = routePolylineRef.current?.getElement();
    if (pathEl) {
      pathEl.classList.add('is-revealed');
    }
  }, [routeRevealed, filteredLocations]);

  // Initialize Leaflet with CARTO Dark Matter (when VITE_CARTO_BASEMAP_KEY is configured)
  // or a pure #050608 tactical black fallback without ever reverting to standard OSM tiles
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

    // Minimal real geographic metric scale bar
    L.control
      .scale({
        metric: true,
        imperial: false,
        maxWidth: 92,
        position: 'bottomright',
      })
      .addTo(map);

    const layerGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    map.on('move zoom moveend zoomend', updateBridgeAnchor);

    const settleTimer = window.setTimeout(() => {
      map.invalidateSize();
      updateBridgeAnchor();
    }, 260);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
            updateBridgeAnchor();
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                map.invalidateSize();
                updateBridgeAnchor();
              }
            },
            { threshold: 0.1 }
          )
        : null;
    intersectionObserver?.observe(container);

    return () => {
      window.clearTimeout(settleTimer);
      map.off('move zoom moveend zoomend', updateBridgeAnchor);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      routePolylineRef.current = null;
      markersRef.current.clear();
    };
  }, [cartoConfig, updateBridgeAnchor]);

  // Render yellow map pin markers & subtle glowing yellow chronological route
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markersRef.current.clear();
    routePolylineRef.current = null;

    const mappableLocations = filteredLocations.filter((loc) =>
      hasValidCoordinates(loc.latitude, loc.longitude)
    );

    // Chronological trace route: 01 SMK Letris -> 02 UIN Jakarta -> 03 Apotek Parakan -> 04 PT Digital Hasanah Indonesia
    if (mappableLocations.length >= 2) {
      const latlngs: [number, number][] = mappableLocations.map((loc) => [
        loc.latitude!,
        loc.longitude!,
      ]);

      const polyline = L.polyline(latlngs, {
        color: '#F5D52A',
        weight: 1.6,
        opacity: 0.62,
        dashArray: '5 8',
        className: `trace-route-path ${
          routeRevealedRef.current ? 'is-revealed' : ''
        }`,
      }).addTo(layerGroup);
      routePolylineRef.current = polyline;
    }

    const currentActiveId = activeLocationRef.current?.id ?? null;

    mappableLocations.forEach((loc) => {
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
        zIndexOffset: isInitiallyActive ? 600 : 0,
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
          autoPanPaddingTopLeft: L.point(24, 56),
          autoPanPaddingBottomRight: L.point(24, 24),
        }
      );

      marker.on('click', () => {
        onSelectRef.current(loc.id);
        setSweepTick((t) => t + 1);
        if (hasValidCoordinates(loc.latitude, loc.longitude)) {
          if (reducedMotion) {
            map.setView(
              [loc.latitude!, loc.longitude!],
              Math.max(map.getZoom(), 13),
              { animate: false }
            );
          } else {
            map.panTo([loc.latitude!, loc.longitude!], {
              animate: true,
              duration: 0.6,
            });
          }
        }
      });

      marker.addTo(layerGroup);
      markersRef.current.set(loc.id, marker);
    });

    if (mappableLocations.length === 1) {
      map.flyTo(
        [mappableLocations[0].latitude!, mappableLocations[0].longitude!],
        14,
        {
          duration: reducedMotion ? 0 : 0.75,
        }
      );
    } else if (mappableLocations.length > 1) {
      const bounds = L.latLngBounds(
        mappableLocations.map(
          (l) => [l.latitude!, l.longitude!] as [number, number]
        )
      );
      map.fitBounds(bounds, {
        paddingTopLeft: [64, 86],
        paddingBottomRight: [64, 118],
        maxZoom: 13,
        animate: !reducedMotion,
      });
    }

    const syncTimer = window.setTimeout(updateBridgeAnchor, 280);
    return () => window.clearTimeout(syncTimer);
  }, [filteredLocations, reducedMotion, updateBridgeAnchor]);

  // Highlight active yellow map pin + trigger subtle focus ring sweep
  useEffect(() => {
    const activeId = activeLocation?.id ?? null;
    markersRef.current.forEach((marker, id) => {
      const el = marker.getElement();
      const shell = el?.querySelector('.trace-pin-shell');
      if (shell) {
        const isSelected = id === activeId;
        shell.classList.toggle('is-active', isSelected);

        if (isSelected && !reducedMotion && sweepTick > 0) {
          shell.classList.remove('is-sweeping');
          void (shell as HTMLElement).offsetWidth;
          shell.classList.add('is-sweeping');
        } else if (!isSelected) {
          shell.classList.remove('is-sweeping');
        }
      }
      marker.setZIndexOffset(id === activeId ? 600 : 0);
    });

    updateBridgeAnchor();
  }, [activeLocation?.id, filteredLocations, reducedMotion, sweepTick, updateBridgeAnchor]);

  // Handle external jumps from Section 03 (Professional Records)
  useEffect(() => {
    if (focusRequestCount === 0) return;
    setActiveFilter('all');
    const target = portfolioLocations.find((l) => l.id === selectedLocationId);
    if (!target) return;

    const timer = window.setTimeout(() => {
      flyToLocation(target);
    }, 320);

    return () => window.clearTimeout(timer);
  }, [focusRequestCount, selectedLocationId, flyToLocation]);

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
  };

  const handleSelectAndFocus = (loc: PortfolioLocation) => {
    onSelectLocation(loc.id);
    flyToLocation(loc);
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
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-5 border-b border-[#F1EEE4]/10 font-mono text-[11px] uppercase tracking-[0.2em]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-[#F5D52A]">02 // FIELD OPERATIONS</span>
            <span aria-hidden="true" className="text-[#F1EEE4]/25">
              ·
            </span>
            <span className="text-[#A4B0A0]">LOCATION INTELLIGENCE</span>
          </div>

          <span className="text-[#7E8680] tracking-[0.16em]">
            CASE ISR-001 / LOCATION RECORDS
          </span>
        </div>

        {/* Editorial Headline + Compact Field-Operation Filter Tabs */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-7">
          <div className="max-w-2xl">
            <StaggeredHeading
              as="h2"
              id="journey-map-heading"
              lines={['THE TRACE MAP.']}
              className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#F1EEE4]"
            />

            <p className="mt-3.5 font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.18em] text-[#F5D52A]">
              “EVERY COORDINATE LEAVES A LEAD.”
            </p>

            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#A4B0A0]">
              Every coordinate marks a chapter in the journey — a mapped archive through the places that shaped my education, work, and professional development.
            </p>
          </div>

          {/* Compact Field-Operation Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter trace map locations"
            className="flex flex-wrap items-center gap-1 border border-[#F1EEE4]/14 bg-[#14171B] p-1 shrink-0 self-start lg:self-end"
          >
            {MAP_FILTERS.map((filter) => {
              const selected = activeFilter === filter.id;
              const count = filterCounts[filter.id];
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`map-filter-${filter.id}`}
                  onClick={() => handleFilterChange(filter.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] ${
                    selected
                      ? 'bg-[#F5D52A] text-[#111315]'
                      : 'text-[#A4B0A0] hover:text-[#F1EEE4]'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`tabular-nums text-[10px] ${
                      selected ? 'text-[#111315]/75' : 'text-[#7E8680]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 65% Interactive Investigation Map + 35% Layered Location Dossier */}
        <div className="relative mt-9 grid grid-cols-1 lg:grid-cols-[minmax(0,1.86fr)_minmax(350px,1fr)] gap-7 lg:gap-8 items-start">
          {/* LEFT (~65%): Urban Investigation Map Focal Stage */}
          <div className="relative lg:sticky lg:top-24 flex flex-col">
            <div className="trace-map-stage isolate z-0 relative overflow-hidden border border-[#F1EEE4]/14 bg-[#050608] shadow-[0_32px_70px_-34px_rgba(0,0,0,0.95)]">
              {/* Four Minimal Registration Corner Brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-[410] h-3.5 w-3.5 border-t-2 border-l-2 border-[#F5D52A]/75"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 z-[410] h-3.5 w-3.5 border-t-2 border-r-2 border-[#F5D52A]/75"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 z-[410] h-3.5 w-3.5 border-b-2 border-l-2 border-[#F5D52A]/75"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 z-[410] h-3.5 w-3.5 border-b-2 border-r-2 border-[#F5D52A]/75"
              />

              {/* Interactive Leaflet Map Surface */}
              <div
                ref={mapContainerRef}
                data-testid="journey-leaflet-map"
                aria-label="Interactive tactical black trace map showing SMK Letris Indonesia 2, UIN Syarif Hidayatullah Jakarta, Apotek Parakan, and PT Digital Hasanah Indonesia at Alamanda Tower Jakarta Selatan"
                className="h-[380px] sm:h-[460px] lg:h-[580px] w-full z-10"
              />

              {/* Subtle Low-Opacity Technical Coordinate Grid + Edge Vignette */}
              <div
                aria-hidden="true"
                className="trace-map-grid-overlay pointer-events-none absolute inset-0 z-[380]"
              />

              {/* Subtle Tactical Center Crosshair */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[385] flex items-center justify-center"
              >
                <span className="relative h-7 w-7 opacity-25">
                  <span className="absolute left-1/2 top-0 h-2 w-px -translate-x-1/2 bg-[#F5D52A]" />
                  <span className="absolute left-1/2 bottom-0 h-2 w-px -translate-x-1/2 bg-[#F5D52A]" />
                  <span className="absolute top-1/2 left-0 h-px w-2 -translate-y-1/2 bg-[#F5D52A]" />
                  <span className="absolute top-1/2 right-0 h-px w-2 -translate-y-1/2 bg-[#F5D52A]" />
                </span>
              </div>

              {/* Compact Top-Right Tactical Yellow Pin & North Compass Indicator */}
              <div
                data-testid="map-tactical-compass"
                aria-label="Yellow trace pin legend and north compass indicator"
                className="pointer-events-none absolute top-3.5 right-3.5 z-[400] flex items-center gap-3 border border-[#F1EEE4]/14 bg-[#050608]/88 px-3 py-1.5 backdrop-blur-sm font-mono text-[10px] uppercase tracking-[0.14em] text-[#C8CECB]"
              >
                <span className="inline-flex items-center gap-1.5 text-[#F5D52A] font-semibold">
                  <svg
                    width="11"
                    height="14"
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
                  <span>
                    {filteredLocations.length.toString().padStart(2, '0')} Pins
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-[#F1EEE4]/15"
                />
                <span className="inline-flex items-center gap-1 text-[#C8CECB]">
                  <Compass className="h-3 w-3 text-[#F5D52A]" aria-hidden="true" />
                  <span>N</span>
                </span>
              </div>

              {/* Subtle Factual Coordinate Annotation Overlay */}
              <AnimatePresence mode="wait">
                {coordinateAnnotation && (
                  <motion.div
                    key={coordinateAnnotation.recordCode}
                    data-testid="map-coordinate-annotation"
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute bottom-7 left-3.5 z-[400] max-w-[calc(100%-28px)] sm:max-w-xs border border-[#F1EEE4]/14 bg-[#050608]/92 px-3 py-2 backdrop-blur-sm font-mono"
                  >
                    <div className="flex items-center gap-2 text-[9.5px] uppercase tracking-[0.16em]">
                      <span className="font-bold text-[#F5D52A]">
                        {coordinateAnnotation.siteCode}
                      </span>
                      <span aria-hidden="true" className="text-[#F1EEE4]/25">
                        /
                      </span>
                      <span className="text-[#A4B0A0]">
                        {coordinateAnnotation.recordCode}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#F1EEE4] tabular-nums">
                      {coordinateAnnotation.coordinatesLabel}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#8E9690] truncate">
                      {coordinateAnnotation.shortArea}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Clear CARTO API Key Configuration Notice (shown only if key is unreadable; never prints key value) */}
            {!cartoConfig && (
              <div
                data-testid="carto-dev-key-notice"
                role="note"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-x border-b border-[#F5D52A]/28 bg-[#0B0D10] px-3.5 py-2.5 font-mono text-[10.5px] leading-relaxed text-[#C8CECB]"
              >
                <div className="flex items-start sm:items-center gap-2">
                  <AlertTriangle
                    className="h-3.5 w-3.5 shrink-0 text-[#F5D52A] mt-0.5 sm:mt-0"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-[#F5D52A]">MAP CONFIG:</strong>{' '}
                    <code className="text-[#F1EEE4]">VITE_CARTO_BASEMAP_KEY</code> is
                    not detected in <code className="text-[#F1EEE4]">.env.local</code>.
                    Add the key and restart the Vite server to load CARTO Dark Matter tiles.
                  </span>
                </div>
                <a
                  href={CARTO_API_KEY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 shrink-0 font-semibold uppercase tracking-[0.1em] text-[#F5D52A] hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5D52A]"
                >
                  <span>CARTO API Keys</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}

            {/* Quiet Tile Load Error Fallback Notice (only when CARTO tiles fail to load) */}
            {cartoConfig && tileLoadError && !tilesLoaded && (
              <div
                data-testid="carto-tile-error-notice"
                role="note"
                className="flex items-center gap-2 border-x border-b border-[#F5D52A]/24 bg-[#0B0D10] px-3.5 py-2 font-mono text-[10.5px] text-[#B8BEB9]"
              >
                <AlertTriangle
                  className="h-3.5 w-3.5 shrink-0 text-[#F5D52A]"
                  aria-hidden="true"
                />
                <span>
                  CARTO Dark Matter tiles returned an authorization/load error (HTTP 403).
                  Verify that <code className="text-[#F1EEE4]">VITE_CARTO_BASEMAP_KEY</code> in{' '}
                  <code className="text-[#F1EEE4]">.env.local</code> is complete and authorized
                  for this host/domain in CARTO Basemaps settings.
                </span>
              </div>
            )}

            {/* Subtle Desktop Connecting Bridge Line from Active Map Edge -> Location Dossier */}
            {bridgeAnchorY !== null && activeLocation && (
              <div
                aria-hidden="true"
                data-testid="map-dossier-bridge"
                className="pointer-events-none hidden lg:flex items-center absolute -right-8 z-20 w-8 transition-transform duration-300 ease-out"
                style={{
                  top: 0,
                  transform: `translate3d(0, ${bridgeAnchorY}px, 0)`,
                }}
              >
                <span className="h-1.5 w-1.5 -ml-[3px] rounded-full bg-[#F5D52A]" />
                <span className="h-px flex-1 bg-gradient-to-r from-[#F5D52A]/70 via-[#F5D52A]/40 to-[#F5D52A]/20" />
                <span className="h-1 w-1 rounded-full bg-[#F5D52A]/60" />
              </div>
            )}

            {/* Quiet Archival Footnote Below Map */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10.5px] text-[#7E8680]">
              <span>
                Select any yellow map pin or sequence node to focus site records.
              </span>
              <span>
                {cartoConfig
                  ? 'CARTO Dark Matter basemap · Zoom & pan enabled'
                  : 'Tactical #050608 fallback canvas · Zoom & pan enabled'}
              </span>
            </div>
          </div>

          {/* RIGHT (~35%): Cinematic Layered Location Dossier */}
          <div className="flex flex-col">
            {activeLocation ? (
              <JourneyLocationPopup
                location={activeLocation}
                onFocusMap={handleSelectAndFocus}
              />
            ) : (
              <div
                data-testid="dossier-empty-state"
                className="border border-dashed border-[#F1EEE4]/16 bg-[#15181C] p-6 font-mono text-xs text-[#9DA5A0]"
              >
                <p className="font-bold uppercase tracking-[0.16em] text-[#F1EEE4]">
                  NO SITE SELECTED
                </p>
                <p className="mt-2 font-sans text-sm leading-relaxed text-[#9DA5A0]">
                  No locations match the current filter. Select All Places to inspect all documented coordinates.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Horizontal Investigation Sequence */}
        <TraceSequenceBar
          locations={filteredLocations}
          selectedLocationId={activeLocation?.id ?? null}
          onSelectLocation={handleSelectAndFocus}
          onResetFilter={() => handleFilterChange('all')}
        />
      </div>
    </section>
  );
}
