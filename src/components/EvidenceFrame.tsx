import { Expand } from 'lucide-react';
import type { ReactNode } from 'react';
import { ScannerReveal } from './motion/ScannerReveal';

export type EvidenceFrameVariant =
  | 'angular-dossier'
  | 'broadcast-signal'
  | 'portrait-archive';

interface EvidenceFrameProps {
  variant: EvidenceFrameVariant;
  evidenceCode: string;
  badgeTag?: string;
  children: ReactNode;
}

/**
 * Reusable forensic-editorial frame architecture for EV-07, EV-08, and EV-09.
 * Uses pixel-true nested clip-path chamfer borders so frame silhouettes stay razor-sharp
 * across every viewport while keeping every photograph 100% uncropped at its natural ratio.
 */
export function EvidenceFrame({
  variant,
  evidenceCode,
  badgeTag,
  children,
}: EvidenceFrameProps) {
  if (variant === 'angular-dossier') {
    return (
      <div
        data-frame-variant="angular-dossier"
        className="relative drop-shadow-[0_22px_34px_rgba(0,0,0,0.28)]"
      >
        <div className="clip-dossier-ev07 bg-[#F5D52A]/32 p-[1px] transition-colors duration-300 group-hover:bg-[#F5D52A]/65">
          <ScannerReveal
            scanColor="#F5D52A"
            className="clip-dossier-ev07 relative bg-[#16181C] text-[#F1EEE4]"
          >
            {/* Subtle corner-line accents — top-left animated rail + bottom-right marker */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-20 h-[2px] w-12 bg-[#F5D52A]/85 transition-transform duration-300 ease-out origin-left group-hover:scale-x-125"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-20 h-7 w-[2px] bg-[#F5D52A]/75 transition-transform duration-300 ease-out origin-top group-hover:scale-y-125"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-2 z-20 h-2.5 w-2.5 border-r border-b border-[#F5D52A]/60 transition-colors duration-300 group-hover:border-[#F5D52A]"
            />

            {/* Top dossier header bezel (above photo so faces & banner are never covered) */}
            <div className="relative z-10 flex items-center justify-between gap-2 px-3 pt-2.5 pb-2 pr-9">
              <div className="flex items-center gap-2">
                <span className="rounded-[3px] border border-[#F5D52A]/45 bg-[#111315] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#F5D52A]">
                  {evidenceCode}
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#A4B0A0]">
                  DOSSIER · ARCHIVE
                </span>
              </div>

              <div
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded border border-[#F5D52A]/35 bg-[#111315]/90 text-[#F5D52A] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              >
                <Expand className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Subtle inner matte frame holding 100% uncropped natural landscape photo */}
            <div className="px-3">
              <div className="relative overflow-hidden border border-[#F1EEE4]/14 bg-[#111315]">
                {children}
              </div>
            </div>

            {/* Bottom archival folio strip */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between pl-5 pr-6 pt-2 pb-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#A4B0A0]/75"
            >
              <span>FILE ISR-001</span>
              <span>CAMPUS ARCHIVE</span>
            </div>
          </ScannerReveal>
        </div>
      </div>
    );
  }

  if (variant === 'broadcast-signal') {
    return (
      <div
        data-frame-variant="broadcast-signal"
        className="relative drop-shadow-[0_22px_34px_rgba(0,0,0,0.3)]"
      >
        <div className="clip-broadcast-ev08 bg-[#F1EEE4]/20 p-[1px] transition-colors duration-300 group-hover:bg-[#F5D52A]/55">
          <ScannerReveal
            scanColor="#F5D52A"
            className="clip-broadcast-ev08 relative bg-[#16181C] text-[#F1EEE4]"
          >
            {/* Angular broadcast corner brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 right-1.5 z-20 h-3 w-3 border-t-[1.5px] border-r-[1.5px] border-[#F5D52A]/75 transition-colors duration-200 group-hover:border-[#F5D52A]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1.5 left-1.5 z-20 h-3 w-3 border-b-[1.5px] border-l-[1.5px] border-[#F5D52A]/75 transition-colors duration-200 group-hover:border-[#F5D52A]"
            />

            {/* Top broadcast monitor bezel (above photo so caster, mics & event are unobstructed) */}
            <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 pt-2.5 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="rounded-[3px] border border-[#F5D52A]/45 bg-[#111315] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#F5D52A]">
                  {evidenceCode}
                </span>
                {badgeTag && (
                  <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#F5D52A]/50 bg-[#111315] px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#F1EEE4]">
                    <span className="animate-signal-pulse h-1.5 w-1.5 rounded-full bg-[#F5D52A]" />
                    {badgeTag}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 pr-2">
                {/* Restrained 3-bar broadcast signal indicator */}
                <div
                  aria-hidden="true"
                  className="flex items-end gap-[2px] opacity-85"
                >
                  <span className="h-1.5 w-[2px] bg-[#F5D52A]/55" />
                  <span className="h-2.5 w-[2px] bg-[#F5D52A]/80" />
                  <span className="h-3.5 w-[2px] bg-[#F5D52A]" />
                </div>

                <div
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded border border-[#F5D52A]/35 bg-[#111315]/90 text-[#F5D52A] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  <Expand className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>

            {/* Thin animated broadcast signal-line track */}
            <div
              aria-hidden="true"
              className="relative mx-3 mb-2 h-[1px] overflow-hidden bg-[#F1EEE4]/14"
            >
              <div className="animate-signal-line h-full w-1/3 bg-gradient-to-r from-transparent via-[#F5D52A] to-transparent" />
            </div>

            {/* Dark graphite broadcast viewport holding 100% uncropped natural 3:2 photo */}
            <div className="px-3">
              <div className="relative overflow-hidden border border-[#F5D52A]/24 bg-[#111315]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 left-1.5 z-10 h-2.5 w-2.5 border-t border-l border-[#F5D52A]/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1.5 bottom-1.5 z-10 h-2.5 w-2.5 border-r border-b border-[#F5D52A]/70"
                />
                {children}
              </div>
            </div>

            {/* Bottom segmented broadcast footer */}
            <div
              aria-hidden="true"
              className="flex items-center justify-between pl-6 pr-6 pt-2 pb-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#A4B0A0]/75"
            >
              <span>CH-08 · SIGNAL</span>
              <span className="text-[#F5D52A]/80">BROADCAST FEED</span>
            </div>
          </ScannerReveal>
        </div>
      </div>
    );
  }

  /* Variant 3: portrait-archive (EV-09) */
  return (
    <div
      data-frame-variant="portrait-archive"
      className="relative drop-shadow-[0_22px_34px_rgba(0,0,0,0.3)]"
    >
      <div className="clip-portrait-archive-ev09 bg-[#F5D52A]/34 p-[1px] transition-colors duration-300 group-hover:bg-[#F5D52A]/70">
        <ScannerReveal
          scanColor="#F5D52A"
          className="clip-portrait-archive-ev09 relative bg-[#16181C] text-[#F1EEE4]"
        >
          {/* Subtle left vertical archival side rail (strictly outside the photo mount) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 bottom-3 left-0 z-10 flex w-7 flex-col items-center justify-between border-r border-[#F1EEE4]/12 py-2"
          >
            <span className="h-1.5 w-1.5 rotate-45 border border-[#F5D52A]/75" />
            <span className="[writing-mode:vertical-rl] rotate-180 font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#A4B0A0]/80">
              ISR-001 · PLATE 09
            </span>
            <span className="h-6 w-[1px] bg-[#F5D52A]/50" />
          </div>

          {/* Top portrait archive bezel */}
          <div className="relative z-10 flex items-center justify-between gap-2 pl-7 pr-3 pt-2.5 pb-2">
            <div className="flex items-center gap-2">
              <span className="rounded-[3px] border border-[#F5D52A]/45 bg-[#111315] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#F5D52A]">
                {evidenceCode}
              </span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#A4B0A0]">
                PORTRAIT · ARCHIVE
              </span>
            </div>

            <div
              aria-hidden="true"
              className="flex h-6 w-6 items-center justify-center rounded border border-[#F5D52A]/35 bg-[#111315]/90 text-[#F5D52A] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            >
              <Expand className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Slightly offset inner portrait plate (pl-8 pr-2.5) holding 100% uncropped portrait photo */}
          <div className="pl-8 pr-2.5 pb-2">
            <div className="relative overflow-hidden border border-[#F1EEE4]/14 bg-[#111315] transition-colors duration-300 group-hover:border-[#F5D52A]/50">
              {children}
            </div>
          </div>

          {/* Fine bottom archival marking */}
          <div
            aria-hidden="true"
            className="flex items-center justify-between pl-8 pr-6 pb-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#A4B0A0]/75"
          >
            <span>ARCHIVE · 09</span>
            <span className="text-[#F5D52A]/80">PORTRAIT PLATE</span>
          </div>
        </ScannerReveal>
      </div>
    </div>
  );
}
