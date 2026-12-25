import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { portfolioData } from '../data/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { DigitalStamp } from './motion/DigitalStamp';
import { ParallaxImage } from './motion/ParallaxImage';
import { PoliceLine } from './motion/PoliceLine';
import { ScannerReveal } from './motion/ScannerReveal';

export function HeroSection() {
  const reducedMotion = useReducedMotion();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || window.innerWidth < 1024) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5,
    });
  };

  const resetPointer = () => setPointer({ x: 0, y: 0 });

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetPointer}
      className="relative isolate overflow-x-clip bg-[#F1EEE4] pt-20 pb-12 sm:pt-24 sm:pb-16 dark:bg-[#111315]"
    >
      {/* Subtle ambient forensic warmth — never loud or gimmicky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-1/4 h-[360px] w-[540px] rounded-full opacity-35 blur-3xl dark:opacity-15"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245,213,42,0.42), rgba(201,64,64,0.12) 52%, transparent 78%)',
        }}
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Case File Masthead Strip */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111315]/14 pb-3 text-[11px] font-mono text-[#52565B] dark:border-[#F1EEE4]/14 dark:text-[#A4B0A0]"
        >
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#C94040]" />
            <span>{portfolioData.brand.conceptTitle}</span>
          </span>
          <span className="font-semibold tracking-wider text-[#111315] dark:text-[#F5D52A]">
            {portfolioData.brand.caption}
          </span>
        </motion.div>

        {/* Oversized Editorial Headline */}
        <div className="mt-5 sm:mt-7">
          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[clamp(2.25rem,5.4vw,4.85rem)] font-extrabold leading-[0.96] tracking-[-0.04em] text-[#111315] dark:text-[#F1EEE4]"
          >
            <span className="block">{portfolioData.hero.headlineLine1}</span>
            <span className="mt-1 block text-[#111315] dark:text-[#F5D52A]">
              {portfolioData.hero.headlineLine2}
            </span>
          </motion.h1>
        </div>

        {/* Asymmetric Editorial Dossier Spread: Portrait Centerpiece + Identity Metadata & CTAs */}
        <div className="mt-5 sm:mt-6 grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 lg:gap-12 items-center">
          {/* Portrait Focal Element with Parallax, ScannerReveal, Classified Stamps & Hover Metadata */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-5 relative pb-3 sm:pb-4"
          >
            <ParallaxImage pointerX={pointer.x} pointerY={pointer.y} speed={0.035}>
              <div className="mx-auto w-full max-w-[360px] md:max-w-none lg:max-w-[395px]">
                {/* Dossier Header Strip: FILE ISR-001 + SUBJECT IDENTIFIED decorative stamp */}
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-[#111315] px-2 py-1 font-mono text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315] whitespace-nowrap">
                    FILE {portfolioData.brand.caseNumber}
                  </span>
                  <DigitalStamp
                    label="SUBJECT IDENTIFIED"
                    tone="red"
                    rotate={1.5}
                    className="shrink-0 whitespace-nowrap"
                  />
                </div>

                {/* Clipped 4:5 Dark Graphite Case-File Portrait Frame */}
                <div
                  tabIndex={0}
                  data-testid="hero-portrait-card"
                  className="group relative outline-none focus-visible:ring-2 focus-visible:ring-[#F5D52A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F1EEE4] dark:focus-visible:ring-offset-[#111315]"
                >
                  {/* Subtle yellow editorial corner accent (top-left) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1.5 -left-1.5 z-30 h-5 w-5 border-t-2 border-l-2 border-[#F5D52A] transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                  />

                  {/* True chamfered editorial border shell — smoothly shifts from charcoal to police yellow on hover */}
                  <div className="clip-editorial-portrait bg-[#2F3339] p-[1.5px] shadow-[0_30px_64px_-28px_rgba(17,19,21,0.58)] transition-[background-color,box-shadow] duration-300 group-hover:bg-[#F5D52A] group-focus-visible:bg-[#F5D52A] group-hover:shadow-[0_32px_68px_-24px_rgba(245,213,42,0.28)] dark:bg-[#3A3F47]">
                    <ScannerReveal
                      accentColor="#F5D52A"
                      className="clip-editorial-portrait relative aspect-[4/5] w-full bg-[#181B1F]"
                    >
                      <img
                        src={portfolioData.hero.portrait.src}
                        alt={portfolioData.hero.portrait.alt}
                        width={1278}
                        height={1600}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                        className="h-full w-full object-cover object-[50%_22%] transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.035] group-focus-visible:scale-[1.035] motion-reduce:group-hover:scale-100"
                      />

                      {/* Subtle lower edge vignette for legibility — keeps face, suit, tie & hands bright and untouched */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#111315]/82 via-[#111315]/22 to-transparent opacity-75 transition-opacity duration-300 group-hover:opacity-95"
                      />

                      {/* Subtle decorative PROFILE VERIFIED tag (unclipped top-left corner, clear of face & hair) */}
                      <span className="pointer-events-none absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-sm border border-[#F5D52A]/45 bg-[#111315]/84 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#F5D52A] backdrop-blur-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F5D52A]" />
                        PROFILE VERIFIED
                      </span>

                      {/* Compact forensic metadata readout — fades in smoothly on hover / keyboard focus, clear of bottom-right tape */}
                      <div
                        data-testid="hero-portrait-hover-meta"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 px-4 pt-6 pb-5 sm:pb-7 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F1EEE4] opacity-0 translate-y-1.5 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
                      >
                        <div className="space-y-0.5">
                          <p className="font-bold text-[#F5D52A]">
                            SUBJECT · {portfolioData.hero.name}
                          </p>
                          <p className="text-[9px] text-[#D7DCD5]">
                            FILE {portfolioData.brand.caseNumber} // 4:5 PORTRAIT
                          </p>
                        </div>
                      </div>
                    </ScannerReveal>
                  </div>

                  {/* Subtle caution tape accent cleanly positioned at lower corner edge — never blocks face or hands */}
                  <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-3 sm:right-4 z-20">
                    <PoliceLine
                      variant="corner"
                      angle={-2}
                      text="CREATIVE AREA · ISR-001"
                    />
                  </div>
                </div>
              </div>
            </ParallaxImage>
          </motion.div>

          {/* Editorial Right Column: Oversized Name, Description, Compact Metadata Panel & CTAs */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7 flex flex-col justify-between lg:pl-2"
          >
            <div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] text-[#111315] dark:text-[#F1EEE4]">
                  {portfolioData.hero.name}
                </p>
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#C94040] dark:text-[#F5D52A]">
                  / INFORMATION SYSTEMS &amp; WEB DEV
                </span>
              </div>

              <p className="mt-4 max-w-2xl text-base sm:text-[17px] leading-[1.72] text-[#3F4347] dark:text-[#C4C8C2]">
                {portfolioData.hero.description}
              </p>

              {/* Compact Forensic Metadata Terminal Plate (sleek & restrained, not a giant hero terminal) */}
              <div className="mt-6 rounded-xl border border-[#111315]/14 bg-[#111315] p-4 sm:p-5 text-[#F1EEE4] shadow-lg dark:border-[#F1EEE4]/14 dark:bg-[#191C20]">
                <div className="flex items-center justify-between gap-2 border-b border-[#F1EEE4]/10 pb-2.5 font-mono text-[10px] uppercase tracking-widest text-[#A4B0A0]">
                  <span>IDENTITY METADATA · LIVE RECORD</span>
                  <span className="inline-flex items-center gap-1.5 text-[#F5D52A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F5D52A]" />
                    ACTIVE
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                  <div>
                    <p className="text-[10px] text-[#A4B0A0]">SUBJECT</p>
                    <p className="mt-0.5 font-bold text-[#F1EEE4]">ISRARUDDIN</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#A4B0A0]">CLASSIFICATION</p>
                    <p className="mt-0.5 font-bold text-[#F5D52A]">CREATIVE DEVELOPER</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#A4B0A0]">CURRENT STATUS</p>
                    <p className="mt-0.5 font-bold text-[#F1EEE4]">BUILDING SOMETHING NEW</p>
                  </div>
                </div>
              </div>

              {/* Dynamic Identity Labels (hairline editorial strip) */}
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-[#52565B] dark:text-[#A4B0A0]">
                {portfolioData.hero.identities.map((label, idx) => (
                  <span key={label} className="inline-flex items-center gap-3">
                    <span>{label}</span>
                    {idx < portfolioData.hero.identities.length - 1 && (
                      <span aria-hidden="true" className="text-[#C94040] dark:text-[#F5D52A]">
                        //
                      </span>
                    )}
                  </span>
                ))}
              </div>

              {/* Primary CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#projects"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#111315] px-7 py-3.5 text-sm font-bold text-[#F5D52A] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#24272B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315] dark:hover:bg-[#FCE35D] whitespace-nowrap shrink-0"
                >
                  <span>{portfolioData.hero.primaryCta}</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#111315]/28 px-7 py-3.5 text-sm font-bold text-[#111315] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#111315] hover:bg-[#111315]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] dark:border-[#F1EEE4]/26 dark:text-[#F1EEE4] dark:hover:border-[#F5D52A] dark:hover:text-[#F5D52A] whitespace-nowrap shrink-0"
                >
                  <span>{portfolioData.hero.secondaryCta}</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
