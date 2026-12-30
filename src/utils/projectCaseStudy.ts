import type { ShowcaseProject } from '../data/portfolio';

export interface VerifiedProjectLinks {
  liveDemo: string | null;
  github: string | null;
}

export interface ProjectMetadataRow {
  label: string;
  value: string;
  href?: string;
}

const GITHUB_PROFILE_ONLY_PATTERN = /^https?:\/\/(www\.)?github\.com\/[^/]+\/?$/i;

/**
 * Validates that an external URL uses http(s) and is not empty or placeholder text.
 */
export function normalizeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates that a Live Demo URL is a public HTTPS production URL — never localhost,
 * loopback IPs, internal AI Studio preview domains, or a GitHub repository URL.
 */
export function normalizePublicLiveDemoUrl(url: string | null | undefined): string | null {
  const valid = normalizeExternalUrl(url);
  if (!valid) return null;

  try {
    const parsed = new URL(valid);
    const host = parsed.hostname.toLowerCase();

    if (parsed.protocol !== 'https:') return null;
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local')
    ) {
      return null;
    }
    if (host === 'github.com' || host === 'www.github.com') {
      return null;
    }
    if (host.startsWith('ais-dev-') || host.startsWith('ais-pre-')) {
      return null;
    }
    if (host.includes('-git-') && host.endsWith('.vercel.app')) {
      return null;
    }

    return parsed.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

/**
 * Ensures a GitHub repository link points to an actual repository (owner/repo),
 * never accepting a bare GitHub profile URL as a project repository.
 */
export function normalizeGitHubRepoUrl(url: string | null | undefined): string | null {
  const valid = normalizeExternalUrl(url);
  if (!valid) return null;

  if (GITHUB_PROFILE_ONLY_PATTERN.test(valid)) {
    return null;
  }

  try {
    const parsed = new URL(valid);
    const hostname = parsed.hostname.toLowerCase();
    if (hostname !== 'github.com' && hostname !== 'www.github.com') {
      return valid;
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length < 2) {
      return null;
    }
    return valid.replace(/\/$/, '');
  } catch {
    return null;
  }
}

/**
 * Returns only verified, functional external URLs for a showcase project.
 */
export function getVerifiedProjectLinks(project: ShowcaseProject): VerifiedProjectLinks {
  const rawLive = project.links?.liveDemo ?? project.liveUrl;
  const rawGithub = project.links?.github ?? project.sourceUrl;

  return {
    liveDemo: normalizePublicLiveDemoUrl(rawLive),
    github: normalizeGitHubRepoUrl(rawGithub),
  };
}

/**
 * Returns 'live' ONLY when the project is marked live AND has a verified public Live Demo URL.
 */
export function getDeploymentBadgeState(project: ShowcaseProject): 'live' | 'pending' {
  const links = getVerifiedProjectLinks(project);
  if (project.deploymentStatus === 'live' && links.liveDemo) {
    return 'live';
  }
  return 'pending';
}

/**
 * Builds consistent metadata entries for a project case study,
 * automatically omitting empty, unverified, or placeholder fields.
 */
export function buildProjectMetadataRows(project: ShowcaseProject): ProjectMetadataRow[] {
  const links = getVerifiedProjectLinks(project);
  const rows: ProjectMetadataRow[] = [
    { label: 'Project Name', value: project.name },
    { label: 'Project Category', value: project.category },
  ];

  if (project.projectType) {
    rows.push({ label: 'Project Type', value: project.projectType });
  }

  if (project.role) {
    rows.push({ label: 'Project Role', value: project.role });
  }

  if (project.period) {
    rows.push({ label: 'Development Period', value: project.period });
  }

  if (project.status) {
    rows.push({ label: 'Project Status', value: project.status });
  }

  if (project.technologies.length > 0) {
    rows.push({ label: 'Tech Stack', value: project.technologies.join(' · ') });
  }

  if (links.liveDemo) {
    rows.push({
      label: 'Live Demo',
      value: links.liveDemo.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      href: links.liveDemo,
    });
  }

  if (links.github) {
    rows.push({
      label: 'Source Code',
      value: links.github.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      href: links.github,
    });
  }

  return rows;
}

export function getProcessStatusLabel(
  status?: 'completed' | 'in-progress' | 'pending'
): string {
  switch (status) {
    case 'completed':
      return 'Selesai';
    case 'in-progress':
      return 'Berlangsung';
    case 'pending':
      return 'Belum Dipublikasikan';
    default:
      return 'Terdokumentasi';
  }
}
