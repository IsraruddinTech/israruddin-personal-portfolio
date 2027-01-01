import {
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
import { motion } from 'motion/react';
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
    <motion.article
      key={location.id}
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      data-testid="location-detail-card"
      aria-label={`Location dossier for ${location.name}`}
      className="relative flex flex-col text-[#F1EEE4]"
    >
      {/* Layered Investigation Folder Back Sheet */}
      {!inBottomSheet && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[38px] -right-1.5 left-2 -bottom-1.5 border border-[#F1EEE4]/10 bg-[#131518]"
        />
      )}

      {/* Top Folder Tab */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 border-t border-x border-[#F5D52A]/45 bg-[#171A1E] px-3.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#F5D52A]">
          <span className="tabular-nums">{classification.fullLabel}</span>
        </div>

        <span className="pb-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-[#8E9690] tabular-nums">
          {location.recordCode}
        </span>
      </div>

      {/* Main Dossier Sheet */}
      <div
        className={`relative z-10 flex flex-col ${
          inBottomSheet
            ? 'border-t border-[#F5D52A]/35 pt-4'
            : 'border border-[#F1EEE4]/14 bg-[#171A1E] p-5 sm:p-6 shadow-[0_28px_60px_-30px_rgba(0,0,0,0.92)]'
        }`}
      >
        {/* Subtle Corner Evidence Tick */}
        {!inBottomSheet && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#F5D52A]/70"
          />
        )}

        {/* Quiet Classification & Accuracy Metadata Line */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pb-3.5 border-b border-[#F1EEE4]/10 font-mono text-[10px] uppercase tracking-[0.15em]">
          <div className="flex flex-wrap items-center gap-2 text-[#A4B0A0]">
            <span className="font-semibold text-[#E3E0D6]">
              {location.displayLabel}
            </span>
            {location.isCurrent && (
              <>
                <span aria-hidden="true" className="text-[#F1EEE4]/30">
                  ·
                </span>
                <span className="font-bold text-[#F5D52A]">CURRENT</span>
              </>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              location.accuracy === 'verified'
                ? 'text-[#C8CECB]'
                : 'text-[#FF9E64]'
            }`}
          >
            {location.accuracy === 'approximate' && (
              <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{location.accuracyBadge}</span>
          </span>
        </div>

        {/* Location Identity: Official Logo + Editorial Title */}
        <div
          className={`mt-4 flex gap-4 ${
            location.logo?.orientation === 'horizontal'
              ? 'flex-col items-start'
              : 'items-start'
          }`}
        >
          {location.logo && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              data-testid="location-detail-logo"
              className={`relative flex shrink-0 items-center justify-center p-1.5 ${
                location.logo.orientation === 'horizontal'
                  ? 'h-[64px] w-[132px]'
                  : 'h-16 w-16'
              } ${
                location.logo.surface === 'light'
                  ? 'border border-[#F1EEE4]/20 bg-white'
                  : 'border border-[#F1EEE4]/16 bg-[#20242A]'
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
            <h3 className="font-display text-xl sm:text-[1.45rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#F1EEE4] whitespace-normal break-normal">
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

        {/* Hairline Divider + Address & Coordinates */}
        <div className="mt-5 pt-4 border-t border-[#F1EEE4]/10">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E9690]">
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
              <span className="text-[#7E8680] uppercase tracking-[0.12em]">
                COORDINATES
              </span>{' '}
              <span className="text-[#F5D52A]">{formatCoordinates(location.latitude, location.longitude)}</span>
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

        {/* Hairline Divider + Field Note */}
        <div className="mt-4 pt-4 border-t border-[#F1EEE4]/10">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E9690]">
            FIELD NOTE
          </p>
          <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#D8D6CE] whitespace-normal break-normal [overflow-wrap:anywhere]">
            {location.description}
          </p>
        </div>

        {/* Action Strip: Google Maps, Directions, Copy Address, View on Map */}
        <div className="mt-5 pt-4 border-t border-[#F1EEE4]/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="open-google-maps-btn"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 bg-[#F5D52A] px-3.5 py-2 text-xs font-bold text-[#111315] transition-colors hover:bg-[#FCE254] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Open in Google Maps</span>
          </a>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="get-directions-btn"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 border border-[#F1EEE4]/20 bg-[#1D2025] px-3.5 py-2 text-xs font-semibold text-[#F1EEE4] transition-colors hover:border-[#F5D52A] hover:text-[#F5D52A] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
          >
            <Route className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Get Directions</span>
          </a>

          <button
            type="button"
            onClick={() => handleCopy(location.address)}
            data-testid="copy-address-btn"
            className="inline-flex min-h-[40px] items-center justify-center gap-2 border border-[#F1EEE4]/14 bg-[#121417] px-3.5 py-2 text-xs font-semibold text-[#E3E0D6] transition-colors hover:border-[#F1EEE4]/40 hover:text-[#F1EEE4] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] cursor-pointer"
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
            <button
              type="button"
              data-testid="view-on-map-btn"
              onClick={() => onFocusMap(location)}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 border border-[#F1EEE4]/14 bg-[#121417] px-3.5 py-2 text-xs font-semibold text-[#E3E0D6] transition-colors hover:border-[#F5D52A] hover:text-[#F5D52A] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>View on Map</span>
            </button>
          )}
        </div>

        {/* Hairline Divider + Organization Profile (PT Digital Hasanah Indonesia) */}
        {location.companyMeta && (
          <div
            data-testid="company-meta-panel"
            className="mt-5 pt-4 border-t border-[#F1EEE4]/12"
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
          </div>
        )}
      </div>
    </motion.article>
  );
}
