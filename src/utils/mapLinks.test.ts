import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioLocations } from '../data/locations';
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsSearchUrl,
  formatCoordinates,
  getLocationMapsQuery,
  hasValidCoordinates,
} from './mapLinks';

test('builds properly encoded Google Maps search and directions URLs', () => {
  const address =
    'Alamanda Tower Lantai 2 Unit H1, Jl. TB. Simatupang No. 23–24, Cilandak Barat, Kecamatan Cilandak, Jakarta Selatan, DKI Jakarta 12430, Indonesia';
  const search = buildGoogleMapsSearchUrl(address);
  const dirs = buildGoogleMapsDirectionsUrl(address);

  assert.ok(search.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.ok(dirs.startsWith('https://www.google.com/maps/dir/?api=1&destination='));
  assert.ok(search.includes(encodeURIComponent('Alamanda Tower')));
  assert.ok(dirs.includes(encodeURIComponent('Cilandak Barat')));
});

test('rejects null, NaN, and 0,0 coordinates cleanly', () => {
  assert.equal(hasValidCoordinates(null, null), false);
  assert.equal(hasValidCoordinates(0, 0), false);
  assert.equal(hasValidCoordinates(Number.NaN, 106.7), false);
  assert.equal(hasValidCoordinates(-6.345418, 106.716058), true);
  assert.equal(formatCoordinates(0, 0), 'Coordinates unavailable');
  assert.equal(formatCoordinates(-6.306785, 106.756075), '-6.306785, 106.756075');
});

test('all 4 portfolioLocations have valid non-zero coordinates and Alamanda Tower internship metadata', () => {
  assert.equal(portfolioLocations.length, 4);
  for (const loc of portfolioLocations) {
    assert.equal(
      hasValidCoordinates(loc.latitude, loc.longitude),
      true,
      `Expected valid coordinates for ${loc.id}`
    );
    assert.ok(loc.address.length > 10);
    assert.ok(getLocationMapsQuery(loc).length > 10);
    assert.equal(loc.address.toLowerCase().includes('cisauk'), false);
  }

  const smk = portfolioLocations.find((l) => l.id === 'smk-letris')!;
  assert.equal(smk.latitude, -6.345418030945);
  assert.equal(smk.longitude, 106.716058328748);
  assert.equal(smk.accuracyBadge, 'VERIFIED COORDINATE');

  const uin = portfolioLocations.find((l) => l.id === 'uin-jakarta')!;
  assert.equal(uin.latitude, -6.306785);
  assert.equal(uin.longitude, 106.756075);
  assert.equal(uin.isCurrent, true);
  assert.equal(uin.accuracyBadge, 'VERIFIED COORDINATE');

  const apotek = portfolioLocations.find((l) => l.id === 'apotek-parakan')!;
  assert.equal(apotek.latitude, -6.3409271);
  assert.equal(apotek.longitude, 106.710356);
  assert.equal(apotek.accuracy, 'approximate');
  assert.equal(apotek.accuracyBadge, 'APPROXIMATE LOCATION');
  assert.ok(apotek.accuracyNote.includes('Jl. Parakan'));
  assert.ok(apotek.accuracyNote.includes('101e'));

  const internship = portfolioLocations.find((l) => l.id === 'digital-hasanah-alamanda')!;
  assert.ok(internship);
  assert.equal(internship.latitude, -6.2909);
  assert.equal(internship.longitude, 106.8039);
  assert.equal(internship.accuracy, 'verified');
  assert.equal(internship.accuracyBadge, 'VERIFIED BUILDING');
  assert.ok(internship.address.includes('Alamanda Tower Lantai 2 Unit H1'));
  assert.ok(internship.address.includes('Jakarta Selatan'));
  assert.ok(internship.companyMeta);
  assert.ok(internship.companyMeta.emails.includes('info@digitalhasanah.co.id'));
  assert.ok(internship.companyMeta.emails.includes('noc@digitalhasanah.co.id'));
  assert.equal(internship.companyMeta.phone, '+62 877 777 577 470');
});
