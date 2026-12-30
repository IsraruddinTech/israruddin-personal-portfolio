import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioData, projectLinks } from '../data/portfolio';
import {
  buildProjectMetadataRows,
  getDeploymentBadgeState,
  getProcessStatusLabel,
  getVerifiedProjectLinks,
  normalizeExternalUrl,
  normalizeGitHubRepoUrl,
  normalizePublicLiveDemoUrl,
} from './projectCaseStudy';

test('validates external URLs and rejects invalid or blank values', () => {
  assert.equal(normalizeExternalUrl(null), null);
  assert.equal(normalizeExternalUrl(''), null);
  assert.equal(normalizeExternalUrl('   '), null);
  assert.equal(normalizeExternalUrl('not-a-url'), null);
  assert.equal(normalizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(
    normalizeExternalUrl('https://momobites-platform.vercel.app'),
    'https://momobites-platform.vercel.app/'
  );
});

test('public live demo URL validator rejects localhost, HTTP, internal previews, git previews, and GitHub URLs', () => {
  assert.equal(normalizePublicLiveDemoUrl('http://localhost:3000'), null);
  assert.equal(normalizePublicLiveDemoUrl('https://127.0.0.1:3000'), null);
  assert.equal(normalizePublicLiveDemoUrl('http://momobites-platform.vercel.app'), null);
  assert.equal(
    normalizePublicLiveDemoUrl('https://github.com/IsraruddinTech/momobites-platform'),
    null
  );
  assert.equal(
    normalizePublicLiveDemoUrl('https://ais-dev-abc123.asia-southeast1.run.app'),
    null
  );
  assert.equal(
    normalizePublicLiveDemoUrl(
      'https://mangatoon-platform-git-fea-f22dd0-israjack53-gmailcoms-projects.vercel.app'
    ),
    null
  );
  assert.equal(
    normalizePublicLiveDemoUrl('https://momobites-platform.vercel.app'),
    'https://momobites-platform.vercel.app'
  );
});

test('rejects bare GitHub profile URLs as project repository links', () => {
  assert.equal(normalizeGitHubRepoUrl('https://github.com/IsraruddinTech'), null);
  assert.equal(normalizeGitHubRepoUrl('https://github.com/IsraruddinTech/'), null);
  assert.equal(
    normalizeGitHubRepoUrl('https://github.com/IsraruddinTech/codepath-platform'),
    'https://github.com/IsraruddinTech/codepath-platform'
  );
});

test('all four projects have distinct repository URLs, honest live demo status, and intact Phase 1 content', () => {
  assert.equal(portfolioData.projects.length, 4);
  assert.deepEqual(
    portfolioData.projects.map((p) => p.id),
    ['codepath', 'momobites', 'mangatoon', 'cigap']
  );

  // Verify centralized projectLinks matches each project
  assert.equal(projectLinks.codepath.github, 'https://github.com/IsraruddinTech/codepath-platform');
  assert.equal(projectLinks.codepath.liveDemo, 'https://codepath-platform-five.vercel.app');
  assert.equal(projectLinks.codepath.deploymentStatus, 'live');
  assert.equal(projectLinks.momobites.github, 'https://github.com/IsraruddinTech/momobites-platform');
  assert.equal(projectLinks.momobites.liveDemo, 'https://momobites-platform.vercel.app');
  assert.equal(projectLinks.momobites.deploymentStatus, 'live');
  assert.equal(projectLinks.mangatoon.github, 'https://github.com/IsraruddinTech/mangatoon-platform');
  assert.equal(projectLinks.mangatoon.liveDemo, 'https://mangatoon-platform.vercel.app');
  assert.equal(projectLinks.mangatoon.deploymentStatus, 'live');
  assert.equal(projectLinks.cigap.github, 'https://github.com/IsraruddinTech/lapor-warga-cigap-ciputat');
  assert.equal(projectLinks.cigap.liveDemo, 'https://lapor-warga-cigap-ciputat.vercel.app');
  assert.equal(projectLinks.cigap.deploymentStatus, 'live');

  const seenLive = new Set<string>();
  const seenGithub = new Set<string>();

  for (const project of portfolioData.projects) {
    assert.ok(project.description && project.description.length > 20);
    assert.ok(project.problem && project.problem.length > 20);
    assert.ok(project.solution && project.solution.length > 20);
    assert.ok(project.role && project.role.length > 3);
    assert.ok(project.responsibilities.length >= 3);
    assert.ok(project.contributions.length >= 2);
    assert.ok(project.technicalHighlights.length >= 4 && project.technicalHighlights.length <= 6);
    assert.ok(project.developmentProcess.length >= 5);

    const links = getVerifiedProjectLinks(project);
    assert.ok(links.github, `${project.name} should have a valid GitHub repository URL`);
    assert.equal(seenGithub.has(links.github!), false, 'GitHub URLs must be unique per project');
    seenGithub.add(links.github!);

    if (links.liveDemo) {
      assert.equal(seenLive.has(links.liveDemo), false, 'Live Demo URLs must be unique per project');
      seenLive.add(links.liveDemo);
      assert.equal(getDeploymentBadgeState(project), 'live');
    } else {
      assert.equal(getDeploymentBadgeState(project), 'pending');
    }

    const deploymentStep = project.developmentProcess.find((s) =>
      s.title.toLowerCase().includes('deployment')
    );
    if (!links.liveDemo && deploymentStep) {
      assert.notEqual(
        deploymentStep.status,
        'completed',
        `${project.name} must not mark Deployment as completed without a verified live URL`
      );
    }

    const rows = buildProjectMetadataRows(project);
    assert.ok(rows.some((r) => r.label === 'Project Name' && r.value === project.name));
    assert.ok(rows.some((r) => r.label === 'Project Category' && r.value === project.category));
    assert.ok(rows.every((r) => r.value.trim().length > 0));
  }

  const cigap = portfolioData.projects.find((p) => p.id === 'cigap')!;
  assert.equal(cigap.technologies.length, 0, 'CIGAP tech stack must remain untouched');
  assert.equal(cigap.screenshots.length, 2);

  const mangatoon = portfolioData.projects.find((p) => p.id === 'mangatoon')!;
  assert.equal(mangatoon.screenshots.length, 3);
});

test('formats development process statuses clearly in Indonesian', () => {
  assert.equal(getProcessStatusLabel('completed'), 'Selesai');
  assert.equal(getProcessStatusLabel('in-progress'), 'Berlangsung');
  assert.equal(getProcessStatusLabel('pending'), 'Belum Dipublikasikan');
});

test('omits active link data when project GitHub or Live Demo URL is empty', () => {
  const sampleWithoutLinks = {
    ...portfolioData.projects[0],
    links: { liveDemo: null, github: '' },
    liveUrl: null,
    sourceUrl: '   ',
  };

  const verified = getVerifiedProjectLinks(sampleWithoutLinks);
  assert.equal(verified.liveDemo, null);
  assert.equal(verified.github, null);
  assert.equal(getDeploymentBadgeState(sampleWithoutLinks), 'pending');

  const rows = buildProjectMetadataRows(sampleWithoutLinks);
  assert.equal(rows.some((r) => r.label === 'Live Demo'), false);
  assert.equal(rows.some((r) => r.label === 'Source Code'), false);
});
