import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioLocations } from '../data/locations';
import {
  buildCartoDarkMatterConfig,
  buildCoordinateAnnotation,
  buildYellowMapPinHtml,
  CARTO_DARK_MATTER_ATTRIBUTION,
  computeBridgeAnchorY,
  getSiteClassification,
  resolveCartoBasemapKey,
  resolveSelectedLocation,
} from './traceMap';

test('maps all 4 original sites to consistent Field Operations classifications without altering data', () => {
  const labels = portfolioLocations.map((loc) => getSiteClassification(loc).fullLabel);
  assert.deepEqual(labels, [
    'SITE 01 — ORIGIN POINT',
    'SITE 02 — ACADEMIC BASE',
    'SITE 03 — OPERATIONAL SITE',
    'SITE 04 — INTERNSHIP SITE',
  ]);

  assert.deepEqual(
    portfolioLocations.map((loc) => loc.category),
    ['education', 'education', 'work', 'internship']
  );
});

test('resolveSelectedLocation preserves matching site, falls back to first ordered item, and handles empty list', () => {
  const selected = resolveSelectedLocation(portfolioLocations, 'apotek-parakan');
  assert.equal(selected?.id, 'apotek-parakan');

  const workOnly = portfolioLocations.filter((l) => l.category === 'work');
  const fallback = resolveSelectedLocation(workOnly, 'smk-letris');
  assert.equal(fallback?.id, 'apotek-parakan');

  const empty = resolveSelectedLocation([], 'smk-letris');
  assert.equal(empty, null);
});

test('computeBridgeAnchorY clamps marker anchor cleanly inside map viewport bounds', () => {
  assert.equal(computeBridgeAnchorY(220, 560), 220);
  assert.equal(computeBridgeAnchorY(-30, 560), 44);
  assert.equal(computeBridgeAnchorY(640, 560), 516);
  assert.equal(computeBridgeAnchorY(null, 560), null);
  assert.equal(computeBridgeAnchorY(Number.NaN, 560), null);
  assert.equal(computeBridgeAnchorY(100, 60), null);
});

test('buildCoordinateAnnotation formats exact stored coordinates without inventing values', () => {
  const dhi = portfolioLocations.find((l) => l.id === 'digital-hasanah-alamanda')!;
  const annotation = buildCoordinateAnnotation(dhi);
  assert.ok(annotation);
  assert.equal(annotation.siteCode, 'SITE 04');
  assert.equal(annotation.recordCode, 'REC-004');
  assert.equal(annotation.coordinatesLabel, '-6.290900, 106.803900');
  assert.equal(annotation.hasCoords, true);

  assert.equal(buildCoordinateAnnotation(null), null);
});

test('CARTO Dark Matter tile config rejects missing/placeholder keys and builds official CARTO URL when provided', () => {
  assert.equal(resolveCartoBasemapKey(undefined), null);
  assert.equal(resolveCartoBasemapKey(''), null);
  assert.equal(resolveCartoBasemapKey('   '), null);
  assert.equal(resolveCartoBasemapKey('YOUR_CARTO_KEY'), null);
  assert.equal(buildCartoDarkMatterConfig(''), null);

  const cfg = buildCartoDarkMatterConfig('carto_live_sample_123');
  assert.ok(cfg);
  assert.equal(
    cfg.url,
    'https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=carto_live_sample_123'
  );
  const parsed = new URL(cfg.url.replace('{z}/{x}/{y}', '13/6525/4239'));
  assert.deepEqual(parsed.searchParams.getAll('key'), ['carto_live_sample_123']);
  assert.equal(cfg.maxZoom, 20);
  assert.equal(cfg.attribution, CARTO_DARK_MATTER_ATTRIBUTION);
  assert.ok(cfg.attribution.includes('OpenStreetMap'));
  assert.ok(cfg.attribution.includes('CARTO'));
  assert.equal(cfg.url.includes('tile.openstreetmap.org'), false);
  assert.equal(cfg.url.toLowerCase().includes('voyager'), false);
});

test('buildYellowMapPinHtml renders consistent yellow SVG map pin silhouettes for all 4 locations', () => {
  for (const loc of portfolioLocations) {
    const html = buildYellowMapPinHtml(
      loc.id,
      loc.orderLabel,
      loc.id === 'smk-letris',
      loc.accuracy === 'approximate'
    );
    assert.ok(html.includes('data-pin-type="yellow-map-pin"'));
    assert.ok(html.includes('<svg class="trace-pin-svg"'));
    assert.ok(html.includes(`>${loc.orderLabel}</text>`));
    assert.equal(html.includes('is-active'), loc.id === 'smk-letris');
  }
});

