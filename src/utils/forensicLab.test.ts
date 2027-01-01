import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CERTIFICATE_CATEGORIES,
  certificates,
} from '../data/certificates';
import {
  clampLabZoom,
  computeMagnifierPosition,
  countCertificatesByCategory,
  filterCertificatesByCategory,
  formatCertificateArchiveCode,
  formatDocumentAspectMetadata,
  getCertificateCategoryMeta,
  getCertificateDateLabel,
  getCertificateVerificationKind,
  getPopulatedCertificateCategories,
  getSafeDownloadFilename,
  indexCertificates,
  isPdfDocumentUrl,
  MAX_LAB_ZOOM,
  MIN_LAB_ZOOM,
  normalizeCertificateNumber,
  normalizeCredentialVerificationUrl,
  normalizeDocumentAssetUrl,
  selectFeaturedCertificate,
  selectFeaturedCertificateForCategory,
} from './forensicLab';

test('centralized certificate archive contains all 5 verified e-certificates with real files on disk', () => {
  assert.equal(certificates.length, 5);
  assert.equal(CERTIFICATE_CATEGORIES.length, 2);
  assert.deepEqual(
    CERTIFICATE_CATEGORIES.map((c) => c.id),
    ['internship', 'short-courses']
  );

  const counts = countCertificatesByCategory(certificates);
  assert.deepEqual(counts, {
    internship: 1,
    'short-courses': 4,
  });

  // Verify every single referenced original PDF and generated WebP preview exists in public/
  for (const cert of certificates) {
    assert.ok(cert.documentUrl, `Missing documentUrl for ${cert.id}`);
    assert.ok(cert.previewImage, `Missing previewImage for ${cert.id}`);

    const pdfPath = path.join(process.cwd(), 'public', cert.documentUrl);
    const previewPath = path.join(process.cwd(), 'public', cert.previewImage);
    assert.equal(
      fs.existsSync(pdfPath),
      true,
      `Original PDF missing on disk: ${pdfPath}`
    );
    assert.equal(
      fs.existsSync(previewPath),
      true,
      `Preview image missing on disk: ${previewPath}`
    );
    assert.equal(isPdfDocumentUrl(cert.documentUrl), true);
  }
});

test('verified metadata matches original certificates and never invents missing RevoU credentials', () => {
  const internship = certificates.find(
    (c) => c.id === 'pt-digital-hasanah-indonesia-internship-2024'
  );
  assert.ok(internship);
  assert.equal(internship.issuer, 'PT Digital Hasanah Indonesia');
  assert.equal(internship.completionPeriod, 'January 2024 – March 2024');
  assert.equal(internship.predicate, 'BAIK');
  assert.equal(internship.certificateNumber, '001/DHI-SERT/IV/2024');
  assert.equal(internship.credentialUrl, null);
  assert.equal(getCertificateDateLabel(internship), 'January 2024 – March 2024');
  assert.equal(
    getSafeDownloadFilename(internship),
    'pt-digital-hasanah-indonesia-internship-2024.pdf'
  );

  const revou = certificates.find(
    (c) => c.id === 'revou-intro-to-digital-marketing-2023'
  );
  assert.ok(revou);
  assert.equal(revou.issuer, 'RevoU');
  assert.equal(revou.issueDate, 'May 12, 2023');
  assert.equal(revou.certificateNumber, null);
  assert.equal(revou.credentialUrl, null);
  assert.equal(getCertificateVerificationKind(revou), 'file-only');

  const backend = certificates.find(
    (c) => c.id === 'myskill-introduction-to-backend-engineering-2023'
  );
  assert.equal(backend?.certificateNumber, '41688/WEB/LM/05/2023');
  assert.equal(backend?.issueDate, 'May 19, 2023');

  const dataAnalysis = certificates.find(
    (c) => c.id === 'myskill-introduction-to-data-analysis-2023'
  );
  assert.equal(dataAnalysis?.certificateNumber, '40318/DTA/LM/05/2023');
  assert.equal(dataAnalysis?.issueDate, 'May 16, 2023');

  const uiux = certificates.find(
    (c) => c.id === 'myskill-intro-to-ui-ux-design-2023'
  );
  assert.equal(uiux?.certificateNumber, '39508/UIX/LM/05/2023');
  assert.equal(uiux?.issueDate, 'May 11, 2023');
});

test('featured selection and category filtering prioritize PT Digital Hasanah Indonesia and switch cleanly', () => {
  assert.equal(selectFeaturedCertificate([]), null);

  const indexed = indexCertificates(certificates);
  assert.equal(indexed[0].archiveCode, 'CERT-07-001');
  assert.equal(indexed[4].archiveCode, 'CERT-07-005');

  assert.equal(
    selectFeaturedCertificate(indexed)?.id,
    'pt-digital-hasanah-indonesia-internship-2024'
  );
  assert.equal(
    selectFeaturedCertificateForCategory(indexed, 'all')?.id,
    'pt-digital-hasanah-indonesia-internship-2024'
  );
  assert.equal(
    selectFeaturedCertificateForCategory(indexed, 'internship')?.id,
    'pt-digital-hasanah-indonesia-internship-2024'
  );
  assert.equal(
    selectFeaturedCertificateForCategory(indexed, 'short-courses')?.id,
    'myskill-introduction-to-backend-engineering-2023'
  );

  assert.equal(filterCertificatesByCategory(indexed, 'all').length, 5);
  assert.equal(filterCertificatesByCategory(indexed, 'internship').length, 1);
  assert.equal(filterCertificatesByCategory(indexed, 'short-courses').length, 4);
  assert.equal(getPopulatedCertificateCategories(certificates).length, 2);
  assert.equal(getCertificateCategoryMeta('short-courses').code, '02');
  assert.equal(formatCertificateArchiveCode(5), 'CERT-07-005');
});

test('certificate validators, aspect ratio labels, bounded magnifier clamping, and zoom behave safely', () => {
  assert.equal(
    normalizeCertificateNumber('  001/DHI-SERT/IV/2024  '),
    '001/DHI-SERT/IV/2024'
  );
  assert.equal(normalizeCertificateNumber('   '), null);
  assert.equal(normalizeCertificateNumber(null), null);

  assert.equal(
    normalizeDocumentAssetUrl(
      '/assets/certificates/internship/pt-digital-hasanah-indonesia-internship-2024.pdf.pdf'
    ),
    '/assets/certificates/internship/pt-digital-hasanah-indonesia-internship-2024.pdf.pdf'
  );
  assert.equal(normalizeDocumentAssetUrl('//evil.example/cert.pdf'), null);
  assert.equal(normalizeDocumentAssetUrl('javascript:alert(1)'), null);

  assert.equal(
    normalizeCredentialVerificationUrl('https://verify.example.org/id/1'),
    'https://verify.example.org/id/1'
  );
  assert.equal(
    normalizeCredentialVerificationUrl('http://verify.example.org/id/1'),
    null
  );
  assert.equal(
    normalizeCredentialVerificationUrl('https://localhost:3000/cert'),
    null
  );

  assert.equal(
    formatDocumentAspectMetadata({
      naturalWidth: 2106,
      naturalHeight: 1489,
      isPdf: true,
    }),
    'PDF · LANDSCAPE · 2106×1489 PX'
  );
  assert.equal(
    formatDocumentAspectMetadata({ naturalWidth: 1000, naturalHeight: 1414 }),
    'PORTRAIT · 1000×1414 PX'
  );
  assert.equal(
    formatDocumentAspectMetadata({ naturalWidth: 1080, naturalHeight: 1080 }),
    'SQUARE · 1080×1080 PX'
  );
  assert.equal(
    formatDocumentAspectMetadata({ isPdf: true }),
    'ORIGINAL PDF DOCUMENT'
  );
  assert.equal(formatDocumentAspectMetadata({}), 'ORIGINAL DOCUMENT FORMAT');

  // Lens stays strictly inside the 400x300 document frame and computes true 2.1x optical magnification
  const clamped = computeMagnifierPosition(
    600,
    90,
    { left: 100, top: 100, width: 400, height: 300 },
    124,
    2.1
  );
  assert.deepEqual(clamped, {
    xRatio: 1,
    yRatio: 0,
    xPx: 400,
    yPx: 0,
    lensLeftPx: 276,
    lensTopPx: 0,
    bgWidthPx: 840,
    bgHeightPx: 630,
    bgPosXPx: -716,
    bgPosYPx: 0,
  });

  const centered = computeMagnifierPosition(
    300,
    250,
    { left: 100, top: 100, width: 400, height: 300 },
    124,
    2.0
  );
  assert.equal(centered.bgWidthPx, 800);
  assert.equal(centered.bgHeightPx, 600);
  assert.equal(centered.bgPosXPx, -338); // 62 - 200*2
  assert.equal(centered.bgPosYPx, -238); // 62 - 150*2

  assert.equal(clampLabZoom(0.4), MIN_LAB_ZOOM);
  assert.equal(clampLabZoom(5), MAX_LAB_ZOOM);
});
