import { motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface DigitalStampProps {
  label: string;
  tone?: 'red' | 'yellow' | 'muted' | 'ink';
  rotate?: number;
  tilted?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * DigitalStamp — Subtle forensic document stamp (used sparingly for PERSONAL PROFILE,
 * CASE 001, CURRENT, VERIFIED, etc.).
 */
export function DigitalStamp({
  label,
  tone = 'red',
  rotate,
  tilted = true,
  size = 'md',
  className = '',
}: DigitalStampProps) {
  const reducedMotion = useReducedMotion();
  const resolvedRotate = rotate ?? (tilted ? -3 : 0);

  const toneClasses =
    tone === 'red'
      ? 'border-[#C94040] text-[#C94040] bg-[#C94040]/8'
      : tone === 'yellow'
        ? 'border-[#F5D52A] text-[#111315] bg-[#F5D52A]'
        : tone === 'ink'
          ? 'border-[#111315]/60 text-[#111315] bg-[#111315]/6 dark:border-[#F1EEE4]/45 dark:text-[#F1EEE4] dark:bg-[#F1EEE4]/8'
          : 'border-[#A4B0A0]/60 text-[#A4B0A0] bg-[#A4B0A0]/8';

  const sizeClasses =
    size === 'sm'
      ? 'px-2 py-0.5 text-[9px] sm:text-[10px]'
      : 'px-2.5 py-1 text-[10px] sm:text-[11px]';

  return (
    <motion.span
      initial={
        reducedMotion
          ? false
          : { opacity: 0, scale: 1.1, rotate: resolvedRotate - (tilted ? 2 : 0) }
      }
      whileInView={{ opacity: 1, scale: 1, rotate: resolvedRotate }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-block rounded-sm border-2 font-mono font-bold uppercase tracking-[0.18em] select-none whitespace-nowrap ${sizeClasses} ${toneClasses} ${className}`}
    >
      {label}
    </motion.span>
  );
}
