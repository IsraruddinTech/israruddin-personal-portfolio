import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioLocations } from '../data/locations';
import { skillsList } from '../data/skills';
import { filterJourneyLocations, getFilteredSkills } from './portfolioFilters';

test('filters all 4 portfolio locations by education, work, internship, and all', () => {
  const all = filterJourneyLocations(portfolioLocations, 'all');
  assert.equal(all.length, 4);
  assert.deepEqual(
    all.map((l) => l.id),
    ['smk-letris', 'uin-jakarta', 'apotek-parakan', 'digital-hasanah-alamanda']
  );

  const edu = filterJourneyLocations(portfolioLocations, 'education');
  assert.equal(edu.length, 2);
  assert.equal(edu[0].name, 'SMK Letris Indonesia 2');
  assert.equal(edu[0].major, 'Rekayasa Perangkat Lunak (RPL)');
  assert.equal(edu[0].studyMajorBadge, 'REKAYASA PERANGKAT LUNAK (RPL)');
  assert.equal(edu[1].name, 'UIN Syarif Hidayatullah Jakarta');
  assert.equal(edu[1].major, 'Sistem Informasi');

  const work = filterJourneyLocations(portfolioLocations, 'work');
  assert.equal(work.length, 1);
  assert.equal(work[0].name, 'Apotek Parakan');
  assert.equal(work[0].additionalName, 'Apotek Inofarma Parakan');

  const intern = filterJourneyLocations(portfolioLocations, 'internship');
  assert.equal(intern.length, 1);
  assert.equal(intern[0].name, 'PT Digital Hasanah Indonesia');
  assert.ok(intern[0].address.includes('Alamanda Tower'));
  assert.equal(intern[0].address.toLowerCase().includes('cisauk'), false);
  assert.equal(intern[0].accuracy, 'verified');
  assert.ok(intern[0].companyMeta?.emails.includes('info@digitalhasanah.co.id'));
});

test('filters skills by category cleanly', () => {
  assert.equal(getFilteredSkills(skillsList, 'all').length, 18);
  assert.equal(getFilteredSkills(skillsList, 'database').length, 4);
  assert.equal(getFilteredSkills(skillsList, 'frontend').length, 6);

  const tools = getFilteredSkills(skillsList, 'tools');
  assert.equal(tools.length, 5);
  assert.deepEqual(
    tools.map((s) => s.name),
    ['Git', 'GitHub', 'Vercel', 'Figma', 'Postman']
  );
  assert.equal(
    skillsList.some((s) => s.name === 'Google AI Studio'),
    false
  );
  const postman = tools[4];
  assert.equal(postman.role, 'API requests, testing & debugging');
});
