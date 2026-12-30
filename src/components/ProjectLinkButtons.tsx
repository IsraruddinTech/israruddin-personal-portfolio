import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { ShowcaseProject } from '../data/portfolio';
import {
  getDeploymentBadgeState,
  getVerifiedProjectLinks,
} from '../utils/projectCaseStudy';

interface DeploymentStatusIndicatorProps {
  project: ShowcaseProject;
  /**
   * Optional surface hint so text maintains strong AA contrast on light/warm cards.
   */
  tone?: 'auto' | 'dark-card' | 'light-card';
}

export function DeploymentStatusIndicator({
  project,
  tone = 'auto',
}: DeploymentStatusIndicatorProps) {
  const state = getDeploymentBadgeState(project);

  if (state === 'live') {
    const textColor =
      tone === 'light-card'
        ? 'text-emerald-800'
        : tone === 'dark-card'
          ? 'text-emerald-300'
          : 'text-emerald-700 dark:text-emerald-300';

    return (
      <span
        data-testid={`deployment-status-${project.id}`}
        data-deployment-status="live"
        className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] whitespace-nowrap shrink-0 ${textColor}`}
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-emerald-500 animate-signal-pulse"
        />
        <span>LIVE</span>
      </span>
    );
  }

  const pendingColor =
    tone === 'light-card'
      ? 'text-[#4F5357]'
      : tone === 'dark-card'
        ? 'text-[#BFD1C5]/80'
        : 'text-[#5B6066] dark:text-[#A4B0A0]';

  return (
    <span
      data-testid={`deployment-status-${project.id}`}
      data-deployment-status="pending"
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap shrink-0 ${pendingColor}`}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full bg-current opacity-55"
      />
      <span>DEPLOYMENT PENDING</span>
    </span>
  );
}

interface ProjectLinkButtonsProps {
  project: ShowcaseProject;
  size?: 'md' | 'sm';
  showGithub?: boolean;
}

/**
 * Consistent Live Demo & GitHub Repository action links shared by both
 * ProjectShowcase cards and the Inspect Case File modal.
 */
export function ProjectLinkButtons({
  project,
  size = 'md',
  showGithub = true,
}: ProjectLinkButtonsProps) {
  const verifiedLinks = getVerifiedProjectLinks(project);
  if (!verifiedLinks.liveDemo && (!showGithub || !verifiedLinks.github)) {
    return null;
  }

  const paddingClass = size === 'sm' ? 'px-4 py-2.5' : 'px-4 py-3';

  return (
    <>
      {verifiedLinks.liveDemo && (
        <a
          href={verifiedLinks.liveDemo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.name} Live Demo`}
          data-testid={`live-demo-link-${project.id}`}
          className={`group inline-flex items-center gap-2 rounded-xl border border-[#F5D52A]/70 bg-[#14171A] ${paddingClass} font-mono text-xs font-extrabold uppercase tracking-wider text-[#F5D52A] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5D52A] hover:text-[#111315] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] whitespace-nowrap shrink-0`}
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Live Demo</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      )}

      {showGithub && verifiedLinks.github && (
        <a
          href={verifiedLinks.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.name} GitHub Repository`}
          data-testid={`github-repo-link-${project.id}`}
          className={`group inline-flex items-center gap-2 rounded-xl border border-[#F1EEE4]/22 bg-[#1C1F24] ${paddingClass} font-mono text-xs font-bold uppercase tracking-wider text-[#F1EEE4] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5D52A]/65 hover:text-[#F5D52A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] whitespace-nowrap shrink-0`}
        >
          <Github className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>GitHub Repository</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      )}
    </>
  );
}
