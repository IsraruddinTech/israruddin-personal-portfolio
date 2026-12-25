import { useEffect, useState, type ReactNode } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface ParallaxImageProps {
  children: ReactNode;
  speed?: number;
  pointerX?: number;
  pointerY?: number;
  className?: string;
}

/**
 * Subtle GPU-composited scroll + pointer parallax wrapper.
 * Automatically disables transform offsets under prefers-reduced-motion.
 */
export function ParallaxImage({
  children,
  speed = 0.05,
  pointerX = 0,
  pointerY = 0,
  className = '',
}: ParallaxImageProps) {
  const reducedMotion = useReducedMotion();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        setScrollY(Math.min(window.scrollY, 640));
        raf = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  return (
    <div
      className={`transition-transform duration-300 ease-out will-change-transform ${className}`}
      style={
        reducedMotion
          ? undefined
          : {
              transform: `translate3d(${pointerX * -14}px, ${pointerY * -10 - scrollY * speed}px, 0)`,
            }
      }
    >
      {children}
    </div>
  );
}
