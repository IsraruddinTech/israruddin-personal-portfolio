import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Route,
  ShieldAlert,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { PortfolioLocation } from '../data/locations';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  formatCoordinates,
  getLocationMapsQuery,
  hasValidCoordinates,
} from '../utils/mapLinks';
import { getSiteClassification } from '../utils/traceMap';

interface JourneyLocationPopupProps {
  location: PortfolioLocation;
  onFocusMap: (location: PortfolioLocation) => void;
  inBottomSheet?: boolean;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function JourneyLocationPopup({
  location,
  onFocusMap,
  inBottomSheet = false,
}: JourneyLocationPopupProps) {
  const reducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [location.id]);

  const classification = getSiteClassification(location);
  const query = getLocationMapsQuery(location);
  const searchUrl = buildGoogleMapsSearchUrl(query);
  const directionsUrl = buildGoogleMapsDirectionsUrl(query);
  const validCoords = hasValidCoordinates(location.latitude, location.longitude);

  const handleCopy = async (text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.article
        key={location.id}
        initial={reducedMotion ? false : { opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0, x: -8 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        data-testid="location-detail-card"
        aria-label={`Floating field notes for ${location.name}`}
        className={`relative flex flex-col text-[#F1EEE4] ${
          inBottomSheet
            ? 'pt-2'
            : 'pl-5 sm:pl-6 pr-2 py-2 bg-gradient-to-b from-[#14171D]/65 via-[#0E1013]/25 to-transparent'
        }`}
      >
        {/* Vertical Forensic-Yellow Drafting Guide Line + Top Circular Anchor */}
        {!inBottomSheet && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 bottom-2 left-0 w-px bg-gradient-to-b from-[#F5D52A] via-[#F5D52A]/45 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 -left-[4px] h-2 w-2 rounded-full bg-[#F5D52A] ring-4 ring-[#F5D52A]/15"
            />
            {/* Small Angular Corner Drafting Marker (Bottom-Right) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r border-[#F5D52A]/60"
            />
          </>
        )}

        {/* Floating Notched Site Label + Quiet Record Code */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="atlas-notched-label inline-flex items-center gap-2 bg-[#F5D52A]/12 px-3 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#F5D52A]">
            <span className="tabular-nums">{classification.fullLabel}</span>
          </div>

          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E9690] tabular-nums">
            {location.recordCode}
          </span>
        </div>

        {/* Subtle Classification & Accuracy Metadata Line */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pb-3.5 border-b border-[#F1EEE4]/10 font-mono text-[10px] uppercase tracking-[0.14em]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#F1EEE4]/8 px-2.5 py-0.5 font-semibold text-[#E3E0D6]">
              {location.displayLabel}
            </span>
            {location.isCurrent && (
              <span className="font-bold text-[#F5D52A]">· CURRENT</span>
            )}
          </div>

          <span
            data-testid="location-accuracy-badge"
            title={location.accuracyNote}
            className={`inline-flex items-center gap-1.5 font-semibold ${
              location.accuracy === 'verified'
                ? 'text-[#B8BEB9]'
                : 'text-[#E3A05B]'
            }`}
          >
            {location.accuracy === 'approximate' && (
              <>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#E3A05B] shrink-0"
                />
                <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
              </>
            )}
            <span>{location.accuracyBadge}</span>
          </span>
        </div>

        {/* Location Identity: Existing Logo + Editorial Title Hierarchy */}
        <div
          className={`mt-5 flex gap-4 ${
            location.logo?.orientation === 'horizontal'
              ? 'flex-col items-start'
              : 'items-start'
          }`}
        >
          {location.logo && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              data-testid="location-detail-logo"
              className={`relative flex shrink-0 items-center justify-center p-1.5 ${
                location.logo.orientation === 'horizontal'
                  ? 'h-[58px] w-[124px]'
                  : 'h-14 w-14'
              } ${
                location.logo.surface === 'light'
                  ? 'rounded-sm bg-white/95'
                  : 'rounded-sm bg-[#1A1D22]/85'
              }`}
            >
              <img
                src={location.logo.src}
                alt={location.logo.alt}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain object-center"
              />
            </motion.div>
          )}

          <div className="min-w-0 flex-1 w-full">
            <h3 className="font-display text-2xl sm:text-[1.6rem] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#F1EEE4] whitespace-normal break-normal">
              {location.name}
            </h3>

            {location.additionalName && (
              <p className="mt-1 font-mono text-[11px] text-[#9DA5A0]">
                Alias · <span className="text-[#E3E0D6]">{location.additionalName}</span>
              </p>
            )}

            {(location.educationLevel || location.major) && (
              <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#A4B0A0]">
                <span>{location.educationLevel}</span>
                {location.major && (
                  <>
                    <span className="mx-1.5 text-[#F1EEE4]/30">·</span>
                    <span className="text-[#F5D52A] font-semibold">
                      {location.studyMajorBadge
                        ? location.major
                        : `Program Studi ${location.major}`}
                    </span>
                  </>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Thin Separator + Address & Coordinates */}
        <div className="mt-5 pt-4 border-t border-dashed border-[#F1EEE4]/12">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E9690]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                className="h-3 w-3 shrink-0 text-[#F5D52A]"
                aria-hidden="true"
              />
              <span>FIELD ADDRESS</span>
            </span>
            <span className="tabular-nums text-[#A4B0A0]">
              PIN {location.orderLabel}
            </span>
          </div>

          <a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="location-full-address"
            className="mt-2 block text-[13.5px] leading-relaxed text-[#F1EEE4] underline decoration-[#F1EEE4]/25 underline-offset-4 transition-colors hover:text-[#F5D52A] hover:decoration-[#F5D52A] whitespace-normal break-normal [overflow-wrap:anywhere]"
          >
            {location.address}
          </a>

          <div className="mt-3 flex flex-col gap-1.5 font-mono text-[11px]">
            <p className="text-[#D6D4CC] tabular-nums">
              <span className="text-[#7E8680] uppercase tracking-[0.14em]">
                COORDINATES
              </span>{' '}
              <span className="text-[#F5D52A]">
                {formatCoordinates(location.latitude, location.longitude)}
              </span>
            </p>
            <p className="flex items-start gap-1.5 text-[11px] font-sans leading-relaxed text-[#9DA5A0] whitespace-normal break-normal [overflow-wrap:anywhere]">
              <Compass
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8E9690]"
                aria-hidden="true"
              />
              <span>{location.accuracyNote}</span>
            </p>
          </div>
        </div>

        {/* Thin Separator + Staggered Field Note */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-4 pt-4 border-t border-[#F1EEE4]/10"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E9690]">
            FIELD NOTE
          </p>
          <p className="mt-1.5 text-[13.5px] leading-[1.68] text-[#D8D6CE] whitespace-normal break-normal [overflow-wrap:anywhere]">
            {location.description}
          </p>
        </motion.div>

        {/* Open Action Bar: Minimal Primary Capsule + Unboxed Editorial Utility Links */}
        <div className="mt-5 pt-4 border-t border-[#F1EEE4]/10 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="open-google-maps-btn"
              className="group inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#F5D52A] px-5 py-2 text-xs font-bold text-[#050608] transition-colors hover:bg-[#FCE254] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
            >
              <ExternalLink
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              <span>Open in Google Maps</span>
            </a>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="get-directions-btn"
              className="group inline-flex min-h-[40px] items-center gap-1.5 px-1 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E3E0D6] underline decoration-[#F1EEE4]/25 underline-offset-4 transition-colors hover:text-[#F5D52A] hover:decoration-[#F5D52A] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
            >
              <Route className="h-3.5 w-3.5 shrink-0 text-[#F5D52A]" aria-hidden="true" />
              <span>Get Directions</span>
              <ArrowRight
                className="h-3 w-3 shrink-0 text-[#F5D52A]/85 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <button
              type="button"
              onClick={() => handleCopy(location.address)}
              data-testid="copy-address-btn"
              className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#A4B0A0] transition-colors hover:text-[#F1EEE4] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
            >
              {copied ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-[#F5D52A]"
                    aria-hidden="true"
                  />
                  <span className="text-[#F5D52A]">Address Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Copy Address</span>
                </>
              )}
            </button>

            {validCoords && (
              <>
                <span aria-hidden="true" className="text-[#F1EEE4]/20">
                  ·
                </span>
                <button
                  type="button"
                  data-testid="view-on-map-btn"
                  onClick={() => onFocusMap(location)}
                  className="group inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#A4B0A0] transition-colors hover:text-[#F5D52A] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
                >
                  <Navigation
                    className="h-3.5 w-3.5 shrink-0 text-[#F5D52A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span>View on Map</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Thin Separator + Organization Profile (PT Digital Hasanah Indonesia) */}
        {location.companyMeta && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            data-testid="company-meta-panel"
            className="mt-4 pt-4 border-t border-dashed border-[#F1EEE4]/12"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8FB0FF]">
              ORGANIZATION PROFILE · ALAMANDA TOWER
            </p>

            <p className="mt-2 text-xs leading-relaxed text-[#C8CECB] whitespace-normal break-normal [overflow-wrap:anywhere]">
              {location.companyMeta.description}
            </p>

            <div className="mt-3 space-y-1.5 text-xs">
              {location.companyMeta.emails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="flex items-center gap-2 font-mono text-[11px] text-[#C8CECB] transition-colors hover:text-[#F5D52A] break-all"
                >
                  <Mail
                    className="h-3.5 w-3.5 shrink-0 text-[#8FB0FF]"
                    aria-hidden="true"
                  />
                  <span>{email}</span>
                </a>
              ))}
              <a
                href={`tel:${location.companyMeta.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 font-mono text-[11px] text-[#C8CECB] transition-colors hover:text-[#F5D52A]"
              >
                <Phone
                  className="h-3.5 w-3.5 shrink-0 text-[#8FB0FF]"
                  aria-hidden="true"
                />
                <span>{location.companyMeta.phone}</span>
              </a>
            </div>
          </motion.div>
        )}
      </motion.article>
    </AnimatePresence>
  );
}
