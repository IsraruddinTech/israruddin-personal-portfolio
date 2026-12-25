import { motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface StaggeredHeadingProps {
  id?: string;
  eyebrow?: string;
  lines: string[];
  className?: string;
  eyebrowClassName?: string;
  as?: 'h1' | 'h2' | 'h3';
}

/**
 * StaggeredHeading — Reveals display heading lines in editorial staggered sequence.
 */
export function StaggeredHeading({
  id,
  eyebrow,
  lines,
  className = '',
  eyebrowClassName = 'text-[#C94040] dark:text-[#F5D52A]',
  as = 'h2',
}: StaggeredHeadingProps) {
  const reducedMotion = useReducedMotion();
  const Tag = as;

  return (
    <div>
      {eyebrow && (
        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={`font-mono text-xs font-semibold uppercase tracking-[0.18em] ${eyebrowClassName}`}
        >
          {eyebrow}
        </motion.p>
      )}
      <Tag id={id} className={className}>
        {lines.map((line, index) => (
          <motion.span
            key={line}
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{
              duration: 0.6,
              delay: index * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="block"
          >
            {line}
          </motion.span>
        ))}
      </Tag>
    </div>
  );
}
