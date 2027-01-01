import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioLocations } from '../data/locations';
import {
  buildCartoDarkMatterConfig,
  buildCoordinateAnnotation,
  buildYellowMapPinHtml,
  CARTO_DARK_MATTER_ATTRIBUTION,
  computeBridgeAnchorY,
  computeSpiderfyLayout,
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

test('computeSpiderfyLayout fans colliding Site 01 & Site 03 apart at low zoom and restores exact positions when zoomed in', () => {
  // Approximate projected pixel coordinates at zoom 12 (~21px apart between 01 and 03)
  const zoom12 = computeSpiderfyLayout(
    [
      { id: 'smk-letris', x: 116.6, y: 213.1 },
      { id: 'uin-jakarta', x: 233.2, y: 100.6 },
      { id: 'apotek-parakan', x: 100.0, y: 200.0 },
      { id: 'digital-hasanah-alamanda', x: 372.5, y: 54.3 },
    ],
    { collisionThresholdPx: 56, spiderRadiusPx: 36 }
  );

  const p01Low = zoom12.get('smk-letris')!;
  const p03Low = zoom12.get('apotek-parakan')!;
  const p02Low = zoom12.get('uin-jakarta')!;
  const p04Low = zoom12.get('digital-hasanah-alamanda')!;

  assert.equal(p01Low.isSpiderfied, true);
  assert.equal(p03Low.isSpiderfied, true);
  assert.equal(p02Low.isSpiderfied, false);
  assert.equal(p04Low.isSpiderfied, false);

  // Separated far enough for clear independent clicking (>= 70px)
  const separatedDist = Math.hypot(
    p01Low.displayX - p03Low.displayX,
    p01Low.displayY - p03Low.displayY
  );
  assert.ok(separatedDist >= 70, `expected >= 70px separation, got ${separatedDist}`);
  // Natural orientation preserved (Site 03 remains NW of Site 01)
  assert.ok(p03Low.displayX < p01Low.displayX);
  assert.ok(p03Low.displayY < p01Low.displayY);

  // At zoom 14 (~85px apart between 01 and 03), both snap cleanly to exact original coordinates
  const zoom14 = computeSpiderfyLayout(
    [
      { id: 'smk-letris', x: 166.4, y: 252.4 },
      { id: 'uin-jakarta', x: 632.8, y: 0 },
      { id: 'apotek-parakan', x: 100.0, y: 200.0 },
      { id: 'digital-hasanah-alamanda', x: 1190.0, y: -200.0 },
    ],
    { collisionThresholdPx: 56, spiderRadiusPx: 36 }
  );

  assert.equal(zoom14.get('smk-letris')?.isSpiderfied, false);
  assert.equal(zoom14.get('smk-letris')?.offsetX, 0);
  assert.equal(zoom14.get('smk-letris')?.offsetY, 0);
  assert.equal(zoom14.get('apotek-parakan')?.isSpiderfied, false);
  assert.equal(zoom14.get('apotek-parakan')?.offsetX, 0);
  assert.equal(zoom14.get('apotek-parakan')?.offsetY, 0);
});


