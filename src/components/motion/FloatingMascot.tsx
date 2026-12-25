import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ProjectMascotConfig } from '../../data/portfolio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface FloatingMascotProps {
  mascot: ProjectMascotConfig;
  glowColor: string;
  darkTheme: boolean;
}

/**
 * FloatingMascot / MascotAssetCard — Shared floating mascot attachment anchored to
 * each project's browser mockup frame (matching MomoBites' bottom-left overlap pattern).
 * Renders the original PNG thumbnail cleanly with optional click-to-preview lightbox,
 * and falls back gracefully without broken images if an asset is absent.
 */
export function FloatingMascot({ mascot, glowColor, darkTheme }: FloatingMascotProps) {
  const reducedMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const closePreviewRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoaded(false);
    const img = new Image();
    img.onload = () => {
      if (active) setLoaded(true);
    };
    img.onerror = () => {
      if (active) setLoaded(false);
    };
    img.src = mascot.src;
    return () => {
      active = false;
    };
  }, [mascot.src]);

  useEffect(() => {
    if (!previewOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closePreviewRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewOpen]);

  const positionClass =
    mascot.position === 'bottom-left'
      ? 'lg:left-4 lg:bottom-0'
      : mascot.position === 'top-right'
        ? 'lg:right-4 lg:top-0'
        : 'lg:right-4 lg:bottom-0';

  const isWarmBrand = mascot.cardTone === 'warm';
  const isCodePathBrand = mascot.cardTone === 'cream';
  const isBrandAsset = mascot.assetKind === 'brand';
  const isWhiteThumb = mascot.thumbnailBg === 'white';
  const useCreamSurface = isCodePathBrand || isWarmBrand || !darkTheme;
  const renderCompactCard = !loaded || Boolean(mascot.compactAssetCard);
  const keepStill = reducedMotion || (loaded && Boolean(mascot.compactAssetCard));
  const previewHeading =
    mascot.previewTitle ??
    (isBrandAsset
      ? `${mascot.name} — Official Brand Asset`
      : `${mascot.name} — Original Mascot`);
  const assetPrefix = isBrandAsset ? 'Brand Asset' : 'Mascot Asset';

  return (
    <>
      <motion.div
        animate={keepStill ? undefined : { y: [0, -7, 0] }}
        transition={
          keepStill
            ? undefined
            : { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
        }
        whileHover={keepStill ? undefined : { scale: 1.03, rotate: -1 }}
        data-testid={`mascot-asset-card-${mascot.name.toLowerCase().replace(/\s+/g, '-')}`}
        className={`relative mt-4 lg:mt-0 lg:absolute z-20 ${positionClass}`}
      >
        {!renderCompactCard ? (
          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-full blur-2xl"
              style={{ backgroundColor: glowColor }}
            />
            <img
              src={mascot.src}
              alt={`${mascot.name} — ${mascot.role}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setLoaded(false)}
              className="relative z-10 h-32 w-32 sm:h-40 sm:w-40 lg:h-44 lg:w-44 object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.4)]"
            />
          </div>
        ) : (
          <div
            className={`flex items-center gap-3 rounded-xl border backdrop-blur-md shadow-xl max-w-full ${
              loaded
                ? isBrandAsset
                  ? 'border-solid px-3.5 py-2.5 pr-4 sm:max-w-[355px] lg:max-w-[345px]'
                  : 'border-solid px-3.5 py-2.5 pr-4 sm:max-w-[295px] lg:max-w-[285px]'
                : 'border-dashed px-4 py-3 sm:max-w-[295px] lg:max-w-[275px]'
            } ${
              useCreamSurface
                ? isCodePathBrand
                  ? 'border-[#163126]/20 bg-[#FAF6EE]/98 text-[#163126] shadow-[0_18px_36px_-14px_rgba(0,0,0,0.45)]'
                  : isWarmBrand
                    ? 'border-[#231610]/18 bg-[#FFF8F1]/98 text-[#231610] shadow-[0_18px_36px_-14px_rgba(110,62,32,0.28)]'
                    : 'border-[#111315]/30 bg-[#F1EEE4]/96 text-[#111315]'
                : 'border-[#F5D52A]/40 bg-[#111315]/94 text-[#F1EEE4]'
            }`}
          >
            {loaded ? (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-label={`Preview ${previewHeading}`}
                data-testid={`mascot-thumbnail-${mascot.name.toLowerCase().replace(/\s+/g, '-')}`}
                className={`group relative shrink-0 overflow-hidden rounded-xl border shadow-sm transition-transform duration-200 ease-out hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${
                  isBrandAsset
                    ? isWhiteThumb
                      ? 'h-[52px] w-[104px] sm:h-[54px] sm:w-[105px] px-2 py-1.5 border-[#111315]/12 bg-white hover:border-[#0B3B75]/45 focus-visible:outline-[#0B3B75]'
                      : 'h-14 w-28 sm:h-[58px] sm:w-[116px] px-2.5 py-1.5 border-[#111315]/12 bg-[#FAF6EE] hover:border-[#C94040]/45 focus-visible:outline-[#C94040]'
                    : isWarmBrand
                      ? 'h-16 w-16 sm:h-[68px] sm:w-[68px] p-0.5 border-[#E68B50]/35 bg-[#FFF8F1] hover:border-[#D96B27]/55 focus-visible:outline-[#C94040]'
                      : 'h-16 w-16 sm:h-[68px] sm:w-[68px] p-0.5 border-[#163126]/12 bg-[#FAF6EE] hover:border-[#163126]/30 focus-visible:outline-[#163126]'
                }`}
              >
                <img
                  src={mascot.src}
                  alt={previewHeading}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setLoaded(false)}
                  className="h-full w-full object-contain object-center"
                />
              </button>
            ) : (
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold"
                style={{
                  backgroundColor: isCodePathBrand
                    ? 'rgba(245, 213, 42, 0.34)'
                    : glowColor,
                }}
              >
                PNG
              </div>
            )}

            <div className="min-w-0">
              <p className="font-display text-xs sm:text-[13px] font-extrabold tracking-tight truncate">
                {assetPrefix}: {mascot.name}
              </p>
              <p
                className={`text-[11px] opacity-75 truncate ${
                  loaded || mascot.hideFilename ? 'mt-0.5' : ''
                }`}
              >
                {mascot.role}
              </p>
              {!loaded && !mascot.hideFilename && (
                <code
                  title={mascot.expectedPath}
                  className="mt-0.5 block truncate font-mono text-[10px] opacity-85"
                >
                  {mascot.expectedPath}
                </code>
              )}
            </div>
          </div>
        )}
      </motion.div>

      {previewOpen &&
        loaded &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mascot-preview-title"
            data-testid="mascot-preview-lightbox"
            onClick={() => setPreviewOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D1411]/80 p-4 sm:p-6 backdrop-blur-sm"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className={`relative w-full overflow-hidden rounded-2xl border shadow-[0_32px_72px_-20px_rgba(0,0,0,0.65)] ${
                isBrandAsset ? 'max-w-lg' : 'max-w-md'
              } ${
                isWarmBrand
                  ? 'border-[#231610]/18 bg-[#FFF8F1] text-[#231610]'
                  : 'border-[#163126]/20 bg-[#FAF6EE] text-[#163126]'
              }`}
            >
              <div
                className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${
                  isWarmBrand ? 'border-[#231610]/12' : 'border-[#163126]/12'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-65">
                    {isBrandAsset ? 'BRAND ASSET PREVIEW' : 'MASCOT ASSET PREVIEW'}
                  </p>
                  <h4
                    id="mascot-preview-title"
                    className="mt-0.5 font-display text-base sm:text-lg font-extrabold tracking-tight truncate"
                  >
                    {previewHeading}
                  </h4>
                </div>
                <button
                  ref={closePreviewRef}
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label={`Close ${previewHeading} preview`}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${
                    isWarmBrand
                      ? 'border-[#231610]/18 text-[#231610] hover:bg-[#231610] hover:text-[#FFF8F1] focus-visible:outline-[#C94040]'
                      : 'border-[#163126]/18 text-[#163126] hover:bg-[#163126] hover:text-[#FAF6EE] focus-visible:outline-[#163126]'
                  }`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div
                className={`flex items-center justify-center ${
                  isBrandAsset
                    ? isWhiteThumb
                      ? 'bg-white p-8 sm:p-10'
                      : 'bg-[#F6F2E8] p-8 sm:p-10'
                    : isWarmBrand
                      ? 'bg-[#F7E7D8]/60 p-6 sm:p-8'
                      : 'bg-[#F3EDE0] p-6 sm:p-8'
                }`}
              >
                <img
                  src={mascot.src}
                  alt={previewHeading}
                  referrerPolicy="no-referrer"
                  className={
                    isBrandAsset
                      ? isWhiteThumb
                        ? 'max-h-[45vh] w-full max-w-[400px] object-contain object-center'
                        : 'max-h-[45vh] w-full max-w-[400px] object-contain object-center drop-shadow-[0_10px_22px_rgba(17,19,21,0.12)]'
                      : 'max-h-[55vh] w-full max-w-[320px] object-contain object-center drop-shadow-[0_14px_26px_rgba(35,22,16,0.16)]'
                  }
                />
              </div>

              <div
                className={`flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3.5 text-xs ${
                  isWarmBrand ? 'border-[#231610]/12' : 'border-[#163126]/12'
                }`}
              >
                <span className="font-medium opacity-80">{mascot.role}</span>
                {!mascot.hideFilename && (
                  <code className="font-mono text-[10px] opacity-70 break-all">
                    {mascot.expectedPath}
                  </code>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export const MascotAssetCard = FloatingMascot;


