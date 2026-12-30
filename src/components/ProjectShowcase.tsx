import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FolderOpen,
} from 'lucide-react';
import { useState } from 'react';
import { portfolioData, type ShowcaseProject } from '../data/portfolio';
import { getVerifiedProjectLinks } from '../utils/projectCaseStudy';
import { AssetSlotImage } from './AssetSlotImage';
import { DigitalStamp } from './motion/DigitalStamp';
import { EvidenceReveal } from './motion/EvidenceReveal';
import { MascotAssetCard } from './motion/FloatingMascot';
import { PoliceLine } from './motion/PoliceLine';
import { ScannerReveal } from './motion/ScannerReveal';
import { StaggeredHeading } from './motion/StaggeredHeading';
import { ProjectDetailModal } from './ProjectDetailModal';
import {
  DeploymentStatusIndicator,
  ProjectLinkButtons,
} from './ProjectLinkButtons';

interface ProjectChapterProps {
  project: ShowcaseProject;
  reversed: boolean;
  onOpenDetail: (project: ShowcaseProject, initialShotIdx?: number) => void;
}

function ProjectChapter({ project, reversed, onOpenDetail }: ProjectChapterProps) {
  const [activeShotIdx, setActiveShotIdx] = useState(0);
  const currentShot = project.screenshots[activeShotIdx] ?? project.screenshots[0];
  const verifiedLinks = getVerifiedProjectLinks(project);

  return (
    <EvidenceReveal>
      <article
        style={{
          backgroundColor: project.theme.sectionBg,
          color: project.theme.sectionText,
          borderColor: project.theme.borderColor,
        }}
        className="relative overflow-hidden rounded-[2rem] border p-6 sm:p-10 lg:p-14"
      >
        {/* Subtle Forensic Case File Header Strip */}
        <div
          style={{ borderColor: project.theme.borderColor }}
          className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b pb-4 font-mono text-[11px]"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="rounded px-2.5 py-1 font-extrabold tracking-[0.16em] uppercase"
              style={{
                backgroundColor: project.theme.accentBg,
                color: project.theme.accentText,
              }}
            >
              {project.caseCode}
            </span>
            <span className="font-semibold uppercase tracking-[0.14em] opacity-80">
              {project.category}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DigitalStamp
              label={project.classificationLabel}
              tone={project.theme.isDark ? 'yellow' : 'ink'}
              tilted={false}
              size="sm"
            />
            {verifiedLinks.github && (
              <DigitalStamp
                label="SOURCE VERIFIED"
                tone="red"
                tilted={false}
                size="sm"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Large Browser Evidence Frame + ScannerReveal + Floating MascotAssetCard */}
          <div
            className={`lg:col-span-7 relative ${
              project.mascot.position === 'top-right'
                ? 'lg:pt-10'
                : project.mascot.compactAssetCard
                  ? 'lg:pb-16'
                  : 'lg:pb-12'
            } ${
              project.id === 'momobites' || project.id === 'cigap'
                ? 'order-2 lg:order-2'
                : project.id === 'mangatoon'
                  ? 'order-2 lg:order-1'
                  : reversed
                    ? 'lg:order-2'
                    : 'lg:order-1'
            }`}
          >
            <div className="relative">
              {/* Small Corner Caution Tape Accent on top-left edge — completely clear of title & view tabs */}
              <div
                className={`hidden sm:block absolute left-4 z-20 ${
                  project.id === 'mangatoon' ? '-top-6' : '-top-4'
                }`}
              >
                <PoliceLine
                  variant="corner"
                  text={`${project.caseCode} · EVIDENCE`}
                  angle={-2.5}
                />
              </div>

              <ScannerReveal
                scanColor={project.theme.isDark ? '#F5D52A' : '#111315'}
                className="rounded-2xl shadow-[0_32px_68px_-28px_rgba(0,0,0,0.45)]"
              >
                <div
                  style={{
                    backgroundColor: project.theme.surfaceBg,
                    borderColor: project.theme.borderColor,
                  }}
                  className="group relative overflow-hidden rounded-2xl border"
                >
                  {/* Evidence Frame Chrome */}
                  <div
                    style={{ borderColor: project.theme.borderColor }}
                    className="flex items-center justify-between gap-3 border-b px-4 py-3"
                  >
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-current opacity-25" />
                      <span className="h-2.5 w-2.5 rounded-full bg-current opacity-25" />
                      <span className="h-2.5 w-2.5 rounded-full bg-current opacity-25" />
                    </div>

                    <span className="font-mono text-[11px] opacity-75 truncate">
                      {currentShot.label}
                    </span>

                    {project.screenshots.length > 1 ? (
                      <div
                        className="flex flex-wrap items-center justify-end gap-1 shrink-0"
                        role="tablist"
                        aria-label={`${project.name} screen views`}
                      >
                        {project.screenshots.map((shot, idx) => {
                          const isSelected = idx === activeShotIdx;
                          return (
                            <button
                              key={shot.id}
                              type="button"
                              role="tab"
                              aria-selected={isSelected}
                              aria-label={`${shot.label} (View 0${idx + 1})`}
                              title={shot.label}
                              onClick={() => setActiveShotIdx(idx)}
                              className="rounded px-2 py-0.5 font-mono text-[10px] font-bold transition-all duration-200 cursor-pointer"
                              style={
                                isSelected
                                  ? {
                                      backgroundColor: project.theme.accentBg,
                                      color: project.theme.accentText,
                                    }
                                  : { opacity: 0.6 }
                              }
                            >
                              0{idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span
                        className="rounded px-2 py-0.5 font-mono text-[10px] font-bold"
                        style={{
                          backgroundColor: project.theme.accentBg,
                          color: project.theme.accentText,
                        }}
                      >
                        01
                      </span>
                    )}
                  </div>

                  {/* Real Screenshot Viewport */}
                  <button
                    type="button"
                    onClick={() => onOpenDetail(project, activeShotIdx)}
                    aria-label={`Open ${project.caseCode} ${project.name} details`}
                    data-testid={`project-preview-${project.id}`}
                    style={
                      currentShot.frameBg
                        ? { backgroundColor: currentShot.frameBg }
                        : undefined
                    }
                    className={`block w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] ${
                      currentShot.fit === 'contain' ? '' : 'aspect-[16/10]'
                    }`}
                  >
                    <AssetSlotImage
                      key={currentShot.id}
                      src={currentShot.src}
                      alt={`${project.name} — ${currentShot.label}`}
                      expectedPath={currentShot.expectedPath}
                      slotTitle={`${project.caseCode} · ${project.name.toUpperCase()} · VIEW 0${activeShotIdx + 1}`}
                      slotSubtitle={`Upload real ${project.name} screenshot`}
                      darkSurface={project.theme.isDark}
                      naturalAspect={currentShot.fit === 'contain'}
                      imgClassName={
                        currentShot.fit === 'contain'
                          ? 'block w-full h-auto object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100'
                          : 'h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100'
                      }
                    />
                  </button>

                  {project.screenshots.length > 1 && (
                    <div
                      style={{ borderColor: project.theme.borderColor }}
                      data-testid={`project-view-meta-${project.id}`}
                      className={`flex items-center gap-2 border-t px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] opacity-75 ${
                        project.mascot.position === 'bottom-left'
                          ? 'justify-start lg:justify-end'
                          : 'justify-start'
                      }`}
                    >
                      <span className="truncate">
                        {project.caseCode} · {project.name.toUpperCase()} · VIEW 0{activeShotIdx + 1}
                      </span>
                    </div>
                  )}
                </div>
              </ScannerReveal>
            </div>

            {/* Floating Foreground Original Mascot Asset Card */}
            <MascotAssetCard
              mascot={project.mascot}
              glowColor={project.theme.mascotGlow}
              darkTheme={project.theme.isDark}
            />
          </div>

          {/* Case Narrative Column */}
          <div
            className={`lg:col-span-5 flex flex-col justify-between ${
              project.id === 'momobites' || project.id === 'cigap'
                ? 'order-1 lg:order-1'
                : project.id === 'mangatoon'
                  ? 'order-1 lg:order-2'
                  : reversed
                    ? 'lg:order-1'
                    : 'lg:order-2'
            }`}
          >
            <div>
              <h3 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.03em]">
                {project.name}
              </h3>

              <p
                style={{ color: project.theme.mutedText }}
                className="mt-2 font-display text-base sm:text-lg font-medium"
              >
                {project.tagline}
              </p>

              {/* Quiet Editorial Role & Deployment Status Metadata */}
              <div
                style={{ borderColor: project.theme.borderColor }}
                className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-y py-2.5 font-mono text-[11px] tracking-[0.06em]"
              >
                <span className="font-semibold opacity-95">{project.role}</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <DeploymentStatusIndicator
                  project={project}
                  tone={project.theme.isDark ? 'dark-card' : 'light-card'}
                />
                {project.period && (
                  <>
                    <span aria-hidden="true" className="opacity-45">
                      ·
                    </span>
                    <span className="opacity-75">{project.period}</span>
                  </>
                )}
              </div>

              {project.description ? (
                <p className="mt-5 text-sm sm:text-[15px] leading-relaxed opacity-90">
                  {project.description}
                </p>
              ) : (
                <div
                  style={{
                    borderColor: project.theme.borderColor,
                    backgroundColor: project.theme.surfaceBg,
                  }}
                  className="mt-5 rounded-xl border border-dashed p-4 text-xs sm:text-sm leading-relaxed"
                >
                  {project.descriptionPlaceholderNote}
                </div>
              )}

              {/* Evidence Highlights */}
              {project.features.length > 0 && (
                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-65">
                    Key Findings &amp; Features
                  </p>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed opacity-90">
                    {project.features.slice(0, 5).join(' · ')}
                    {project.features.length > 5
                      ? ` · +${project.features.length - 5} more`
                      : ''}
                  </p>
                </div>
              )}

              {/* Stack Evidence Line */}
              {project.technologies.length > 0 && (
                <p className="mt-5 font-mono text-xs leading-relaxed opacity-75">
                  STACK: {project.technologies.join(' / ')}
                </p>
              )}
            </div>

            {/* Case Actions & Verified Project Links */}
            <div
              style={{ borderColor: project.theme.borderColor }}
              className="mt-8 pt-6 border-t flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => onOpenDetail(project, activeShotIdx)}
                aria-label={`Inspect Case File ${project.name}`}
                style={{
                  backgroundColor: project.theme.accentBg,
                  color: project.theme.accentText,
                }}
                className="group inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-xs font-extrabold uppercase tracking-wider transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                <span>Inspect Case File</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>

              <ProjectLinkButtons project={project} />
            </div>
          </div>
        </div>
      </article>
    </EvidenceReveal>
  );
}

export function ProjectShowcase() {
  const [selectedDetail, setSelectedDetail] = useState<{
    project: ShowcaseProject;
    initialShotIdx: number;
  } | null>(null);
  const [storyMode, setStoryMode] = useState<'all' | 'horizontal'>('all');
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  const projects = portfolioData.projects;

  const handleOpenDetail = (project: ShowcaseProject, initialShotIdx = 0) => {
    setSelectedDetail({ project, initialShotIdx });
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-showcase-heading"
      className="bg-[#F1EEE4] py-24 sm:py-28 lg:py-36 text-[#111315] dark:bg-[#111315] dark:text-[#F1EEE4]"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Editorial Masthead */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#C94040] dark:text-[#F5D52A]">
                04 // CLASSIFIED WORK FILES
              </span>
              <DigitalStamp label="04 CASE FILES" tone="ink" tilted={false} size="sm" />
            </div>

            <StaggeredHeading
              as="h2"
              id="projects-showcase-heading"
              lines={['EVIDENCE ARCHIVE']}
              className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.85rem] font-extrabold leading-[1.0] tracking-[-0.035em] text-[#111315] dark:text-[#F1EEE4]"
            />

            <p className="mt-4 text-base sm:text-lg text-[#464A4F] dark:text-[#A4B0A0]">
              Every project begins with a problem. Every solution leaves something behind.
            </p>
          </div>

          {/* Desktop Case View Switcher */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-xl border border-[#111315]/14 bg-[#E6E2D6] p-1.5 dark:border-[#F1EEE4]/14 dark:bg-[#1C1F24] shrink-0">
            <button
              type="button"
              onClick={() => setStoryMode('all')}
              className={`rounded-lg px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                storyMode === 'all'
                  ? 'bg-[#111315] text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315]'
                  : 'text-[#4F5357] hover:text-[#111315] dark:text-[#A4B0A0] dark:hover:text-[#F1EEE4]'
              }`}
            >
              Full Archive
            </button>
            <button
              type="button"
              onClick={() => setStoryMode('horizontal')}
              className={`rounded-lg px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                storyMode === 'horizontal'
                  ? 'bg-[#111315] text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315]'
                  : 'text-[#4F5357] hover:text-[#111315] dark:text-[#A4B0A0] dark:hover:text-[#F1EEE4]'
              }`}
            >
              Case Deck
            </button>
          </div>
        </div>

        {/* Horizontal Case Deck Mode (Desktop optional) */}
        {storyMode === 'horizontal' ? (
          <div className="mt-12">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {projects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveSlideIdx(idx)}
                    className={`rounded-lg px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      activeSlideIdx === idx
                        ? 'bg-[#111315] text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315]'
                        : 'border border-[#111315]/16 text-[#464A4F] hover:text-[#111315] dark:border-[#F1EEE4]/16 dark:text-[#A4B0A0]'
                    }`}
                  >
                    {p.caseCode} · {p.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlideIdx((prev) => (prev - 1 + projects.length) % projects.length)
                  }
                  aria-label="Previous case file"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#111315]/20 text-[#111315] hover:bg-[#111315] hover:text-[#F5D52A] dark:border-[#F1EEE4]/20 dark:text-[#F1EEE4] dark:hover:bg-[#F5D52A] dark:hover:text-[#111315] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlideIdx((prev) => (prev + 1) % projects.length)
                  }
                  aria-label="Next case file"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#111315]/20 text-[#111315] hover:bg-[#111315] hover:text-[#F5D52A] dark:border-[#F1EEE4]/20 dark:text-[#F1EEE4] dark:hover:bg-[#F5D52A] dark:hover:text-[#111315] cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <ProjectChapter
              key={projects[activeSlideIdx].id}
              project={projects[activeSlideIdx]}
              reversed={activeSlideIdx % 2 === 1}
              onOpenDetail={handleOpenDetail}
            />
          </div>
        ) : (
          <div className="mt-12 space-y-12 lg:space-y-16">
            {projects.map((project, idx) => (
              <ProjectChapter
                key={project.id}
                project={project}
                reversed={idx % 2 === 1}
                onOpenDetail={handleOpenDetail}
              />
            ))}
          </div>
        )}
      </div>

      <ProjectDetailModal
        project={selectedDetail?.project ?? null}
        initialShotIdx={selectedDetail?.initialShotIdx ?? 0}
        onClose={() => setSelectedDetail(null)}
      />
    </section>
  );
}
