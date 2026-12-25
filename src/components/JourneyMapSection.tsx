import L from 'leaflet';
import { ChevronRight, MapPin, X } from 'lucide-react';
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
import { JourneyLocationPopup } from './JourneyLocationPopup';
import { DigitalStamp } from './motion/DigitalStamp';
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
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  const filteredLocations = useMemo(
    () => filterJourneyLocations(portfolioLocations, activeFilter),
    [activeFilter]
  );

  const activeLocation: PortfolioLocation = useMemo(() => {
    return (
      filteredLocations.find((loc) => loc.id === selectedLocationId) ??
      filteredLocations[0] ??
      portfolioLocations[0]
    );
  }, [filteredLocations, selectedLocationId]);

  const flyToLocation = useCallback(
    (loc: PortfolioLocation) => {
      const map = mapRef.current;
      const marker = markersRef.current.get(loc.id);
      if (map && hasValidCoordinates(loc.latitude, loc.longitude)) {
        map.invalidateSize();
        if (reducedMotion) {
          map.setView([loc.latitude!, loc.longitude!], 14, { animate: false });
          marker?.openPopup();
        } else {
          map.once('moveend', () => {
            marker?.openPopup();
          });
          map.flyTo([loc.latitude!, loc.longitude!], 14, {
            duration: 0.75,
          });
        }
      } else if (marker) {
        marker.openPopup();
      }
    },
    [reducedMotion]
  );

  // Initialize Leaflet + OpenStreetMap once with robust ResizeObserver & IntersectionObserver
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [-6.322, 106.755],
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    // Official OpenStreetMap tiles (free, zero API key) + required OSM attribution
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    const settleTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 250);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                map.invalidateSize();
              }
            },
            { threshold: 0.1 }
          )
        : null;
    intersectionObserver?.observe(container);

    return () => {
      window.clearTimeout(settleTimer);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  // Render markers & dashed forensic journey trace when filter changes
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markersRef.current.clear();

    const mappableLocations = filteredLocations.filter((loc) =>
      hasValidCoordinates(loc.latitude, loc.longitude)
    );

    // Visual sequence trace:
    // 01 SMK Letris -> 02 UIN Jakarta -> 03 Apotek Parakan -> 04 PT Digital Hasanah Indonesia (Alamanda Tower)
    if (mappableLocations.length >= 2) {
      const latlngs: [number, number][] = mappableLocations.map((loc) => [
        loc.latitude!,
        loc.longitude!,
      ]);
      L.polyline(latlngs, {
        color: '#F5D52A',
        weight: 2.5,
        opacity: 0.78,
        dashArray: '6 10',
        className: 'journey-animated-path',
      }).addTo(layerGroup);
    }

    mappableLocations.forEach((loc) => {
      const isApproximate = loc.accuracy === 'approximate';
      const icon = L.divIcon({
        className: 'journey-custom-div-icon',
        html: `
          <div class="journey-marker-shell ${
            isApproximate ? 'is-approximate' : ''
          }" data-location-id="${loc.id}" style="--marker-color:${loc.accentColor}">
            <span class="journey-marker-ring"></span>
            <span class="journey-marker-core">${loc.orderLabel}</span>
          </div>
        `,
        iconSize: [42, 42],
        iconAnchor: [21, 21],
        popupAnchor: [0, -18],
      });

      const marker = L.marker([loc.latitude!, loc.longitude!], {
        icon,
        title: loc.name,
        alt: `${loc.name} (${loc.displayLabel})`,
      });

      marker.bindTooltip(`${loc.recordCode} · ${loc.name}`, {
        direction: 'top',
        offset: [0, -18],
        opacity: 0.96,
      });

      const mapsHref = buildGoogleMapsSearchUrl(getLocationMapsQuery(loc));

      const isHorizontalLogo = loc.logo?.orientation === 'horizontal';
      const isLightLogoSurface = loc.logo?.surface === 'light';

      const logoMarkup = loc.logo
        ? `<div style="flex-shrink:0;width:${isHorizontalLogo ? '108px' : '58px'};height:${isHorizontalLogo ? '58px' : '58px'};border-radius:${isHorizontalLogo ? '9px' : '12px'};border:1px solid rgba(245,213,42,${isLightLogoSurface ? '0.58' : '0.45'});background:${isLightLogoSurface ? '#FFFFFF' : 'radial-gradient(circle at 50% 45%, rgba(241,238,228,0.11), rgba(34,38,44,0.98) 74%)'};padding:${isHorizontalLogo ? '5px' : '5px'};display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px rgba(0,0,0,0.45);">
            <img src="${loc.logo.src}" alt="${loc.logo.alt}" style="width:100%;height:100%;object-fit:contain;object-position:center;display:block;" />
          </div>`
        : '';

      const recordBadge = loc.logo?.badgeLabel
        ? `<span style="display:inline-block;margin-left:6px;padding:1px 5px;border-radius:3px;border:1px solid rgba(245,213,42,0.4);background:rgba(245,213,42,0.12);font-size:9px;font-family:monospace;font-weight:700;color:#F5D52A;letter-spacing:0.08em;">${loc.logo.badgeLabel}</span>`
        : '';

      const aliasMarkup = loc.additionalName
        ? `<div style="font-size:11px;font-family:monospace;color:#A4B0A0;margin-top:2px;">(${loc.additionalName})</div>`
        : '';

      marker.bindPopup(
        `<div style="min-width:236px;max-width:290px;padding:2px;">
          <div style="display:flex;flex-direction:${isHorizontalLogo ? 'column' : 'row'};align-items:flex-start;gap:${isHorizontalLogo ? '6px' : '10px'};">
            ${logoMarkup}
            <div style="min-width:0;flex:1;width:100%;">
              <div style="font-size:10px;font-family:monospace;color:${loc.accentColor};text-transform:uppercase;letter-spacing:0.08em;display:flex;flex-wrap:wrap;align-items:center;gap:4px;">
                <span>${loc.recordCode} · ${loc.displayLabel}</span>
                ${recordBadge}
              </div>
              <div style="font-weight:700;font-size:14px;margin-top:3px;color:#F1EEE4;line-height:1.25;">${loc.name}</div>
              ${aliasMarkup}
            </div>
          </div>
          <div style="font-size:11px;color:#C8CECB;margin-top:6px;line-height:1.45;overflow-wrap:anywhere;">${loc.address}</div>
          <div style="font-size:11px;color:#A4B0A0;margin-top:5px;line-height:1.45;">${loc.description}</div>
          <div style="margin-top:7px;">
            <a href="${mapsHref}" target="_blank" rel="noopener noreferrer" style="font-size:11px;font-family:monospace;color:#F5D52A;text-decoration:underline;">Open in Google Maps &rarr;</a>
          </div>
        </div>`,
        {
          autoPanPaddingTopLeft: L.point(24, 64),
          autoPanPaddingBottomRight: L.point(24, 24),
        }
      );

      marker.on('click', () => {
        onSelectRef.current(loc.id);
        if (window.innerWidth < 1024) {
          setMobileSheetOpen(true);
        }
      });

      marker.addTo(layerGroup);
      markersRef.current.set(loc.id, marker);
    });

    if (mappableLocations.length === 1) {
      map.flyTo([mappableLocations[0].latitude!, mappableLocations[0].longitude!], 14, {
        duration: reducedMotion ? 0 : 0.8,
      });
    } else if (mappableLocations.length > 1) {
      const bounds = L.latLngBounds(
        mappableLocations.map((l) => [l.latitude!, l.longitude!] as [number, number])
      );
      map.fitBounds(bounds, {
        padding: [52, 52],
        maxZoom: 13,
        animate: !reducedMotion,
      });
    }
  }, [filteredLocations, reducedMotion]);

  // Highlight active marker in-place without resetting zoom or closing popups
  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      const el = marker.getElement();
      const shell = el?.querySelector('.journey-marker-shell');
      if (shell) {
        shell.classList.toggle('is-active', id === activeLocation.id);
      }
      marker.setZIndexOffset(id === activeLocation.id ? 500 : 0);
    });
  }, [activeLocation.id, filteredLocations]);

  // Handle external jumps from Professional Records
  useEffect(() => {
    if (focusRequestCount === 0) return;
    setActiveFilter('all');
    const target = portfolioLocations.find((l) => l.id === selectedLocationId);
    if (!target) return;

    const timer = window.setTimeout(() => {
      flyToLocation(target);
      if (window.innerWidth < 1024) {
        setMobileSheetOpen(true);
      }
    }, 320);

    return () => window.clearTimeout(timer);
  }, [focusRequestCount, selectedLocationId, flyToLocation]);

  useEffect(() => {
    if (!mobileSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSheetOpen]);

  const handleSelectAndFocus = (loc: PortfolioLocation, openSheetOnMobile = true) => {
    onSelectLocation(loc.id);
    flyToLocation(loc);
    if (openSheetOnMobile && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
  };

  return (
    <section
      id="journey"
      aria-labelledby="journey-map-heading"
      className="relative bg-[#111315] py-20 sm:py-24 lg:py-28 text-[#F1EEE4] bg-forensic-grid-dark border-t border-[#F1EEE4]/10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header & Category Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F5D52A]">
                02 // FIELD INVESTIGATION MAP
              </span>
              <DigitalStamp label="4 VERIFIED SITES" tone="muted" tilted={false} size="sm" />
            </div>

            <StaggeredHeading
              as="h2"
              id="journey-map-heading"
              lines={['FIELD NOTES —', 'PLACES THAT SHAPED MY JOURNEY.']}
              className="mt-4 font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.01] tracking-[-0.03em] text-[#F1EEE4]"
            />

            <p className="mt-4 max-w-xl text-base text-[#A4B0A0]">
              Every coordinate marks a real milestone — from vocational school and university to IT operations and industry internship across Tangerang Selatan and Jakarta Selatan.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter journey map places"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#F1EEE4]/14 bg-[#191C20] p-1.5 shrink-0"
          >
            {MAP_FILTERS.map((filter) => {
              const selected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveFilter(filter.id);
                    const nextList = filterJourneyLocations(portfolioLocations, filter.id);
                    if (nextList.length > 0) {
                      onSelectLocation(nextList[0].id);
                    }
                  }}
                  className={`rounded-lg px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] ${
                    selected
                      ? 'bg-[#F5D52A] text-[#111315]'
                      : 'text-[#A4B0A0] hover:text-[#F1EEE4]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive 65% Map / 35% Field Report Selector + Address Card */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.82fr)_minmax(350px,1fr)] gap-6 items-start">
          {/* Left: Leaflet Interactive Map */}
          <div className="lg:sticky lg:top-24 flex flex-col">
            <div className="relative overflow-hidden rounded-2xl border border-[#F1EEE4]/16 bg-[#0E1012] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]">
              <div
                ref={mapContainerRef}
                data-testid="journey-leaflet-map"
                aria-label="Interactive field map showing SMK Letris Indonesia 2, UIN Syarif Hidayatullah Jakarta, Apotek Parakan, and PT Digital Hasanah Indonesia at Alamanda Tower Jakarta Selatan"
                className="h-[400px] sm:h-[440px] lg:h-[540px] w-full z-10"
              />

              {/* Compact Map Legend Overlay */}
              <div className="pointer-events-none absolute top-4 right-4 z-[400] hidden sm:flex items-center gap-4 rounded-lg border border-[#F1EEE4]/16 bg-[#111315]/92 px-3.5 py-2 backdrop-blur-md text-[11px] font-mono text-[#E3E0D6]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBE63D]" />
                  Education
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF9E64]" />
                  Work
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#4F7CFF]" />
                  Internship
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-1 font-mono text-[11px] text-[#A4B0A0]">
              <p>
                TRACE SEQUENCE: 01 SMK Letris &rarr; 02 UIN Jakarta &rarr; 03 Apotek Parakan &rarr; 04 PT Digital Hasanah Indonesia (Alamanda Tower, Jakarta Selatan).
              </p>
              <p className="text-[#7E8680]">
                Dashed path represents personal chronological progression (not daily commute). Map tiles powered by OpenStreetMap contributors.
              </p>
            </div>
          </div>

          {/* Right: Field Report List + Complete Unclipped Detail Card */}
          <div className="flex flex-col gap-4">
            <div
              className="grid grid-cols-1 gap-2.5"
              aria-label="Field investigation location selector"
            >
              {filteredLocations.map((loc) => {
                const isSelected = loc.id === activeLocation.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectAndFocus(loc, true)}
                    aria-pressed={isSelected}
                    data-testid={`location-item-${loc.id}`}
                    className={`group flex items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] ${
                      isSelected
                        ? 'border-[#F5D52A]/80 bg-[#1E2227] shadow-[0_14px_28px_-16px_rgba(245,213,42,0.28)]'
                        : 'border-[#F1EEE4]/12 bg-[#17191D] hover:border-[#F1EEE4]/30 hover:bg-[#1D2025]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold text-[#111315]"
                        style={{ backgroundColor: loc.accentColor }}
                      >
                        {loc.orderLabel}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-display text-sm font-bold text-[#F1EEE4] whitespace-normal break-normal">
                            {loc.name}
                          </p>
                          {loc.isCurrent && (
                            <span className="rounded bg-[#F5D52A]/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#F5D52A]">
                              CURRENT
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-[#A4B0A0] whitespace-normal break-normal">
                          {loc.recordCode} · {loc.shortArea}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      className="mt-1 h-4 w-4 shrink-0 text-[#88908A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F5D52A] lg:hidden"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Mobile Trigger Button to Open Bottom Sheet */}
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                data-testid="mobile-open-detail-sheet"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5D52A] px-5 py-3.5 text-sm font-bold text-[#111315] shadow-lg cursor-pointer"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Inspect Field Report: {activeLocation.name}</span>
              </button>
            </div>

            {/* Desktop Complete Detail Panel */}
            <div className="hidden lg:block">
              <JourneyLocationPopup
                location={activeLocation}
                onFocusMap={(loc) => handleSelectAndFocus(loc, false)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet for Full Unclipped Address Details */}
      <AnimatePresence>
        {mobileSheetOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Field report for ${activeLocation.name}`}
            data-testid="mobile-location-sheet"
            className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          >
            <motion.button
              type="button"
              aria-label="Close field report sheet"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSheetOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={reducedMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reducedMotion ? undefined : { y: '100%' }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-h-[86vh] overflow-y-auto rounded-t-3xl border-t border-[#F1EEE4]/16 bg-[#191C20] px-5 pt-3 pb-8 shadow-2xl"
            >
              <div className="sticky top-0 z-20 -mx-5 mb-3 flex items-center justify-between border-b border-[#F1EEE4]/10 bg-[#191C20]/95 px-5 py-3 backdrop-blur-md">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#F5D52A]">
                  FIELD REPORT · {activeLocation.recordCode}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="Close field report"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F1EEE4]/16 text-[#F1EEE4] hover:border-[#F5D52A] hover:text-[#F5D52A] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <JourneyLocationPopup
                location={activeLocation}
                inBottomSheet
                onFocusMap={(loc) => {
                  setMobileSheetOpen(false);
                  flyToLocation(loc);
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
