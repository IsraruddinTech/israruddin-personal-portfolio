import { useEffect, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Subtle desktop-only forensic crosshair/ring cursor enhancement.
 * Automatically disables on touch devices and under prefers-reduced-motion.
 */
export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);

    const onMove = (event: MouseEvent) => {
      setPos({ x: event.clientX, y: event.clientY });
      const target = event.target as HTMLElement | null;
      const isHoverable = Boolean(
        target?.closest('a, button, input, textarea, [role="tab"], [role="button"]')
      );
      setInteractive(isHoverable);
    };

    const onLeave = () => setPos({ x: -100, y: -100 });

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  if (!enabled || pos.x < 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden lg:block will-change-transform transition-opacity duration-200"
      style={{
        transform: `translate3d(${pos.x - (interactive ? 18 : 10)}px, ${pos.y - (interactive ? 18 : 10)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-150 ${
          interactive
            ? 'h-9 w-9 border-[#C94040] bg-[#F5D52A]/22 dark:border-[#F5D52A]'
            : 'h-5 w-5 border-[#111315]/45 dark:border-[#F1EEE4]/45'
        }`}
      />
    </div>
  );
}
