interface SvgProps {
  className?: string;
}

/**
 * Delicate forensic fingerprint ridge loop watermark for background accents.
 * Strictly decorative (aria-hidden), never placed over readable document text.
 */
export function FingerprintWatermark({ className = '' }: SvgProps) {
  return (
    <svg
      viewBox="0 0 240 280"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeDasharray="140 8 42 6"
      >
        <path d="M120 26C66 26 28 68 28 128c0 46 16 92 40 126" />
        <path d="M120 26c54 0 92 42 92 102 0 42-12 82-32 116" />
        <path d="M120 44c-44 0-76 34-76 84 0 44 15 84 37 116" />
        <path d="M120 44c44 0 76 34 76 84 0 38-11 76-29 108" />
        <path d="M120 62c-34 0-60 28-60 66 0 40 14 76 34 106" />
        <path d="M120 62c34 0 60 28 60 66 0 35-10 68-26 98" />
        <path d="M120 80c-25 0-44 21-44 48 0 36 12 68 30 96" />
        <path d="M120 80c25 0 44 21 44 48 0 32-9 62-23 90" />
        <path d="M120 98c-16 0-28 14-28 32 0 30 10 58 24 84" />
        <path d="M120 98c16 0 28 14 28 32 0 26-8 54-19 78" />
        <path d="M120 116c-7 0-12 7-12 16 0 24 7 48 18 70" />
        <path d="M120 116c7 0 12 7 12 16 0 22-6 44-14 64" />
        <path d="M120 132c0 18 4 38 10 54" />
      </g>
    </svg>
  );
}

/**
 * Tactile brushed-steel paper clip artwork for pinning notes onto archival paper.
 */
export function PaperClipSvg({ className = '' }: SvgProps) {
  return (
    <svg
      viewBox="0 0 36 86"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 18V66C12 73.18 17.82 79 25 79C30.52 79 34 74.52 34 69V16C34 8.27 27.73 2 20 2C12.27 2 6 8.27 6 16V62C6 66.42 9.58 70 14 70C18.42 70 22 66.42 22 62V20"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Fine horizontal forensic evidence measurement scale (millimeter tick marks).
 */
export function HorizontalScaleRuler({ className = '' }: SvgProps) {
  const ticks = Array.from({ length: 41 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 420 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <line
        x1="10"
        y1="18"
        x2="410"
        y2="18"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeOpacity="0.45"
      />
      {ticks.map((tick) => {
        const x = 10 + tick * 10;
        const isMajor = tick % 10 === 0;
        const isMid = tick % 5 === 0 && !isMajor;
        const yTop = isMajor ? 4 : isMid ? 9 : 13;
        return (
          <line
            key={tick}
            x1={x}
            y1={yTop}
            x2={x}
            y2="18"
            stroke="currentColor"
            strokeWidth={isMajor ? '1.1' : '0.75'}
            strokeOpacity={isMajor ? '0.85' : '0.45'}
          />
        );
      })}
    </svg>
  );
}
