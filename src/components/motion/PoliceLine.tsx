import type { CSSProperties } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface PoliceLineProps {
  text?: string;
  variant?: 'divider' | 'angled' | 'footer' | 'corner';
  angle?: number;
  reverse?: boolean;
  slow?: boolean;
  className?: string;
}

/**
 * Signature animated Police Line caution tape component.
 * Uses pure CSS GPU transforms (translate3d / rotate), never blocks interactive UI,
 * never causes horizontal overflow (wrapped in overflow-hidden), and simplifies on mobile / reduced motion.
 */
export function PoliceLine({
  text = 'POLICE LINE — CREATIVE AREA — DO NOT DISTURB',
  variant = 'divider',
  angle = 0,
  reverse = false,
  slow = false,
  className = '',
}: PoliceLineProps) {
  const reducedMotion = useReducedMotion();

  const marqueeClass = reducedMotion
    ? ''
    : reverse
      ? 'animate-police-marquee-reverse'
      : slow
        ? 'animate-police-marquee-slow'
        : 'animate-police-marquee';

  const items = Array.from({ length: 8 });

  if (variant === 'corner') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none inline-block w-fit select-none py-1.5 px-1 ${className}`}
      >
        <div
          className="inline-flex items-center border-y-2 border-[#111315] bg-[#F5D52A] py-1 shadow-md"
          style={
            {
              transform: `rotate(${angle}deg)`,
            } as CSSProperties
          }
        >
          <span className="px-3 font-mono text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#111315] whitespace-nowrap">
            {text}
          </span>
        </div>
      </div>
    );
  }

  const isAngled = variant === 'angled';
  const tapeStyle: CSSProperties = isAngled
    ? ({
        '--tape-angle': `${angle || -1.2}deg`,
        transform: `rotate(${angle || -1.2}deg)`,
      } as CSSProperties)
    : {};

  return (
    <div
      aria-hidden="true"
      data-testid={`police-line-${variant}`}
      className={`pointer-events-none relative w-full overflow-hidden select-none ${
        isAngled ? 'py-5' : variant === 'footer' ? 'py-2' : 'py-1'
      } ${className}`}
    >
      <div
        style={tapeStyle}
        className={`-mx-6 flex items-center border-y-2 border-[#111315] bg-[#F5D52A] shadow-[0_10px_28px_-14px_rgba(0,0,0,0.55)] ${
          isAngled && !reducedMotion ? 'animate-police-sway' : ''
        }`}
      >
        {/* Top subtle diagonal hazard edge */}
        <div className="relative flex w-full items-center py-2 sm:py-2.5">
          <div className={`flex w-max items-center ${marqueeClass}`}>
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {items.map((_, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="inline-flex items-center font-mono text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#111315]"
                  >
                    <span className="px-4 sm:px-6 whitespace-nowrap">{text}</span>
                    <span className="inline-block h-2 w-4 -skew-x-[24deg] bg-[#111315]" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
