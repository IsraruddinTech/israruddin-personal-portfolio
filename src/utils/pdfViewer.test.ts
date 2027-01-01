import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { certificates } from '../data/certificates';
import {
  buildPdfFileAnalysisReport,
  clampPdfPage,
  clampPdfZoom,
  computeCanvasRenderDimensions,
  computeFitScale,
  computeFitWidthScale,
  extractOriginalFilename,
  extractPdfFormatFromBytes,
  formatPdfAspectRatio,
  formatPdfDimensions,
  formatPdfOrientation,
  formatPdfPageIndicator,
  getPdfPageNumbers,
  isValidPdfSignature,
  PDF_DEFAULT_ZOOM,
  PDF_MAX_ZOOM,
  PDF_MIN_ZOOM,
} from './pdfViewer';

test('PDF zoom and page clamping handle boundaries and non-finite inputs safely', () => {
  assert.equal(clampPdfZoom(0.1), PDF_MIN_ZOOM);
  assert.equal(clampPdfZoom(4.5), PDF_MAX_ZOOM);
  assert.equal(clampPdfZoom(Number.NaN), PDF_DEFAULT_ZOOM);
  assert.equal(clampPdfZoom(1.25), 1.25);

  assert.equal(clampPdfPage(0, 5), 1);
  assert.equal(clampPdfPage(8, 5), 5);
  assert.equal(clampPdfPage(3, 5), 3);
  assert.equal(clampPdfPage(2, 0), 1);
  assert.equal(formatPdfPageIndicator(2, 5), '2 / 5');
  assert.deepEqual(getPdfPageNumbers(3), [1, 2, 3]);
  assert.deepEqual(getPdfPageNumbers(0), []);
});

test('computeFitWidthScale prevents horizontal overflow at 100% zoom and preserves aspect ratio', () => {
  // Desktop PDF viewport inner clientWidth = 680px, chrome = 104px -> available canvas width = 576px
  const fitWidth = computeFitWidthScale(842, 680, 104);
  const dims100 = computeCanvasRenderDimensions(842, 595, fitWidth, 1, 2);
  assert.ok(
    dims100.cssWidth <= 680 - 104,
    `Canvas width ${dims100.cssWidth} exceeded available width ${680 - 104}`
  );

  const ratioOriginal = 842 / 595;
  const ratioRendered = dims100.cssWidth / dims100.cssHeight;
  assert.ok(
    Math.abs(ratioOriginal - ratioRendered) < 0.02,
    `Aspect ratio drifted: ${ratioOriginal} vs ${ratioRendered}`
  );

  // Also test computeFitScale & GPU 4096px edge cap
  const scale = computeFitScale(842, 595, 700, 520, 28);
  assert.ok(scale > 0.7 && scale < 0.85, `Unexpected fit scale: ${scale}`);

  const huge = computeCanvasRenderDimensions(2400, 1600, 1.2, 2.5, 3);
  assert.ok(huge.pixelWidth <= 4096);
  assert.ok(huge.pixelHeight <= 4096);
});

test('extractPdfFormatFromBytes and isValidPdfSignature accept all 5 original certificate PDFs and reject HTML', () => {
  const htmlFallback = new TextEncoder().encode(
    '<!doctype html><html><body>Not Found</body></html>'
  );
  assert.equal(isValidPdfSignature(htmlFallback), false);
  assert.equal(extractPdfFormatFromBytes(htmlFallback), null);
  assert.equal(isValidPdfSignature(new Uint8Array([0x25, 0x50])), false);

  for (const cert of certificates) {
    assert.ok(cert.documentUrl, `Missing documentUrl for ${cert.id}`);
    const fullPath = path.join(process.cwd(), 'public', cert.documentUrl);
    const bytes = new Uint8Array(fs.readFileSync(fullPath).subarray(0, 1024));
    assert.equal(
      isValidPdfSignature(bytes),
      true,
      `Invalid %PDF- signature in ${cert.documentUrl}`
    );
    const format = extractPdfFormatFromBytes(bytes);
    assert.ok(
      format && format.startsWith('PDF'),
      `Expected PDF format string for ${cert.id}, got ${format}`
    );
  }
});

test('buildPdfFileAnalysisReport formats dynamic PDF metadata accurately and handles empty fields safely', () => {
  // Real A4 landscape PDF properties
  const a4Report = buildPdfFileAnalysisReport({
    fileFormat: 'PDF 1.4',
    numPages: 1,
    pageWidthPt: 841.89,
    pageHeightPt: 595.28,
    documentUrl:
      '/assets/certificates/internship/pt-digital-hasanah-indonesia-internship-2024.pdf.pdf',
  });
  assert.deepEqual(a4Report, {
    fileFormat: 'PDF 1.4',
    pageCount: 1,
    orientation: 'Landscape',
    dimensionsLabel: '297 × 210 mm (842 × 595 pt)',
    aspectRatioLabel: '1.41 : 1 (ISO A-Series)',
    originalFilename: 'pt-digital-hasanah-indonesia-internship-2024.pdf',
  });

  // Real 16:9 MySkill PDF properties
  assert.equal(formatPdfAspectRatio(960, 540), '1.78 : 1 (16:9)');
  assert.equal(formatPdfOrientation(595, 842), 'Portrait');
  assert.equal(formatPdfOrientation(600, 600), 'Square');
  assert.equal(
    extractOriginalFilename('/assets/certificates/short-courses/revou.pdf.pdf'),
    'revou.pdf'
  );

  // Missing / empty metadata never fabricates values
  const emptyReport = buildPdfFileAnalysisReport({});
  assert.deepEqual(emptyReport, {
    fileFormat: null,
    pageCount: null,
    orientation: null,
    dimensionsLabel: null,
    aspectRatioLabel: null,
    originalFilename: null,
  });
  assert.equal(formatPdfDimensions(0, 500), null);
  assert.equal(formatPdfAspectRatio(Number.NaN, 500), null);
});
