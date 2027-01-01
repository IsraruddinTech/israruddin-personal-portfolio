import {
  CERTIFICATE_CATEGORIES,
  type CertificateCategory,
  type CertificateCategoryMeta,
  type CertificateRecord,
} from '../data/certificates';

export type CertificateFilterValue = 'all' | CertificateCategory;

export type CertificateVerificationKind =
  | 'verifiable-credential'
  | 'file-only'
  | 'record-only';

export interface IndexedCertificate extends CertificateRecord {
  /** Local laboratory archive catalog code (e.g. CERT-07-001), strictly distinct from official certificateNumber */
  archiveCode: string;
}

export interface MagnifierPosition {
  xRatio: number;
  yRatio: number;
  xPx: number;
  yPx: number;
  lensLeftPx: number;
  lensTopPx: number;
  bgWidthPx: number;
  bgHeightPx: number;
  bgPosXPx: number;
  bgPosYPx: number;
}

export const MIN_LAB_ZOOM = 1;
export const MAX_LAB_ZOOM = 2.5;
export const LAB_ZOOM_STEP = 0.25;

const FEATURED_CATEGORY_PRIORITY: Record<CertificateCategory, number> = {
  internship: 1,
  'short-courses': 2,
};

/**
 * Formats an internal catalog reference (`CERT-07-001`), never presented as an official certificateNumber.
 */
export function formatCertificateArchiveCode(oneBasedIndex: number): string {
  const safeIdx = Math.max(1, Math.floor(oneBasedIndex));
  return `CERT-07-${String(safeIdx).padStart(3, '0')}`;
}

/**
 * Attaches deterministic internal archive codes to authentic e-certificates.
 */
export function indexCertificates(
  records: readonly CertificateRecord[]
): IndexedCertificate[] {
  return records.map((record, idx) => ({
    ...record,
    archiveCode: formatCertificateArchiveCode(idx + 1),
  }));
}

/**
 * Selects the single highest-priority featured certificate for the Examination Table:
 * 1. Explicit featuredPriority (lowest positive number wins)
 * 2. Internship certificate
 * 3. Short-course certificate
 */
export function selectFeaturedCertificate(
  records: readonly IndexedCertificate[]
): IndexedCertificate | null {
  if (records.length === 0) return null;

  const sorted = [...records].sort((a, b) => {
    const explicitA = a.featuredPriority ?? Number.POSITIVE_INFINITY;
    const explicitB = b.featuredPriority ?? Number.POSITIVE_INFINITY;
    if (explicitA !== explicitB) {
      return explicitA - explicitB;
    }
    return (
      FEATURED_CATEGORY_PRIORITY[a.category] -
      FEATURED_CATEGORY_PRIORITY[b.category]
    );
  });

  return sorted[0];
}

/**
 * Selects the featured certificate for a specific category filter ('all' or a category id).
 * Returns null honestly when no authentic certificates exist for the selected category.
 */
export function selectFeaturedCertificateForCategory(
  records: readonly IndexedCertificate[],
  filter: CertificateFilterValue
): IndexedCertificate | null {
  const scoped = filterCertificatesByCategory(records, filter);
  return selectFeaturedCertificate(scoped);
}

export function getCertificateCategoryMeta(
  category: CertificateCategory
): CertificateCategoryMeta {
  return (
    CERTIFICATE_CATEGORIES.find((item) => item.id === category) ??
    CERTIFICATE_CATEGORIES[0]
  );
}

/**
 * Computes honest per-category certificate counts strictly from real data.
 */
export function countCertificatesByCategory(
  records: readonly CertificateRecord[]
): Record<CertificateCategory, number> {
  const counts: Record<CertificateCategory, number> = {
    internship: 0,
    'short-courses': 0,
  };

  for (const record of records) {
    counts[record.category] += 1;
  }

  return counts;
}

/**
 * Returns ONLY categories that contain at least one authentic e-certificate.
 */
export function getPopulatedCertificateCategories(
  records: readonly CertificateRecord[]
): CertificateCategoryMeta[] {
  const counts = countCertificatesByCategory(records);
  return CERTIFICATE_CATEGORIES.filter((cat) => counts[cat.id] > 0);
}

export function filterCertificatesByCategory<T extends CertificateRecord>(
  records: readonly T[],
  filter: CertificateFilterValue
): T[] {
  if (filter === 'all') {
    return [...records];
  }
  return records.filter((record) => record.category === filter);
}

/**
 * Returns the authentic printed date or completion period label for a certificate, or null.
 */
export function getCertificateDateLabel(
  record: Pick<CertificateRecord, 'issueDate' | 'completionPeriod'>
): string | null {
  const issue = record.issueDate?.trim();
  if (issue) return issue;
  const period = record.completionPeriod?.trim();
  if (period) return period;
  return null;
}

/**
 * Returns a clean download filename (collapsing any accidental `.pdf.pdf` suffix).
 */
export function getSafeDownloadFilename(
  record: Pick<CertificateRecord, 'id' | 'documentUrl' | 'downloadFilename'>
): string {
  if (record.downloadFilename && record.downloadFilename.trim().length > 0) {
    return record.downloadFilename.trim();
  }
  const url = record.documentUrl?.trim();
  if (url) {
    const rawSegment = url.split('/').pop()?.split('?')[0] ?? `${record.id}.pdf`;
    return rawSegment.replace(/(\.pdf)+$/i, '.pdf');
  }
  return `${record.id}.pdf`;
}

/**
 * Clamps pointer coordinates inside the certificate frame and constrains the circular
 * Magnifying Glass lens box so it never extends past the document boundary.
 */
export function computeMagnifierPosition(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  lensSizePx = 0,
  zoomFactor = 2.1
): MagnifierPosition {
  const safeWidth = Math.max(1, rect.width);
  const safeHeight = Math.max(1, rect.height);
  const xPx = Math.min(safeWidth, Math.max(0, clientX - rect.left));
  const yPx = Math.min(safeHeight, Math.max(0, clientY - rect.top));

  const safeLens = Math.max(0, lensSizePx);
  const safeZoom = Math.max(1, zoomFactor);
  const maxLeft = Math.max(0, safeWidth - safeLens);
  const maxTop = Math.max(0, safeHeight - safeLens);
  const lensLeftPx = Math.min(maxLeft, Math.max(0, xPx - safeLens / 2));
  const lensTopPx = Math.min(maxTop, Math.max(0, yPx - safeLens / 2));

  const bgWidthPx = Math.round(safeWidth * safeZoom);
  const bgHeightPx = Math.round(safeHeight * safeZoom);
  const minBgPosX = Math.min(0, safeLens - bgWidthPx);
  const minBgPosY = Math.min(0, safeLens - bgHeightPx);
  const rawBgPosX = Math.round(safeLens / 2 - xPx * safeZoom);
  const rawBgPosY = Math.round(safeLens / 2 - yPx * safeZoom);
  const bgPosXPx = Math.min(0, Math.max(minBgPosX, rawBgPosX));
  const bgPosYPx = Math.min(0, Math.max(minBgPosY, rawBgPosY));

  return {
    xRatio: Math.round((xPx / safeWidth) * 1000) / 1000,
    yRatio: Math.round((yPx / safeHeight) * 1000) / 1000,
    xPx: Math.round(xPx),
    yPx: Math.round(yPx),
    lensLeftPx: Math.round(lensLeftPx),
    lensTopPx: Math.round(lensTopPx),
    bgWidthPx,
    bgHeightPx,
    bgPosXPx,
    bgPosYPx,
  };
}

/**
 * Computes an accurate, non-assumed document format/aspect metadata label
 * directly from actual natural image dimensions or PDF file type.
 */
export function formatDocumentAspectMetadata(options: {
  naturalWidth?: number | null;
  naturalHeight?: number | null;
  isPdf?: boolean;
}): string {
  const { naturalWidth, naturalHeight, isPdf } = options;

  if (
    typeof naturalWidth === 'number' &&
    typeof naturalHeight === 'number' &&
    Number.isFinite(naturalWidth) &&
    Number.isFinite(naturalHeight) &&
    naturalWidth > 0 &&
    naturalHeight > 0
  ) {
    const ratio = naturalWidth / naturalHeight;
    const orientation =
      Math.abs(ratio - 1) <= 0.06
        ? 'SQUARE'
        : ratio > 1
          ? 'LANDSCAPE'
          : 'PORTRAIT';
    const formatSuffix = isPdf ? 'PDF · ' : '';
    return `${formatSuffix}${orientation} · ${Math.round(
      naturalWidth
    )}×${Math.round(naturalHeight)} PX`;
  }

  if (isPdf) {
    return 'ORIGINAL PDF DOCUMENT';
  }

  return 'ORIGINAL DOCUMENT FORMAT';
}

export function clampLabZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return MIN_LAB_ZOOM;
  const clamped = Math.min(MAX_LAB_ZOOM, Math.max(MIN_LAB_ZOOM, zoom));
  return Math.round(clamped * 100) / 100;
}

export function normalizeDocumentAssetUrl(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return null;
    return trimmed;
  }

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

export function normalizeCredentialVerificationUrl(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.startsWith('ais-dev-') ||
      host.startsWith('ais-pre-')
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeCertificateNumber(
  certificateNumber: string | null | undefined
): string | null {
  if (!certificateNumber) return null;
  const trimmed = certificateNumber.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function getCertificateVerificationKind(
  record: CertificateRecord
): CertificateVerificationKind {
  if (normalizeCredentialVerificationUrl(record.credentialUrl)) {
    return 'verifiable-credential';
  }
  if (
    normalizeDocumentAssetUrl(record.documentUrl) ||
    normalizeDocumentAssetUrl(record.previewImage)
  ) {
    return 'file-only';
  }
  return 'record-only';
}

export function isPdfDocumentUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.pdf($|\?)/i.test(url.trim());
}
