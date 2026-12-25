import { ArrowUpRight, Check, Github, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ShowcaseProject } from '../data/portfolio';
import { AssetSlotImage } from './AssetSlotImage';
import { CaseFileTransition } from './motion/CaseFileTransition';
import { DigitalStamp } from './motion/DigitalStamp';

interface ProjectDetailModalProps {
  project: ShowcaseProject | null;
  initialShotIdx?: number;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  initialShotIdx = 0,
  onClose,
}: ProjectDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [shotIdx, setShotIdx] = useState(initialShotIdx);
  const [mascotLoaded, setMascotLoaded] = useState(false);

  useEffect(() => {
    setShotIdx(initialShotIdx);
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

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const activeShot = project ? project.screenshots[shotIdx] ?? project.screenshots[0] : null;

  return (
    <CaseFileTransition
      isOpen={Boolean(project)}
      onClose={onClose}
      ariaLabelledBy="project-detail-title"
    >
      {project && activeShot && (
        <div className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-[#F5D52A]/30 bg-[#F1EEE4] text-[#111315] shadow-2xl dark:border-[#F5D52A]/35 dark:bg-[#171A1E] dark:text-[#F1EEE4]">
          {/* Case File Header */}
          <div className="flex items-start justify-between gap-4 border-b border-[#111315]/12 bg-[#E8E4D8] px-6 py-5 dark:border-[#F1EEE4]/12 dark:bg-[#111315]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded bg-[#F5D52A] px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#111315]">
                  {project.caseCode}
                </span>
                <span className="font-mono text-xs text-[#464A4F] dark:text-[#A4B0A0]">
                  {project.category}
                </span>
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
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={`Close ${project.name} case file`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#111315]/18 text-[#111315] transition-colors hover:bg-[#111315] hover:text-[#F5D52A] dark:border-[#F1EEE4]/18 dark:text-[#F1EEE4] dark:hover:bg-[#F5D52A] dark:hover:text-[#111315] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Dossier Content */}
          <div className="overflow-y-auto p-6 space-y-6">
            {/* Website Evidence */}
            <div>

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
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {project.screenshots.map((shot, idx) => (
                      <button
                        key={shot.id}
                        type="button"
                        aria-pressed={shotIdx === idx}
                        onClick={() => setShotIdx(idx)}
                        className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
                          shotIdx === idx
                            ? 'bg-[#111315] text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315]'
                            : 'border border-[#111315]/16 text-[#464A4F] hover:text-[#111315] dark:border-[#F1EEE4]/16 dark:text-[#A4B0A0]'
                        }`}
                      >
                        {shot.label}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B6066] dark:text-[#A4B0A0]">
                    {project.caseCode} · {project.name.toUpperCase()} · VIEW 0{shotIdx + 1}
                  </span>
                </div>
              )}
            </div>

            {/* Project Information */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-5">
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C94040] dark:text-[#F5D52A]">
                    Case Summary &amp; Context
                  </h4>
                  {project.description ? (
                    <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#2C3034] dark:text-[#D5D9D5]">
                      {project.description}
                    </p>
                  ) : (
                    <p className="mt-2 rounded-xl border border-dashed border-[#111315]/25 p-4 text-sm text-[#464A4F] dark:border-[#F1EEE4]/20 dark:text-[#A4B0A0]">
                      {project.descriptionPlaceholderNote}
                    </p>
                  )}
                </div>

                {project.features.length > 0 && (
                  <div>
                    <h4 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#C94040] dark:text-[#F5D52A]">
                      Verified Capabilities
                    </h4>
                    <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {project.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-sm text-[#111315] dark:text-[#F1EEE4]"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#C94040] dark:text-[#F5D52A]"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="md:col-span-5 space-y-5">
                {project.technologies.length > 0 && (
                  <div>
                    <h4 className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#5B6066] dark:text-[#A4B0A0]">
                      Tech Stack
                    </h4>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-[#111315] dark:text-[#F1EEE4]">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-3.5 rounded-xl border border-[#111315]/14 bg-[#E8E4D8]/80 p-4 dark:border-[#F1EEE4]/14 dark:bg-[#111315]">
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
                    <p className="mt-1 text-xs text-[#464A4F] dark:text-[#A4B0A0]">
                      {project.mascot.role}
                    </p>
                    {!project.mascot.hideFilename && (
                      <code className="mt-2 block break-all font-mono text-[10px] text-[#111315] dark:text-[#F5D52A]">
                        {project.mascot.expectedPath}
                      </code>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Case File Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111315]/12 px-6 py-4 dark:border-[#F1EEE4]/12">
            <div className="flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#111315] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315]"
                >
                  <span>Open Live Site</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {project.sourceUrl && (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#111315]/20 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider dark:border-[#F1EEE4]/20"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>Source Code</span>
                </a>
              )}
              {!project.liveUrl && !project.sourceUrl && (
                <a
                  href="#contact"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#C94040] hover:underline dark:text-[#F5D52A]"
                >
                  <span>Discuss {project.name} with Israruddin</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#111315]/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#111315]/5 dark:border-[#F1EEE4]/20 dark:hover:bg-white/10 cursor-pointer"
            >
              Close File
            </button>
          </div>
        </div>
      )}
    </CaseFileTransition>
  );
}
