import { ArrowUp, Github, Instagram } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { PoliceLine } from './motion/PoliceLine';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#F1EEE4]/12 bg-[#0C0E10] text-[#F1EEE4]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-14 pb-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#F5D52A]">
              CASE {portfolioData.brand.caseNumber} · FINAL RECORD
            </p>
            <p className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#F1EEE4]">
              CASE NEVER CLOSED.
            </p>
            <p className="mt-1.5 font-mono text-xs sm:text-sm uppercase tracking-[0.14em] text-[#A4B0A0]">
              KEEP LEARNING. KEEP BUILDING.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://github.com/IsraruddinTech"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Israruddin GitHub"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#A4B0A0] hover:text-[#F5D52A] editorial-link"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href="https://instagram.com/sra_ajaa"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Israruddin Instagram"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#A4B0A0] hover:text-[#F5D52A] editorial-link"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>Instagram</span>
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F1EEE4]/18 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#F1EEE4] transition-colors hover:border-[#F5D52A] hover:text-[#F5D52A] cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#F1EEE4]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 font-mono text-xs text-[#88908A]">
          <p className="uppercase tracking-wider text-[#C8CECB]">
            DESIGNED &amp; BUILT BY ISRARUDDIN.
          </p>
          <p className="tabular-nums">
            &copy; {year} {portfolioData.brand.name}. {portfolioData.brand.tagline}
          </p>
        </div>
      </div>

      {/* Final Slow Signature PoliceLine Strip */}
      <PoliceLine
        text="CASE NEVER CLOSED — KEEP BUILDING."
        variant="footer"
        slow
        className="pb-4"
      />
    </footer>
  );
}
