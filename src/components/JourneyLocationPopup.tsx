import {
  Building2,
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
import { DigitalStamp } from './motion/DigitalStamp';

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
    <motion.div
      key={location.id}
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      data-testid="location-detail-card"
      className={`flex flex-col text-[#F1EEE4] ${
        inBottomSheet
          ? 'p-1'
          : 'rounded-2xl border border-[#F1EEE4]/14 bg-[#191C20] p-5 sm:p-6 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.8)]'
      }`}
    >
      {/* Top Field Report Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F1EEE4]/10 font-mono text-[11px]">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: location.accentColor }}
            aria-hidden="true"
          />
          <span className="font-bold tracking-wider" style={{ color: location.accentColor }}>
            {location.recordCode} · {location.displayLabel}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            location.accuracy === 'verified'
              ? 'bg-[#F5D52A]/14 text-[#F5D52A] border border-[#F5D52A]/30'
              : 'bg-[#FF9E64]/16 text-[#FF9E64] border border-[#FF9E64]/30'
          }`}
        >
          {location.accuracy === 'approximate' && (
            <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
          )}
          <span>{location.accuracyBadge}</span>
        </span>
      </div>

      {/* Location Identity Header: Optional Institution / Brand Logo + Title & Metadata */}
      <div
        className={`mt-4 flex gap-3.5 sm:gap-4 ${
          location.logo?.orientation === 'horizontal'
            ? 'flex-col items-start'
            : 'items-start'
        }`}
      >
        {location.logo && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            data-testid="location-detail-logo"
            className={`group/logo relative flex shrink-0 items-center justify-center transition-all duration-300 ${
              location.logo.orientation === 'horizontal'
                ? 'h-[78px] w-[144px] sm:h-[86px] sm:w-[156px] rounded-[11px] p-1.5 sm:p-2'
                : 'h-16 w-16 sm:h-[78px] sm:w-[78px] rounded-[14px] p-1.5'
            } ${
              location.logo.surface === 'light'
                ? 'border border-[#F5D52A]/55 bg-white shadow-[0_12px_26px_-14px_rgba(0,0,0,0.75)] hover:border-[#F5D52A] hover:shadow-[0_14px_30px_-10px_rgba(245,213,42,0.3)]'
                : 'border border-[#F5D52A]/42 bg-[#22262C] bg-[radial-gradient(circle_at_50%_45%,rgba(241,238,228,0.1),transparent_74%)] shadow-[0_12px_28px_-14px_rgba(0,0,0,0.85)] hover:border-[#F5D52A] hover:shadow-[0_14px_30px_-10px_rgba(245,213,42,0.3)]'
            }`}
          >
            <img
              src={location.logo.src}
              alt={location.logo.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain object-center transition-transform duration-300 ease-out group-hover/logo:scale-[1.03] motion-reduce:group-hover/logo:scale-100"
            />
          </motion.div>
        )}

        <div className="min-w-0 flex-1 w-full">
          {location.logo?.badgeLabel && (
            <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em]">
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#F5D52A]/35 bg-[#F5D52A]/12 px-1.5 py-0.5 font-bold text-[#F5D52A]">
                {location.logo.badgeLabel}
              </span>
              <span className="text-[#88908A]">{location.recordCode}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-display text-xl sm:text-2xl font-extrabold leading-tight tracking-tight text-[#F1EEE4] whitespace-normal break-normal">
              {location.name}
            </h3>
            {location.isCurrent && (
              <DigitalStamp label="CURRENT" tone="yellow" tilted={false} size="sm" />
            )}
          </div>

          {location.additionalName && (
            <p className="mt-1 font-mono text-xs text-[#A4B0A0]">
              Alias: <span className="text-[#F1EEE4]">{location.additionalName}</span>
            </p>
          )}

          {(location.educationLevel || location.major) &&
            (location.studyMajorBadge ? (
              <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#A4B0A0]">
                <span>{location.educationLevel}</span>
                {location.major && (
                  <>
                    <span className="mx-1.5 opacity-60">·</span>
                    <span className="font-semibold text-[#F5D52A]">{location.major}</span>
                  </>
                )}
              </p>
            ) : (
              <p className="mt-1.5 font-mono text-xs text-[#A4B0A0]">
                {location.educationLevel}
                {location.major ? ` · Program Studi ${location.major}` : ''}
              </p>
            ))}

          {location.studyMajorBadge && (
            <div className="mt-2 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md border border-[#F5D52A]/35 bg-[#F5D52A]/10 px-2 py-0.5 font-mono text-[10px] tracking-wider">
              <span className="font-bold uppercase text-[#A4B0A0]">STUDY MAJOR</span>
              <span aria-hidden="true" className="text-[#F5D52A]/45">
                //
              </span>
              <span className="font-bold uppercase text-[#F5D52A]">
                {location.studyMajorBadge}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Complete Full Address — Clickable & Never Clipped */}
      <div className="mt-4 rounded-xl border border-[#F1EEE4]/12 bg-[#111315] p-4">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A4B0A0]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: location.accentColor }}
              aria-hidden="true"
            />
            <span>FIELD ADDRESS</span>
          </span>
          <span className="text-[#F5D52A]/80">PIN {location.orderLabel}</span>
        </div>

        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="location-full-address"
          className="mt-2 block text-sm leading-relaxed text-[#F1EEE4] underline decoration-[#F1EEE4]/25 underline-offset-4 transition-colors hover:text-[#F5D52A] hover:decoration-[#F5D52A] whitespace-normal break-normal [overflow-wrap:anywhere]"
        >
          {location.address}
        </a>

        {/* Coordinates & Accuracy Note */}
        <div className="mt-3 pt-2.5 border-t border-[#F1EEE4]/10 flex flex-col gap-1">
          <p className="font-mono text-[11px] text-[#C8CECB] tabular-nums">
            <span className="text-[#88908A]">COORDINATES:</span>{' '}
            {formatCoordinates(location.latitude, location.longitude)}
          </p>
          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#9DA5A0] whitespace-normal break-normal [overflow-wrap:anywhere]">
            <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5D52A]/70" aria-hidden="true" />
            <span>{location.accuracyNote}</span>
          </p>
        </div>
      </div>

      {/* Field Note Description */}
      <div className="mt-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A4B0A0]">
          FIELD NOTE
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#E3E0D6] whitespace-normal break-normal [overflow-wrap:anywhere]">
          {location.description}
        </p>
      </div>

      {/* Primary Action Buttons */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="open-google-maps-btn"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5D52A] px-3.5 py-2.5 text-xs font-bold text-[#111315] transition-colors hover:bg-[#FCE254] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Open in Google Maps</span>
        </a>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="get-directions-btn"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F1EEE4]/20 bg-[#24272B] px-3.5 py-2.5 text-xs font-semibold text-[#F1EEE4] transition-colors hover:border-[#F5D52A] hover:text-[#F5D52A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
        >
          <Route className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Get Directions</span>
        </a>

        <button
          type="button"
          onClick={() => handleCopy(location.address)}
          data-testid="copy-address-btn"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F1EEE4]/16 bg-[#111315] px-3.5 py-2.5 text-xs font-semibold text-[#F1EEE4] transition-colors hover:border-[#F1EEE4]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-[#F5D52A]" aria-hidden="true" />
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
            onClick={() => onFocusMap(location)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F1EEE4]/16 bg-[#111315] px-3.5 py-2.5 text-xs font-semibold text-[#F1EEE4] transition-colors hover:border-[#F5D52A] hover:text-[#F5D52A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] cursor-pointer"
          >
            <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>View on Map</span>
          </button>
        )}
      </div>

      {/* Company Profile & Contact Metadata (PT Digital Hasanah Indonesia — Alamanda Tower) */}
      {location.companyMeta && (
        <div
          data-testid="company-meta-panel"
          className="mt-5 rounded-xl border border-[#4F7CFF]/35 bg-[#131722] p-4"
        >
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#8FB0FF]">
            <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>ORGANIZATION PROFILE · ALAMANDA TOWER</span>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[#D8DCE6] whitespace-normal break-normal [overflow-wrap:anywhere]">
            {location.companyMeta.description}
          </p>

          <div className="mt-3 pt-3 border-t border-[#F1EEE4]/10 space-y-1.5 text-xs">
            {location.companyMeta.emails.map((email) => (
              <a
                key={email}
                href={`mailto:${email}`}
                className="flex items-center gap-2 font-mono text-[11px] text-[#C8CECB] hover:text-[#F5D52A] break-all"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#8FB0FF]" aria-hidden="true" />
                <span>{email}</span>
              </a>
            ))}
            <a
              href={`tel:${location.companyMeta.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2 font-mono text-[11px] text-[#C8CECB] hover:text-[#F5D52A]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#8FB0FF]" aria-hidden="true" />
              <span>{location.companyMeta.phone}</span>
            </a>
          </div>
        </div>
      )}
    </motion.div>
  );
}
