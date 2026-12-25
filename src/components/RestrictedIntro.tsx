import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { PoliceLine } from './motion/PoliceLine';

const INTRO_SESSION_KEY = 'isr001_intro_seen';

/**
 * Optional, short (~1.9s), skippable cinematic Restricted Area opening.
 * - Never blocks scrolling persistently.
 * - Immediately bypassed under prefers-reduced-motion.
 * - Skippable at any instant via button or Escape key.
 * - Runs at most once per browser session.
 */
export function RestrictedIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return false;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false;
      }
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [step, setStep] = useState(0);

  const dismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage failures
    }
  };

  useEffect(() => {
    if (reducedMotion && visible) {
      dismiss();
    }
  }, [reducedMotion, visible]);

  useEffect(() => {
    if (!visible) return;

    const isMobile = window.innerWidth < 768;
    const t1 = window.setTimeout(() => setStep(1), isMobile ? 200 : 320);
    const t2 = window.setTimeout(() => setStep(2), isMobile ? 480 : 760);
    const t3 = window.setTimeout(() => setStep(3), isMobile ? 820 : 1220);
    const tDone = window.setTimeout(() => dismiss(), isMobile ? 1350 : 1950);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Case ISR-001 restricted access sequence"
          data-testid="restricted-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[80] flex flex-col justify-between overflow-hidden bg-[#111315] text-[#F1EEE4]"
        >
          {/* Subtle top scanning line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-full animate-scanner-beam"
          >
            <div className="h-[2px] w-full bg-[#F5D52A] shadow-[0_0_20px_2px_rgba(245,213,42,0.7)]" />
          </div>

          {/* Top Police Line peeling away on exit */}
          <motion.div
            exit={{ y: -90, opacity: 0, transition: { duration: 0.38 } }}
            className="pt-5 sm:pt-8"
          >
            <PoliceLine
              text="RESTRICTED AREA — DIGITAL INVESTIGATION DIVISION — CASE ISR-001"
              variant="divider"
            />
          </motion.div>

          {/* Center Forensic Terminal Briefing */}
          <div className="relative z-10 mx-auto w-full max-w-xl px-6">
            <div className="rounded-2xl border border-[#F1EEE4]/14 bg-[#181B1F]/95 p-6 sm:p-8 shadow-2xl">
              <div className="flex items-center justify-between gap-3 border-b border-[#F1EEE4]/10 pb-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.2em] text-[#C94040]">
                  <span className="h-2 w-2 rounded-full bg-[#C94040]" />
                  {portfolioData.intro.header}
                </span>
                <span className="font-mono text-[11px] text-[#A4B0A0]">
                  {portfolioData.intro.fileAccess}
                </span>
              </div>

              <div className="mt-5 space-y-2.5 font-mono text-xs sm:text-sm">
                <p className="text-[#A4B0A0]">{portfolioData.intro.division}</p>
                <p className="text-[#F1EEE4]">
                  {portfolioData.intro.fileAccess}
                </p>
                <p
                  className={`transition-opacity duration-200 ${
                    step >= 1 ? 'opacity-100 text-[#F1EEE4]' : 'opacity-0'
                  }`}
                >
                  {portfolioData.intro.subject}
                </p>
                <p
                  className={`pt-1 font-bold tracking-wider transition-opacity duration-200 ${
                    step >= 2 ? 'opacity-100 text-[#F5D52A]' : 'opacity-0'
                  }`}
                >
                  {portfolioData.intro.status}
                </p>
              </div>

              {/* Clean progress bar */}
              <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-[#24272B]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: step >= 3 ? 1 : step >= 2 ? 0.8 : 0.45 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="h-full origin-left bg-[#F5D52A]"
                />
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#A4B0A0]">
                  Press ESC or skip anytime
                </span>
                <button
                  type="button"
                  onClick={dismiss}
                  data-testid="skip-intro-btn"
                  className="rounded-md border border-[#F5D52A] bg-[#F5D52A] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#111315] transition-colors hover:bg-[#FCE35D] cursor-pointer"
                >
                  Skip Intro
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Police Line peeling downward on exit */}
          <motion.div
            exit={{ y: 90, opacity: 0, transition: { duration: 0.38 } }}
            className="pb-5 sm:pb-8"
          >
            <PoliceLine
              text="POLICE LINE — CREATIVE AREA — DO NOT DISTURB"
              variant="divider"
              reverse
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
