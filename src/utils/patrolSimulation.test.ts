import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioLocations } from '../data/locations';
import {
  buildCanonicalRouteLatLngs,
  buildPatrolVehicleHtml,
  buildPatrolWaypoints,
  buildPursuitRouteSlices,
  computeScreenHeadingDeg,
  createPursuitTransition,
  createSelectionTokenGuard,
  dedupeConsecutiveCoords,
  DEFAULT_PURSUIT_TIMING,
  easeInOutCubic,
  evaluatePursuitTransition,
  interpolateShortestAngle,
} from './patrolSimulation';

test('buildPatrolWaypoints and buildCanonicalRouteLatLngs preserve exact authentic coordinates and order', () => {
  const waypoints = buildPatrolWaypoints(portfolioLocations);
  assert.equal(waypoints.length, 4);
  assert.deepEqual(
    waypoints.map((w) => w.siteCode),
    ['SITE 01', 'SITE 02', 'SITE 03', 'SITE 04']
  );

  const canonical = buildCanonicalRouteLatLngs(portfolioLocations);
  assert.equal(canonical.length, 4);
  portfolioLocations.forEach((loc, idx) => {
    assert.deepEqual(canonical[idx], [loc.latitude, loc.longitude]);
  });
});

test('computeScreenHeadingDeg and interpolateShortestAngle produce accurate bearings and shortest turns', () => {
  assert.equal(Math.round(computeScreenHeadingDeg(-6.35, 106.7, -6.3, 106.7)), 0);
  assert.equal(Math.round(computeScreenHeadingDeg(-6.35, 106.7, -6.35, 106.8)), 90);
  assert.equal(Math.round(computeScreenHeadingDeg(-6.3, 106.7, -6.35, 106.7)), 180);
  assert.equal(Math.round(computeScreenHeadingDeg(-6.35, 106.8, -6.35, 106.7)), 270);

  assert.equal(Math.round(interpolateShortestAngle(350, 10, 0.5)), 0);
  assert.equal(Math.round(interpolateShortestAngle(10, 350, 0.5)), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
});

test('on-demand pursuit spawns at Site 01 on first click, travels chronologically, reverses cleanly, and never teleports on rapid retarget', () => {
  const waypoints = buildPatrolWaypoints(portfolioLocations);

  // 1. First click on SITE 01: spawns slightly offset along route and glides smoothly into SITE 01
  const firstSite01 = createPursuitTransition({
    waypoints,
    isFirstDeploy: true,
    currentProgress: 0,
    currentHeadingDeg: null,
    targetLocationId: 'smk-letris',
    timing: DEFAULT_PURSUIT_TIMING,
  })!;
  assert.equal(firstSite01.alreadyAtDestination, false);
  assert.ok(firstSite01.startProgress > 0);
  assert.equal(firstSite01.targetProgress, 0);

  const site01Arrived = evaluatePursuitTransition(
    waypoints,
    firstSite01,
    firstSite01.durationMs
  )!;
  assert.equal(site01Arrived.reached, true);
  assert.equal(site01Arrived.status, 'arrived');
  assert.equal(site01Arrived.currentLat, waypoints[0].lat);
  assert.equal(site01Arrived.currentLng, waypoints[0].lng);
  assert.equal(site01Arrived.statusDetail, 'SITE 01 REACHED.');

  // 2. First click on SITE 04: spawns at SITE 01 (progress 0) and travels through SITE 02 & SITE 03 -> SITE 04
  const firstSite04 = createPursuitTransition({
    waypoints,
    isFirstDeploy: true,
    currentProgress: 0,
    currentHeadingDeg: null,
    targetLocationId: 'digital-hasanah-alamanda',
    timing: DEFAULT_PURSUIT_TIMING,
  })!;
  assert.equal(firstSite04.startProgress, 0);
  assert.equal(firstSite04.targetProgress, 3);
  assert.equal(firstSite04.direction, 'forward');

  const midTo04 = evaluatePursuitTransition(
    waypoints,
    firstSite04,
    firstSite04.durationMs / 2
  )!;
  assert.equal(midTo04.status, 'moving');
  assert.equal(midTo04.statusHeadline, 'PATROL UNIT // DEPLOYED');
  assert.equal(midTo04.targetLabel, 'PURSUIT TARGET: SITE 04');
  assert.equal(midTo04.statusDetail, 'EN ROUTE TO SITE 04');
  assert.ok(midTo04.routeProgress > 1.2 && midTo04.routeProgress < 1.8);

  const arrived04 = evaluatePursuitTransition(
    waypoints,
    firstSite04,
    firstSite04.durationMs
  )!;
  assert.equal(arrived04.reached, true);
  assert.equal(arrived04.statusDetail, 'SITE 04 REACHED.');
  assert.equal(arrived04.currentLat, waypoints[3].lat);
  assert.equal(arrived04.currentLng, waypoints[3].lng);

  // 3. Click earlier site (SITE 02) after arriving at SITE 04: reverses smoothly from 3 -> 1 without resetting to Site 01
  const reverseTo02 = createPursuitTransition({
    waypoints,
    isFirstDeploy: false,
    currentProgress: arrived04.routeProgress,
    currentHeadingDeg: arrived04.headingDeg,
    targetLocationId: 'uin-jakarta',
    timing: DEFAULT_PURSUIT_TIMING,
  })!;
  assert.equal(reverseTo02.direction, 'reverse');
  assert.equal(reverseTo02.startProgress, 3);
  assert.equal(reverseTo02.targetProgress, 1);

  // 4. Rapid retarget mid-journey (at progress 1.65 -> user clicks SITE 03): departs from exact 1.65 (no teleport)
  const retargetTo03 = createPursuitTransition({
    waypoints,
    isFirstDeploy: false,
    currentProgress: 1.65,
    currentHeadingDeg: 220,
    targetLocationId: 'apotek-parakan',
    timing: DEFAULT_PURSUIT_TIMING,
  })!;
  assert.equal(retargetTo03.startProgress, 1.65);
  assert.equal(retargetTo03.targetProgress, 2);
  assert.equal(retargetTo03.direction, 'forward');

  // 5. Clicking already-reached destination returns alreadyAtDestination = true
  const sameSite = createPursuitTransition({
    waypoints,
    isFirstDeploy: false,
    currentProgress: 2,
    currentHeadingDeg: 180,
    targetLocationId: 'apotek-parakan',
    timing: DEFAULT_PURSUIT_TIMING,
  })!;
  assert.equal(sameSite.alreadyAtDestination, true);
  assert.equal(sameSite.durationMs, 0);
});

test('buildPursuitRouteSlices guarantees unbroken >=2-vertex polylines with exact join and zero duplicates across entire canonical route', () => {
  const waypoints = buildPatrolWaypoints(portfolioLocations);
  const progressSamples: number[] = [0, 0.0001, 0.5, 1, 1.5, 2, 2.5, 2.9999, 3];
  for (let p = 0; p <= 300; p += 5) {
    progressSamples.push(p / 100);
  }

  for (const progress of progressSamples) {
    const slice = buildPursuitRouteSlices(waypoints, progress);
    assert.ok(
      slice.completedCoords.length >= 2,
      `completedCoords must have >= 2 points at progress=${progress}`
    );
    assert.ok(
      slice.remainingCoords.length >= 2,
      `remainingCoords must have >= 2 points at progress=${progress}`
    );

    // Exact boundary join: no visual gap
    const completedEnd = slice.completedCoords[slice.completedCoords.length - 1];
    const remainingStart = slice.remainingCoords[0];
    assert.deepEqual(
      completedEnd,
      remainingStart,
      `gap detected between completed & remaining at progress=${progress}`
    );

    // Zero consecutive duplicate vertices
    assert.equal(
      dedupeConsecutiveCoords(slice.completedCoords).length,
      slice.completedCoords.length,
      `duplicate consecutive vertex in completedCoords at progress=${progress}`
    );
    assert.equal(
      dedupeConsecutiveCoords(slice.remainingCoords).length,
      slice.remainingCoords.length,
      `duplicate consecutive vertex in remainingCoords at progress=${progress}`
    );
  }
});

test('createSelectionTokenGuard invalidates superseded callbacks during rapid marker clicks', () => {
  const guard = createSelectionTokenGuard();
  const clicks = ['smk-letris', 'uin-jakarta', 'apotek-parakan', 'digital-hasanah-alamanda'];
  const tokens = clicks.map(() => guard.next());

  const applied: string[] = [];
  const resolveCallback = (idx: number) => {
    if (guard.isLatest(tokens[idx])) {
      applied.push(clicks[idx]);
    }
  };

  resolveCallback(0);
  resolveCallback(2);
  resolveCallback(1);
  resolveCallback(3);

  assert.deepEqual(applied, ['digital-hasanah-alamanda']);
  assert.equal(guard.current(), 4);
});

test('buildPatrolVehicleHtml renders active lightbar, subtle idle parked state, and spawn animation state', () => {
  const activeSpawnHtml = buildPatrolVehicleHtml(45.5, true, true);
  assert.ok(activeSpawnHtml.includes('data-testid="patrol-vehicle-marker"'));
  assert.ok(activeSpawnHtml.includes('is-siren-active'));
  assert.ok(activeSpawnHtml.includes('is-spawning'));
  assert.ok(activeSpawnHtml.includes('rotate(45.5deg)'));
  assert.ok(activeSpawnHtml.includes('patrol-led-red'));
  assert.ok(activeSpawnHtml.includes('patrol-led-blue'));

  const idleParkedHtml = buildPatrolVehicleHtml(180, false, false);
  assert.equal(idleParkedHtml.includes('is-siren-active'), false);
  assert.ok(idleParkedHtml.includes('is-idle-parked'));
  assert.ok(idleParkedHtml.includes('data-siren-active="false"'));
});
