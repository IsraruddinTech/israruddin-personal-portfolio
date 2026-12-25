import { ImagePlus } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AssetSlotImageProps {
  src: string;
  alt: string;
  expectedPath: string;
  slotTitle: string;
  slotSubtitle?: string;
  className?: string;
  imgClassName?: string;
  darkSurface?: boolean;
  compact?: boolean;
  naturalAspect?: boolean;
}

/**
 * Loads a real asset from public/assets/... when present.
 * While the user has not uploaded the file yet, renders a clean forensic archive
 * drop-zone displaying the exact expected filename (never a broken image or fabricated photo).
 */
export function AssetSlotImage({
  src,
  alt,
  expectedPath,
  slotTitle,
  slotSubtitle,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  darkSurface = false,
  compact = false,
  naturalAspect = false,
}: AssetSlotImageProps) {
  const [status, setStatus] = useState<'checking' | 'loaded' | 'missing'>('checking');

  useEffect(() => {
    let active = true;
    setStatus('checking');

    const img = new Image();
    img.onload = () => {
      if (active) setStatus('loaded');
    };
    img.onerror = () => {
      if (active) setStatus('missing');
    };
    img.src = src;

    return () => {
      active = false;
    };
  }, [src]);

  if (status === 'loaded') {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`${imgClassName} animate-evidence-fade`}
      />
    );
  }

  if (status === 'checking') {
    return (
      <div
        aria-hidden="true"
        className={`w-full ${
          naturalAspect ? 'aspect-[16/10]' : 'h-full'
        } ${
          darkSurface
            ? 'bg-[#0E1015]'
            : 'bg-[#E8E4D8] dark:bg-[#1E2126]'
        } ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex ${
        naturalAspect ? 'aspect-[16/10]' : 'h-full'
      } w-full flex-col justify-between overflow-hidden animate-evidence-fade ${
        compact ? 'p-4' : 'p-5 sm:p-7'
      } ${
        darkSurface
          ? 'bg-[#191C21] text-[#F1EEE4]'
          : 'bg-[#E8E4D8] text-[#111315] dark:bg-[#1E2126] dark:text-[#F1EEE4]'
      } ${className}`}
    >
      {/* Subtle architectural corner registration marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 border border-dashed border-current opacity-15 rounded-lg"
      />

      <div className="relative z-10 flex items-center pr-14 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider opacity-75">
        <span className="truncate">{slotTitle}</span>
      </div>

      <div className="relative z-10 my-auto py-4 flex flex-col items-center justify-center text-center">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-full border ${
            darkSurface
              ? 'border-[#F5D52A]/45 bg-[#F5D52A]/12 text-[#F5D52A]'
              : 'border-[#111315]/20 bg-[#F1EEE4] text-[#111315] dark:border-[#F5D52A]/40 dark:bg-[#111315]/70 dark:text-[#F5D52A]'
          }`}
        >
          <ImagePlus className="h-5 w-5" aria-hidden="true" />
        </div>
        {slotSubtitle && (
          <p className="mt-3 max-w-xs font-display text-sm sm:text-base font-bold leading-snug">
            {slotSubtitle}
          </p>
        )}
        <code
          className={`mt-2 max-w-full break-all rounded px-2.5 py-1 font-mono text-[10px] sm:text-[11px] ${
            darkSurface
              ? 'bg-black/45 text-[#F5D52A]'
              : 'bg-[#111315] text-[#F5D52A] dark:bg-black/55'
          }`}
        >
          {expectedPath}
        </code>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] opacity-65">
        <span>ARCHIVE · ISR-001</span>
        <span>AUTO-LOADS ON UPLOAD</span>
      </div>
    </div>
  );
}
