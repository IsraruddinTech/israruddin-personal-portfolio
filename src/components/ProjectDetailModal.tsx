import {
  ArrowUpRight,
  Check,
  Clock,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ShowcaseProject } from '../data/portfolio';
import {
  buildProjectMetadataRows,
  getProcessStatusLabel,
  getVerifiedProjectLinks,
} from '../utils/projectCaseStudy';
import { AssetSlotImage } from './AssetSlotImage';
import { CaseFileTransition } from './motion/CaseFileTransition';
import { DigitalStamp } from './motion/DigitalStamp';
import {
  DeploymentStatusIndicator,
  ProjectLinkButtons,
} from './ProjectLinkButtons';

interface ProjectDetailModalProps {
  project: ShowcaseProject | null;
  initialShotIdx?: number;
  onClose: () => void;
}

const MODAL_SECTIONS = [
  { id: 'case-overview', label: 'Overview' },
  { id: 'case-role', label: 'Role & Contribution' },
  { id: 'case-evidence', label: 'Evidence' },
  { id: 'case-technical', label: 'Technical Details' },
  { id: 'case-reflection', label: 'Reflection' },
] as const;

export function ProjectDetailModal({
  project,
  initialShotIdx = 0,
  onClose,
}: ProjectDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [shotIdx, setShotIdx] = useState(initialShotIdx);
  const [mascotLoaded, setMascotLoaded] = useState(false);

  useEffect(() => {
    setShotIdx(initialShotIdx);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [project?.id, initialShotIdx]);

  useEffect(() => {
    if (!project) {
      setMascotLoaded(false);
      return;
    }
    let active = true;
    setMascotLoaded(false);
    const img = new Image();
    img.onload = () => {
      if (active) setMascotLoaded(true);
    };
    img.onerror = () => {
      if (active) setMascotLoaded(false);
    };
    img.src = project.mascot.src;
    return () => {
      active = false;
    };
  }, [project]);

  useEffect(() => {
    if (!project) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [project]);

  const activeShot = project
    ? project.screenshots[shotIdx] ?? project.screenshots[0]
    : null;
  const verifiedLinks = project ? getVerifiedProjectLinks(project) : null;
  const metadataRows = project ? buildProjectMetadataRows(project) : [];

  const scrollToSection = (sectionId: string) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#${sectionId}`);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <CaseFileTransition
      isOpen={Boolean(project)}
      onClose={onClose}
      ariaLabelledBy="project-detail-title"
    >
      {project && activeShot && verifiedLinks && (
        <div className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-[#F5D52A]/30 bg-[#F1EEE4] text-[#111315] shadow-2xl dark:border-[#F5D52A]/35 dark:bg-[#171A1E] dark:text-[#F1EEE4]">
          {/* A. PROJECT HEADER */}
          <div className="border-b border-[#111315]/12 bg-[#E8E4D8] px-5 py-4 sm:px-7 sm:py-5 dark:border-[#F1EEE4]/12 dark:bg-[#111315]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                  <span className="rounded bg-[#F5D52A] px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#111315]">
                    {project.caseCode}
                  </span>
                  <span className="font-mono text-xs text-[#464A4F] dark:text-[#A4B0A0]">
                    {project.category}
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline font-mono text-xs opacity-40">
                    ·
                  </span>
                  <DeploymentStatusIndicator project={project} />
                  <DigitalStamp
                    label={project.classificationLabel}
                    tone="red"
                    tilted={false}
                    size="sm"
                  />
                </div>

                <h3
                  id="project-detail-title"
                  className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
                >
                  {project.name}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#464A4F] dark:text-[#A4B0A0]">
                  {project.tagline}
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={`Close ${project.name} case file`}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#111315]/18 text-[#111315] transition-colors hover:bg-[#111315] hover:text-[#F5D52A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] dark:border-[#F1EEE4]/18 dark:text-[#F1EEE4] dark:hover:bg-[#F5D52A] dark:hover:text-[#111315] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Quick Section Jump Navigation */}
            <nav
              aria-label="Case study sections"
              className="mt-4 flex items-center gap-4 overflow-x-auto border-t border-[#111315]/10 pt-3 dark:border-[#F1EEE4]/10"
            >
              {MODAL_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="editorial-link shrink-0 whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#464A4F] transition-colors hover:text-[#111315] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] dark:text-[#A4B0A0] dark:hover:text-[#F5D52A] cursor-pointer"
                >
                  {sec.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Scrollable Editorial Case Study Body */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto scroll-smooth px-5 py-6 sm:px-7 sm:py-7 space-y-9"
          >
            {/* B. PROJECT LINKS & METADATA */}
            <section
              aria-label="Project metadata and links"
              className="space-y-5"
            >
              {(verifiedLinks.liveDemo || verifiedLinks.github) && (
                <div className="space-y-2.5">
                  <h4 className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                    Project Links
                  </h4>
                  <div className="flex flex-wrap items-center gap-3">
                    <ProjectLinkButtons project={project} size="sm" />
                  </div>
                </div>
              )}

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 border-y border-[#111315]/12 py-4 dark:border-[#F1EEE4]/12">
                {metadataRows.map((row) => {
                  const isFullSpan = row.label === 'Tech Stack';
                  return (
                    <div
                      key={row.label}
                      className={`min-w-0 ${
                        isFullSpan
                          ? 'sm:col-span-2 lg:col-span-4 border-t border-[#111315]/10 pt-3.5 dark:border-[#F1EEE4]/10'
                          : ''
                      }`}
                    >
                      <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6066] dark:text-[#A4B0A0]">
                        {row.label}
                      </dt>
                      <dd className="mt-1 text-xs sm:text-[13px] font-medium text-[#111315] dark:text-[#F1EEE4] break-words">
                        {row.href ? (
                          <a
                            href={row.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#C94040] hover:underline dark:text-[#F5D52A]"
                          >
                            <span className="truncate">{row.value}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>

            {/* C. PROJECT OVERVIEW — DESKRIPSI, THE PROBLEM, THE SOLUTION */}
            <section id="case-overview" className="scroll-mt-4 space-y-6">
              <div>
                <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                  Project Overview
                </h4>
                {project.description && (
                  <p className="mt-2.5 max-w-3xl text-sm sm:text-[15px] leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]">
                    {project.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#111315]/12 pt-5 dark:border-[#F1EEE4]/12">
                <div className="space-y-2">
                  <h5 className="font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#C94040] dark:text-[#F5D52A]">
                    The Problem
                  </h5>
                  <p className="text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]">
                    {project.problem}
                  </p>
                </div>

                <div className="space-y-2 md:border-l md:border-[#111315]/12 md:pl-6 dark:md:border-[#F1EEE4]/12">
                  <h5 className="font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#111315] dark:text-[#F5D52A]">
                    The Solution
                  </h5>
                  <p className="text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]">
                    {project.solution}
                  </p>
                </div>
              </div>
            </section>

            {/* D. PROJECT ROLE, RESPONSIBILITIES & MY CONTRIBUTION */}
            <section
              id="case-role"
              className="scroll-mt-4 border-t border-[#111315]/12 pt-7 dark:border-[#F1EEE4]/12 space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                <div className="lg:col-span-5 space-y-4">
                  <div>
                    <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                      Project Role
                    </h4>
                    <p className="mt-2 font-display text-xl font-bold tracking-tight text-[#111315] dark:text-[#F1EEE4]">
                      {project.role}
                    </p>
                  </div>

                  <div>
                    <h5 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#5B6066] dark:text-[#A4B0A0]">
                      Responsibilities
                    </h5>
                    <ul className="mt-3 space-y-2.5">
                      {project.responsibilities.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]"
                        >
                          <Check
                            className="mt-1 h-4 w-4 shrink-0 text-[#C94040] dark:text-[#F5D52A]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4 lg:border-l lg:border-[#111315]/12 lg:pl-7 dark:lg:border-[#F1EEE4]/12">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                    My Contribution
                  </h4>

                  <div className="space-y-4">
                    {project.contributions.map((group) => (
                      <div
                        key={group.area}
                        className="border-b border-[#111315]/10 pb-4 last:border-b-0 last:pb-0 dark:border-[#F1EEE4]/10"
                      >
                        <h5 className="font-mono text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#111315] dark:text-[#F5D52A]">
                          {group.area}
                        </h5>
                        <ul className="mt-2 space-y-2">
                          {group.items.map((detail) => (
                            <li
                              key={detail}
                              className="text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]"
                            >
                              {detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* E. PROJECT EVIDENCE — REAL SCREENSHOTS, ALL VIEWS & MASCOT/BRAND ASSET */}
            <section
              id="case-evidence"
              className="scroll-mt-4 border-t border-[#111315]/12 pt-7 dark:border-[#F1EEE4]/12 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                  Project Evidence
                </h4>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B6066] dark:text-[#A4B0A0]">
                  {project.caseCode} · {project.name.toUpperCase()} · VIEW 0{shotIdx + 1}
                </span>
              </div>

              <div
                data-testid="modal-project-hero-image"
                style={
                  activeShot.frameBg
                    ? { backgroundColor: activeShot.frameBg }
                    : undefined
                }
                className={`w-full overflow-hidden rounded-xl border border-[#111315]/14 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)] dark:border-[#F1EEE4]/16 ${
                  activeShot.fit === 'contain' ? '' : 'h-[230px] sm:h-[310px]'
                }`}
              >
                <AssetSlotImage
                  key={activeShot.id}
                  src={activeShot.src}
                  alt={`${project.name} — ${activeShot.label}`}
                  expectedPath={activeShot.expectedPath}
                  slotTitle={`${project.caseCode} · ${activeShot.label.toUpperCase()}`}
                  slotSubtitle={`Upload real ${project.name} screenshot`}
                  darkSurface={project.theme.isDark}
                  naturalAspect={activeShot.fit === 'contain'}
                  imgClassName={
                    activeShot.fit === 'contain'
                      ? 'block w-full h-auto object-contain object-center'
                      : 'h-full w-full object-cover object-top'
                  }
                />
              </div>

              {project.screenshots.length > 1 && (
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="tablist"
                  aria-label={`${project.name} evidence views`}
                >
                  {project.screenshots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={shotIdx === idx}
                      onClick={() => setShotIdx(idx)}
                      className={`rounded-lg px-3.5 py-2 font-mono text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] cursor-pointer ${
                        shotIdx === idx
                          ? 'bg-[#111315] text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315]'
                          : 'border border-[#111315]/16 text-[#464A4F] hover:text-[#111315] dark:border-[#F1EEE4]/16 dark:text-[#A4B0A0] dark:hover:text-[#F1EEE4]'
                      }`}
                    >
                      View 0{idx + 1} · {shot.label.replace(`${project.name} — `, '')}
                    </button>
                  ))}
                </div>
              )}

              {/* Original Mascot / Brand Asset Identity */}
              <div className="flex items-center gap-4 rounded-xl border border-[#111315]/14 bg-[#E8E4D8]/80 p-4 dark:border-[#F1EEE4]/14 dark:bg-[#111315]">
                {mascotLoaded && (
                  <div
                    className={`shrink-0 overflow-hidden rounded-xl border border-[#111315]/10 dark:border-[#F1EEE4]/12 ${
                      project.mascot.thumbnailBg === 'white'
                        ? 'bg-white'
                        : 'bg-[#FAF6EE]'
                    } ${
                      project.mascot.assetKind === 'brand'
                        ? 'h-14 w-28 px-2.5 py-1.5'
                        : 'h-14 w-14 p-0.5'
                    }`}
                  >
                    <img
                      src={project.mascot.src}
                      alt={`${project.mascot.name} — ${project.mascot.role}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setMascotLoaded(false)}
                      className="h-full w-full object-contain object-center"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C94040] dark:text-[#F5D52A]">
                    {project.mascot.assetKind === 'brand'
                      ? `Brand Asset · ${project.mascot.name}`
                      : `Original Mascot · ${project.mascot.name}`}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#464A4F] dark:text-[#A4B0A0]">
                    {project.mascot.role}
                  </p>
                </div>
              </div>
            </section>

            {/* F. TECHNICAL DETAILS — TECH STACK, TECHNICAL HIGHLIGHTS, DEVELOPMENT PROCESS */}
            <section
              id="case-technical"
              className="scroll-mt-4 border-t border-[#111315]/12 pt-7 dark:border-[#F1EEE4]/12 space-y-7"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                <div className="lg:col-span-5 space-y-5">
                  {project.technologies.length > 0 && (
                    <div>
                      <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                        Tech Stack
                      </h4>
                      <p className="mt-2.5 font-mono text-xs sm:text-[13px] leading-relaxed text-[#111315] dark:text-[#F1EEE4]">
                        {project.technologies.join(' · ')}
                      </p>
                    </div>
                  )}

                  {project.features.length > 0 && (
                    <div>
                      <h5 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#5B6066] dark:text-[#A4B0A0]">
                        Core Modules
                      </h5>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]">
                        {project.features.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 lg:border-l lg:border-[#111315]/12 lg:pl-7 dark:lg:border-[#F1EEE4]/12">
                  <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                    Technical Highlights
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {project.technicalHighlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]"
                      >
                        <Check
                          className="mt-1 h-4 w-4 shrink-0 text-[#C94040] dark:text-[#F5D52A]"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Development Process */}
              <div className="border-t border-[#111315]/12 pt-6 dark:border-[#F1EEE4]/12">
                <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                  Development Process
                </h4>

                <ol className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                  {project.developmentProcess.map((proc) => {
                    const isPending = proc.status === 'pending';
                    return (
                      <li
                        key={proc.step}
                        className="border-t border-[#111315]/14 pt-3.5 dark:border-[#F1EEE4]/14"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-extrabold tabular-nums text-[#C94040] dark:text-[#F5D52A]">
                            {proc.step}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                              isPending
                                ? 'text-[#5B6066] dark:text-[#A4B0A0]'
                                : 'text-[#111315]/80 dark:text-[#F1EEE4]/85'
                            }`}
                          >
                            {isPending ? (
                              <Clock className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Check className="h-3 w-3 text-[#C94040] dark:text-[#F5D52A]" aria-hidden="true" />
                            )}
                            <span>{getProcessStatusLabel(proc.status)}</span>
                          </span>
                        </div>
                        <h5 className="mt-1.5 font-display text-sm sm:text-[15px] font-bold text-[#111315] dark:text-[#F1EEE4]">
                          {proc.title}
                        </h5>
                        <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#464A4F] dark:text-[#A4B0A0]">
                          {proc.description}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {/* G. PROJECT REFLECTION */}
            <section
              id="case-reflection"
              className="scroll-mt-4 border-t border-[#111315]/12 pt-7 dark:border-[#F1EEE4]/12 space-y-4"
            >
              <h4 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#C94040] dark:text-[#F5D52A]">
                Project Reflection
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <h5 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#5B6066] dark:text-[#A4B0A0]">
                    Tantangan Teknis
                  </h5>
                  {project.reflection.challenges.map((item) => (
                    <p
                      key={item}
                      className="text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]"
                    >
                      {item}
                    </p>
                  ))}
                </div>

                <div className="space-y-2 md:border-l md:border-[#111315]/12 md:pl-5 dark:md:border-[#F1EEE4]/12">
                  <h5 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#5B6066] dark:text-[#A4B0A0]">
                    Solusi yang Diterapkan
                  </h5>
                  {project.reflection.solutionsApplied.map((item) => (
                    <p
                      key={item}
                      className="text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]"
                    >
                      {item}
                    </p>
                  ))}
                </div>

                <div className="space-y-2 md:border-l md:border-[#111315]/12 md:pl-5 dark:md:border-[#F1EEE4]/12">
                  <h5 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#5B6066] dark:text-[#A4B0A0]">
                    Pembelajaran
                  </h5>
                  {project.reflection.learnings.map((item) => (
                    <p
                      key={item}
                      className="text-sm leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]"
                    >
                      {item}
                    </p>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Case File Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111315]/12 bg-[#E8E4D8]/60 px-5 py-4 sm:px-7 dark:border-[#F1EEE4]/12 dark:bg-[#111315]/80">
            <div className="flex flex-wrap items-center gap-3">
              <ProjectLinkButtons project={project} size="sm" />
              {!verifiedLinks.liveDemo && !verifiedLinks.github && (
                <a
                  href="#contact"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#C94040] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] dark:text-[#F5D52A]"
                >
                  <span>Diskusikan {project.name} dengan Israruddin</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#111315]/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#111315]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] dark:border-[#F1EEE4]/20 dark:hover:bg-white/10 cursor-pointer whitespace-nowrap shrink-0"
            >
              Close File
            </button>
          </div>
        </div>
      )}
    </CaseFileTransition>
  );
}
