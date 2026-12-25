import { motion, useInView } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ScannerRevealProps {
  children: ReactNode;
  className?: string;
  accentColor?: string;
  scanColor?: string;
  label?: string;
  delay?: number;
}

/**
 * Digital Scanner Reveal component.
 * Sweeps a thin luminous scanning beam across media frames on scroll-into-view,
 * progressively revealing the image cleanly with reduced-motion fallback.
 */
export function ScannerReveal({
  children,
  className = '',
  accentColor = '#F5D52A',
  scanColor,
  label,
  delay = 0,
}: ScannerRevealProps) {
  const beamColor = scanColor ?? accentColor;
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.22 });

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        initial={
          reducedMotion
            ? false
            : { opacity: 0.12, clipPath: 'inset(0% 0% 100% 0%)' }
        }
        animate={
          inView || reducedMotion
            ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
            : { opacity: 0.12, clipPath: 'inset(0% 0% 100% 0%)' }
        }
        transition={{
          duration: reducedMotion ? 0 : 0.95,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="h-full w-full"
      >
        {children}
      </motion.div>

      {/* Thin luminous scanner beam traveling vertically once on reveal */}
      {!reducedMotion && inView && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-full animate-scanner-beam"
        >
          <div
            className="h-[2px] w-full"
            style={{
              backgroundColor: beamColor,
              boxShadow: `0 0 18px 2px ${beamColor}`,
            }}
          />
          <div
            className="h-12 w-full opacity-20"
            style={{
              background: `linear-gradient(to bottom, ${beamColor}, transparent)`,
            }}
          />
        </div>
      )}

      {label && (
        <motion.span
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={inView || reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.4, delay: delay + 0.45 }}
          className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 rounded bg-[#111315]/85 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F5D52A] backdrop-blur-xs"
        >
          {label}
        </motion.span>
      )}
    </div>
  );
}
