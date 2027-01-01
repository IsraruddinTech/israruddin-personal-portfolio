import assert from 'node:assert/strict';
import test from 'node:test';
import { portfolioLocations } from '../data/locations';
import {
  appendDispatchLogEntries,
  buildBeaconTrailSegments,
  buildDispatchArrivalMessages,
  buildDispatchSelectionMessages,
  DEFAULT_BEACON_TRAIL_CONFIG,
  DISPATCH_LOG_MAX_ENTRIES,
  formatActualDispatchTimestamp,
  formatLiveCoordinateDisplay,
  formatVisitedProgressLabel,
  pruneBeaconTrail,
  pushBeaconTrailPoint,
  recordVisitedLocation,
  sanitizeVisitedLocationIds,
  type BeaconTrailPoint,
} from './operationTrace';

test('dispatch log keeps latest 3 entries with unique IDs and actual timestamps only when provided', () => {
  const realDate = new Date(2026, 4, 10, 9, 5, 7);
  assert.equal(formatActualDispatchTimestamp(realDate), '09:05:07');
  assert.equal(formatActualDispatchTimestamp(null), null);
  assert.equal(formatActualDispatchTimestamp(new Date('invalid')), null);

  let log = appendDispatchLogEntries(
    [],
    buildDispatchSelectionMessages({
      siteCode: 'SITE 04',
      isFirstDeploy: true,
      alreadyAtDestination: false,
    }),
    realDate
  );

  assert.equal(log.length, DISPATCH_LOG_MAX_ENTRIES);
  assert.equal(log[0].message, 'DISPATCH RECEIVED.');
  assert.equal(log[1].message, 'TARGET SITE ACQUIRED · SITE 04.');
  assert.equal(log[2].message, 'PATROL UNIT DEPLOYED.');
  assert.equal(log[0].timestamp, '09:05:07');

  // Arrival appends LOCATION IDENTIFIED + SITE 04 REACHED and trims strictly to latest 3
  const arrivalDate = new Date(2026, 4, 10, 9, 5, 12);
  log = appendDispatchLogEntries(
    log,
    buildDispatchArrivalMessages('SITE 04'),
    arrivalDate
  );

  assert.equal(log.length, 3);
  assert.equal(log[0].message, 'PATROL UNIT DEPLOYED.');
  assert.equal(log[1].message, 'LOCATION IDENTIFIED.');
  assert.equal(log[2].message, 'SITE 04 REACHED.');
  assert.equal(log[2].timestamp, '09:05:12');

  // Rapid same-millisecond updates still produce unique React keys
  const rapidA = appendDispatchLogEntries(
    log,
    buildDispatchSelectionMessages({
      siteCode: 'SITE 02',
      isFirstDeploy: false,
      alreadyAtDestination: false,
    }),
    arrivalDate
  );
  const rapidB = appendDispatchLogEntries(
    rapidA,
    buildDispatchSelectionMessages({
      siteCode: 'SITE 03',
      isFirstDeploy: false,
      alreadyAtDestination: false,
    }),
    arrivalDate
  );
  const allIds = new Set([...rapidA.map((e) => e.id), ...rapidB.map((e) => e.id)]);
  assert.equal(allIds.size, 6);
});

test('visited location stamps record only valid arrived sites without duplicates and format accurate progress', () => {
  const validIds = new Set(portfolioLocations.map((l) => l.id));

  // Unknown ID rejected
  const invalid = recordVisitedLocation([], 'fake-site', validIds);
  assert.equal(invalid.newlyVisited, false);
  assert.deepEqual(invalid.nextVisitedIds, []);

  // Valid arrival records cleanly
  const first = recordVisitedLocation([], 'smk-letris', validIds);
  assert.equal(first.newlyVisited, true);
  assert.deepEqual(first.nextVisitedIds, ['smk-letris']);

  // Duplicate arrival does not re-stamp or duplicate
  const dup = recordVisitedLocation(first.nextVisitedIds, 'smk-letris', validIds);
  assert.equal(dup.newlyVisited, false);
  assert.deepEqual(dup.nextVisitedIds, ['smk-letris']);

  const second = recordVisitedLocation(dup.nextVisitedIds, 'digital-hasanah-alamanda', validIds);
  assert.equal(second.newlyVisited, true);
  assert.equal(formatVisitedProgressLabel(second.nextVisitedIds.length, portfolioLocations.length), '2 / 4 VISITED');

  // Session restoration sanitizer strips invalid/duplicate entries
  const sanitized = sanitizeVisitedLocationIds(
    ['smk-letris', 'invalid-id', 'smk-letris', 123, 'uin-jakarta'],
    validIds
  );
  assert.deepEqual(sanitized, ['smk-letris', 'uin-jakarta']);
});

test('live coordinate formatter prints real lat/lng precision and rejects invalid coordinates', () => {
  assert.equal(
    formatLiveCoordinateDisplay(-6.3424123, 106.7318291, 5),
    '-6.34241, 106.73183'
  );
  assert.equal(formatLiveCoordinateDisplay(Number.NaN, 106.73), null);
  assert.equal(formatLiveCoordinateDisplay(95, 106.73), null);
  assert.equal(formatLiveCoordinateDisplay(-6.34, 185), null);
});

test('vehicle beacon trail bounds point count, increases opacity toward vehicle, and fades out completely after stop', () => {
  let trail: BeaconTrailPoint[] = [];
  const cfg = { ...DEFAULT_BEACON_TRAIL_CONFIG, maxPoints: 6, lifetimeMs: 1000, minStepDeg: 0.0001 };

  // Push 10 sequential points along a path
  for (let i = 0; i < 10; i += 1) {
    trail = pushBeaconTrailPoint(
      trail,
      -6.34 + i * 0.001,
      106.73 + i * 0.001,
      1000 + i * 80,
      cfg
    );
  }

  // Strictly bounded to maxPoints
  assert.equal(trail.length, 6);

  // Active segments increase smoothly in opacity from oldest tail to vehicle head
  const activeSegments = buildBeaconTrailSegments(trail, 1750, cfg.lifetimeMs);
  assert.equal(activeSegments.length, 5);
  assert.ok(activeSegments[activeSegments.length - 1].opacity > activeSegments[0].opacity);
  assert.ok(activeSegments[activeSegments.length - 1].weight > activeSegments[0].weight);

  // After vehicle stops and lifetime elapses, trail empties completely (never permanent)
  const prunedAfterStop = pruneBeaconTrail(trail, 3000, cfg.lifetimeMs);
  assert.equal(prunedAfterStop.length, 0);
  assert.equal(buildBeaconTrailSegments(trail, 3000, cfg.lifetimeMs).length, 0);
});
