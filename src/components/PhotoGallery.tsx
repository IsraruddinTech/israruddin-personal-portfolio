import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { portfolioData, type GalleryPhotoSlot } from '../data/portfolio';
import { AssetSlotImage } from './AssetSlotImage';
import { EvidenceFrame, type EvidenceFrameVariant } from './EvidenceFrame';
import { DigitalStamp } from './motion/DigitalStamp';
import { EvidenceReveal } from './motion/EvidenceReveal';
import { ScannerReveal } from './motion/ScannerReveal';
import { StaggeredHeading } from './motion/StaggeredHeading';

function getRowFrameVariant(evidenceCode: string): EvidenceFrameVariant {
  switch (evidenceCode) {
    case 'EV-07':
      return 'angular-dossier';
    case 'EV-08':
      return 'broadcast-signal';
    default:
      return 'portrait-archive';
  }
}

function getFrameClipClass(style: GalleryPhotoSlot['frameStyle']) {
  switch (style) {
    case 'editorial':
      return 'clip-editorial-portrait';
    case 'arch':
      return 'clip-gallery-arch';
    case 'cut':
      return 'clip-gallery-cut';
    default:
      return 'rounded-2xl';
  }
}

export function PhotoGallery() {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const photos = portfolioData.gallery;
  const primaryPhotos = photos.slice(0, 6);
  const rowPhotos = photos.slice(6);
  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIdx(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % photos.length));
      } else if (event.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + photos.length) % photos.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, photos.length]);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-[#E8E4D8]/80 py-24 sm:py-28 lg:py-36 text-[#111315] dark:bg-[#17191D] dark:text-[#F1EEE4] border-t border-[#111315]/10 dark:border-[#F1EEE4]/10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#C94040] dark:text-[#F5D52A]">
                05 // PERSONAL PHOTO ARCHIVE
              </span>
              <DigitalStamp
                label={`${String(photos.length).padStart(2, '0')} EXHIBITS`}
                tone="ink"
                tilted={false}
                size="sm"
              />
            </div>

            <StaggeredHeading
              as="h2"
              id="gallery-heading"
              lines={['VISUAL EVIDENCE —', 'BEHIND THE SCREEN']}
              className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.01] tracking-[-0.03em] text-[#111315] dark:text-[#F1EEE4]"
            />
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#464A4F] dark:text-[#A4B0A0]">
            Personal editorial archive slots ready for Israruddin&apos;s real photography — click any exhibit to inspect in fullscreen lightbox.
          </p>
        </div>

        {/* Asymmetric Editorial Masonry Layout (EV-01 to EV-06 — preserved) */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {primaryPhotos.map((photo, index) => {
            const colSpanClass =
              index === 0 || index === 4
                ? 'lg:col-span-5'
                : index === 1 || index === 3
                  ? 'lg:col-span-4'
                  : 'lg:col-span-3';

            const offsetClass =
              index === 1 ? 'lg:mt-12' : index === 2 ? 'lg:mt-4' : index === 4 ? 'lg:-mt-6' : '';

            return (
              <EvidenceReveal
                key={photo.id}
                delay={(index % 3) * 0.08}
                className={`${colSpanClass} ${offsetClass}`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(index)}
                  aria-label={`Open ${photo.evidenceCode} ${photo.title} in fullscreen lightbox`}
                  data-testid={`gallery-item-${photo.id}`}
                  className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D52A]"
                >
                  <ScannerReveal
                    scanColor="#F5D52A"
                    className={`border border-[#111315]/14 shadow-[0_20px_44px_-26px_rgba(0,0,0,0.45)] dark:border-[#F1EEE4]/14 ${
                      photo.fit === 'contain'
                        ? 'bg-[#171A1E]'
                        : 'bg-[#DFDBD0] dark:bg-[#22252A]'
                    } ${getFrameClipClass(photo.frameStyle)}`}
                  >
                    <div
                      className={`relative overflow-hidden ${
                        photo.fit === 'contain' ? '' : photo.aspectClass
                      }`}
                    >
                      <AssetSlotImage
                        src={photo.src}
                        alt={`${photo.title} — Israruddin`}
                        expectedPath={photo.expectedPath}
                        slotTitle={`${photo.evidenceCode} · ${photo.category.toUpperCase()}`}
                        slotSubtitle={photo.title}
                        compact
                        naturalAspect={photo.fit === 'contain'}
                        imgClassName={
                          photo.fit === 'contain'
                            ? 'block w-full h-auto object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100'
                            : 'h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100'
                        }
                      />

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 left-3 rounded bg-[#111315]/88 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#F5D52A]"
                      >
                        {photo.evidenceCode}
                      </span>

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-[#111315]/85 text-[#F5D52A] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      >
                        <Expand className="h-4 w-4" />
                      </div>
                    </div>
                  </ScannerReveal>

                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <p className="font-display text-base font-bold text-[#111315] dark:text-[#F1EEE4]">
                      {photo.title}
                    </p>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#5B6066] dark:text-[#A4B0A0]">
                      {photo.evidenceCode} · {photo.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#4C5055] dark:text-[#A4B0A0]">
                    {photo.caption}
                  </p>
                </button>
              </EvidenceReveal>
            );
          })}
        </div>

        {/* Dedicated Three-Column Evidence Row (EV-07 | EV-08 | EV-09) */}
        <div
          data-testid="gallery-three-col-row"
          className="mt-8 lg:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
        >
          {rowPhotos.map((photo, rowIndex) => {
            const globalIndex = primaryPhotos.length + rowIndex;
            const variant = getRowFrameVariant(photo.evidenceCode);
            return (
              <EvidenceReveal key={photo.id} delay={rowIndex * 0.08}>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(globalIndex)}
                  aria-label={`Open ${photo.evidenceCode} ${photo.title} in fullscreen lightbox`}
                  data-testid={`gallery-item-${photo.id}`}
                  className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D52A]"
                >
                  <EvidenceFrame
                    variant={variant}
                    evidenceCode={photo.evidenceCode}
                    badgeTag={photo.badgeTag}
                  >
                    <AssetSlotImage
                      src={photo.src}
                      alt={`${photo.title} — Israruddin`}
                      expectedPath={photo.expectedPath}
                      slotTitle={`${photo.evidenceCode} · ${photo.category.toUpperCase()}`}
                      slotSubtitle={photo.title}
                      compact
                      darkSurface
                      naturalAspect
                      imgClassName="block w-full h-auto object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                    />
                  </EvidenceFrame>

                  <div className="mt-3.5 flex items-baseline justify-between gap-2">
                    <p className="font-display text-base font-bold text-[#111315] dark:text-[#F1EEE4]">
                      {photo.title}
                    </p>
                    <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#5B6066] dark:text-[#A4B0A0]">
                      {photo.evidenceCode} · {photo.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm leading-relaxed text-[#4C5055] dark:text-[#A4B0A0]">
                    {photo.caption}
                  </p>
                </button>
              </EvidenceReveal>
            );
          })}
        </div>
      </div>

      {/* Interactive Fullscreen Photo Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo lightbox: ${activePhoto.title}`}
          data-testid="gallery-lightbox"
          className="animate-evidence-fade fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/92 p-4 sm:p-8 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <div className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#F5D52A]/30 bg-[#171A1E] text-[#F1EEE4]">
            <div className="flex items-center justify-between gap-4 border-b border-[#F1EEE4]/12 px-6 py-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#F5D52A]">
                  {activePhoto.evidenceCode} · 0{lightboxIdx + 1} / 0{photos.length} ·{' '}
                  {activePhoto.category}
                </p>
                <h3 className="font-display text-xl font-bold">{activePhoto.title}</h3>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close photo lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F1EEE4]/18 text-[#F1EEE4] hover:bg-[#F5D52A] hover:text-[#111315] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="h-[340px] sm:h-[480px] w-full bg-[#111315]">
              <AssetSlotImage
                src={activePhoto.src}
                alt={`${activePhoto.title} — Israruddin`}
                expectedPath={activePhoto.expectedPath}
                slotTitle={`${activePhoto.evidenceCode} · ${activePhoto.category.toUpperCase()}`}
                slotSubtitle={activePhoto.title}
                darkSurface
                imgClassName="h-full w-full object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F1EEE4]/12 px-6 py-4">
              <p className="text-sm text-[#C4C9C5]">{activePhoto.caption}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                  }
                  aria-label="Previous photo"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F1EEE4]/20 hover:bg-[#F5D52A] hover:text-[#111315] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  aria-label="Next photo"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F1EEE4]/20 hover:bg-[#F5D52A] hover:text-[#111315] cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
