import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { portfolioData } from '../data/portfolio';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { DigitalStamp } from './motion/DigitalStamp';
import { EvidenceReveal } from './motion/EvidenceReveal';
import { ScannerReveal } from './motion/ScannerReveal';
import { StaggeredHeading } from './motion/StaggeredHeading';

export function AboutSection() {
  const reducedMotion = useReducedMotion();
  const photoColumnRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: photoColumnRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [12, -12]);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative bg-[#E7E3D7]/80 py-20 sm:py-24 lg:py-32 dark:bg-[#16191D] border-t border-[#111315]/10 dark:border-[#F1EEE4]/10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Editorial Document Dossier */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <StaggeredHeading
                id="about-heading"
                eyebrow={`DOSSIER ${portfolioData.about.sectionNumber} · CASE ${portfolioData.brand.caseNumber}`}
                lines={[portfolioData.about.heading]}
                className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.0] tracking-[-0.03em] text-[#111315] dark:text-[#F1EEE4]"
              />
              <DigitalStamp
                label={portfolioData.about.stampText}
                tone="red"
                rotate={-4}
                className="mt-2"
              />
            </div>

            {/* Lead Pull Statement */}
            <EvidenceReveal delay={0.06}>
              <p className="mt-8 font-display text-xl sm:text-2xl font-semibold leading-[1.45] text-[#111315] dark:text-[#F1EEE4]">
                {portfolioData.about.leadStatement}
              </p>
            </EvidenceReveal>

            {/* Personal Narrative Paragraphs */}
            <div className="mt-6 space-y-4 border-t border-[#111315]/14 pt-6 dark:border-[#F1EEE4]/14">
              {portfolioData.about.narrative.map((paragraph, idx) => (
                <EvidenceReveal key={idx} delay={0.08 + idx * 0.06}>
                  <p className="text-sm sm:text-[15.5px] leading-[1.75] text-[#3F4347] dark:text-[#B9BFB7]">
                    {paragraph}
                  </p>
                </EvidenceReveal>
              ))}
            </div>

            {/* Structured Dossier Metadata Ledger */}
            <EvidenceReveal delay={0.14}>
              <div className="mt-10 rounded-2xl border border-[#111315]/16 bg-[#F1EEE4] p-5 sm:p-6 dark:border-[#F1EEE4]/14 dark:bg-[#111315]">
                <div className="flex items-center justify-between border-b border-[#111315]/12 pb-3 font-mono text-[11px] uppercase tracking-widest text-[#52565B] dark:border-[#F1EEE4]/12 dark:text-[#A4B0A0]">
                  <span>SUBJECT METADATA SHEET</span>
                  <span className="text-[#C94040] dark:text-[#F5D52A]">FILE ISR-001</span>
                </div>

                <dl className="mt-2 divide-y divide-[#111315]/10 dark:divide-[#F1EEE4]/10">
                  {portfolioData.about.dossierFields.map((field) => (
                    <div
                      key={field.label}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-3.5 items-baseline"
                    >
                      <dt className="sm:col-span-3 font-mono text-xs uppercase tracking-wider text-[#62666B] dark:text-[#A4B0A0]">
                        {field.label}
                      </dt>
                      <dd className="sm:col-span-9 text-sm sm:text-[15px] font-semibold text-[#111315] dark:text-[#F1EEE4]">
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </EvidenceReveal>
          </div>

          {/* Right Second Personal Portrait with ScannerReveal, Subtle Scroll Parallax & Classified Dossier Frame */}
          <div ref={photoColumnRef} className="lg:col-span-5 lg:pt-4">
            <EvidenceReveal delay={0.1}>
              <motion.div
                style={reducedMotion ? undefined : { y: parallaxY }}
                className="mx-auto w-full max-w-[440px] lg:max-w-none will-change-transform"
              >
                {/* Top Classification Bar: SUBJECT PROFILE PHOTO · 02 + PERSONAL ARCHIVE Stamp */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-[2.5px] bg-[#C94040]"
                    />
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#111315] dark:text-[#F1EEE4]">
                      SUBJECT PROFILE PHOTO · 02
                    </span>
                  </div>
                  <DigitalStamp
                    label="PERSONAL ARCHIVE"
                    tone="red"
                    rotate={-1.5}
                    className="shrink-0 whitespace-nowrap"
                  />
                </div>

                {/* Minimal Red Investigation Rule + Micro Archive Strip */}
                <div className="mb-3 flex items-center justify-between gap-2 border-t border-[#C94040]/45 pt-2 font-mono text-[9.5px] uppercase tracking-[0.15em] text-[#52565B] dark:text-[#A4B0A0]">
                  <span>ARCHIVE — {portfolioData.brand.caseNumber}</span>
                  <span className="text-[#111315] font-semibold dark:text-[#F5D52A]">
                    PROFILE DOCUMENTATION
                  </span>
                </div>

                {/* Interactive Editorial 3:4 Portrait Frame */}
                <div
                  tabIndex={0}
                  data-testid="profile-portrait-card"
                  className="group relative outline-none focus-visible:ring-2 focus-visible:ring-[#F5D52A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#E7E3D7] dark:focus-visible:ring-offset-[#16191D]"
                >
                  {/* Subtle yellow editorial corner accent (top-left) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1.5 -left-1.5 z-30 h-5 w-5 border-t-2 border-l-2 border-[#F5D52A] transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
                  />

                  {/* Chamfered Border Shell — transitions cleanly to police yellow on hover */}
                  <div className="clip-gallery-cut bg-[#2F3339] p-[1.5px] shadow-[0_28px_60px_-28px_rgba(17,19,21,0.52)] transition-[background-color,box-shadow] duration-300 group-hover:bg-[#F5D52A] group-focus-visible:bg-[#F5D52A] group-hover:shadow-[0_30px_64px_-24px_rgba(245,213,42,0.24)] dark:bg-[#3A3F47]">
                    <ScannerReveal
                      accentColor="#F5D52A"
                      className="clip-gallery-cut relative aspect-[3/4] w-full bg-[#1C1F24]"
                    >
                      <img
                        src={portfolioData.about.secondaryPortrait.src}
                        alt={portfolioData.about.secondaryPortrait.alt}
                        width={1278}
                        height={1600}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:group-hover:scale-100"
                      />

                      {/* Restrained lower-edge vignette so footer tag stays crisp without darkening face or suit */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#111315]/80 via-[#111315]/18 to-transparent"
                      />

                      {/* Bottom-left classified documentation tag */}
                      <div className="pointer-events-none absolute bottom-3 left-3.5 z-20 flex items-center gap-2 rounded-sm border border-[#F5D52A]/40 bg-[#111315]/84 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F5D52A] backdrop-blur-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C94040]" />
                        <span>SUBJECT PHOTO — EV-02</span>
                      </div>
                    </ScannerReveal>
                  </div>
                </div>

                {/* Compact Dossier Metadata Strip below frame */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#111315]/14 bg-[#111315] px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F1EEE4] dark:border-[#F1EEE4]/14 dark:bg-[#111315]">
                  <span className="text-[#F5D52A] font-bold">
                    ARCHIVE — {portfolioData.brand.caseNumber}
                  </span>
                  <span className="text-[#A4B0A0]">
                    SUBJECT PHOTO — EV-02 // 3:4
                  </span>
                </div>

                <div className="mt-4 flex items-start justify-between gap-4 border-t border-[#111315]/14 pt-4 dark:border-[#F1EEE4]/14">
                  <p className="font-display text-base sm:text-lg font-bold leading-snug text-[#111315] dark:text-[#F1EEE4]">
                    {portfolioData.brand.tagline}
                  </p>
                  <span className="font-mono text-xs font-bold text-[#C94040] dark:text-[#F5D52A] whitespace-nowrap">
                    SEC-01
                  </span>
                </div>
              </motion.div>
            </EvidenceReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
