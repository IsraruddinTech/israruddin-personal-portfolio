export const PDF_MIN_ZOOM = 0.5;
export const PDF_MAX_ZOOM = 2.5;
export const PDF_ZOOM_STEP = 0.25;
export const PDF_DEFAULT_ZOOM = 1;

const MAX_CANVAS_EDGE_PX = 4096;
const MAX_OUTPUT_SCALE = 2.5;
const PT_TO_MM = 25.4 / 72;

export interface PdfCanvasRenderDimensions {
  cssWidth: number;
  cssHeight: number;
  pixelWidth: number;
  pixelHeight: number;
  viewportScale: number;
  outputScale: number;
}

export type PdfPageOrientation = 'Landscape' | 'Portrait' | 'Square';

export interface PdfFileAnalysisReport {
  fileFormat: string | null;
  pageCount: number | null;
  orientation: PdfPageOrientation | null;
  dimensionsLabel: string | null;
  aspectRatioLabel: string | null;
  originalFilename: string | null;
}

/**
 * Safely clamps PDF zoom factor between 50% and 250%.
 */
export function clampPdfZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return PDF_DEFAULT_ZOOM;
  const clamped = Math.min(PDF_MAX_ZOOM, Math.max(PDF_MIN_ZOOM, zoom));
  return Math.round(clamped * 100) / 100;
}

/**
 * Safely clamps a 1-based page number to [1, max(1, totalPages)].
 */
export function clampPdfPage(page: number, totalPages: number): number {
  const safeTotal = Math.max(
    1,
    Math.floor(Number.isFinite(totalPages) ? totalPages : 1)
  );
  if (!Number.isFinite(page)) return 1;
  return Math.min(safeTotal, Math.max(1, Math.floor(page)));
}

/**
 * Computes the exact Fit-to-Width scale factor so a PDF page fills the viewport width
 * cleanly with zero horizontal overflow while preserving its original aspect ratio.
 */
export function computeFitWidthScale(
  pageWidth: number,
  containerClientWidth: number,
  horizontalChromePx = 96
): number {
  if (
    !Number.isFinite(pageWidth) ||
    !Number.isFinite(containerClientWidth) ||
    pageWidth <= 0 ||
    containerClientWidth <= 0
  ) {
    return 1;
  }

  const availWidth = Math.max(180, containerClientWidth - horizontalChromePx);
  const widthScale = availWidth / pageWidth;
  return Math.min(3, Math.max(0.2, widthScale));
}

/**
 * Computes a scale factor fitting inside both width and height (kept for callers needing strict box fit).
 */
export function computeFitScale(
  pageWidth: number,
  pageHeight: number,
  containerWidth: number,
  containerHeight: number,
  paddingPx = 32
): number {
  if (
    !Number.isFinite(pageWidth) ||
    !Number.isFinite(pageHeight) ||
    pageWidth <= 0 ||
    pageHeight <= 0
  ) {
    return 1;
  }

  const availWidth = Math.max(180, containerWidth - paddingPx * 2);
  const widthScale = availWidth / pageWidth;

  if (Number.isFinite(containerHeight) && containerHeight > paddingPx * 2 + 120) {
    const availHeight = Math.max(180, containerHeight - paddingPx * 2);
    const heightScale = availHeight / pageHeight;
    return Math.min(3, Math.max(0.2, Math.min(widthScale, heightScale)));
  }

  return Math.min(3, Math.max(0.2, widthScale));
}

/**
 * Computes exact CSS display dimensions and HiDPI backing-store pixel dimensions
 * for rendering a PDF.js page onto a <canvas> while capping max GPU edge size.
 */
export function computeCanvasRenderDimensions(
  pageWidth: number,
  pageHeight: number,
  fitScale: number,
  zoom: number,
  devicePixelRatio = 1
): PdfCanvasRenderDimensions {
  const safePageW = Math.max(1, pageWidth);
  const safePageH = Math.max(1, pageHeight);
  const safeFit = Math.max(0.2, Number.isFinite(fitScale) ? fitScale : 1);
  const safeZoom = clampPdfZoom(zoom);
  const viewportScale = safeFit * safeZoom;

  const cssWidth = Math.max(1, Math.floor(safePageW * viewportScale));
  const cssHeight = Math.max(1, Math.floor(safePageH * viewportScale));

  const rawOutputScale = Math.min(
    MAX_OUTPUT_SCALE,
    Math.max(1, Number.isFinite(devicePixelRatio) ? devicePixelRatio : 1)
  );

  // Cap backing canvas resolution safely so high zoom on HiDPI never exceeds browser canvas limits
  const maxDimensionScale = Math.min(
    MAX_CANVAS_EDGE_PX / cssWidth,
    MAX_CANVAS_EDGE_PX / cssHeight
  );
  const outputScale = Math.max(0.25, Math.min(rawOutputScale, maxDimensionScale));

  return {
    cssWidth,
    cssHeight,
    pixelWidth: Math.max(1, Math.floor(cssWidth * outputScale)),
    pixelHeight: Math.max(1, Math.floor(cssHeight * outputScale)),
    viewportScale,
    outputScale,
  };
}

/**
 * Validates that a downloaded binary buffer contains the official `%PDF-` header
 * within the first 1024 bytes (per PDF 1.7 spec), preventing HTML error pages
 * from being handed to PDF.js as corrupt documents.
 */
export function isValidPdfSignature(bytes: Uint8Array): boolean {
  return extractPdfFormatFromBytes(bytes) !== null;
}

/**
 * Extracts the exact PDF specification version (e.g. `PDF 1.4`, `PDF 1.7`) directly
 * from the binary `%PDF-x.y` header, or returns `null` if the bytes are not a valid PDF.
 */
export function extractPdfFormatFromBytes(bytes: Uint8Array): string | null {
  if (!bytes || bytes.length < 5) return null;
  const searchLimit = Math.min(bytes.length - 5, 1024);
  for (let i = 0; i <= searchLimit; i += 1) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      const versionSlice = bytes.subarray(i + 5, Math.min(bytes.length, i + 10));
      let version = '';
      for (let j = 0; j < versionSlice.length; j += 1) {
        const ch = versionSlice[j];
        if ((ch >= 0x30 && ch <= 0x39) || ch === 0x2e) {
          version += String.fromCharCode(ch);
        } else {
          break;
        }
      }
      return /^\d+\.\d+$/.test(version) ? `PDF ${version}` : 'PDF';
    }
  }
  return null;
}

/**
 * Determines exact document orientation from real PDF page dimensions in points.
 */
export function formatPdfOrientation(
  widthPt: number | null | undefined,
  heightPt: number | null | undefined
): PdfPageOrientation | null {
  if (
    typeof widthPt !== 'number' ||
    typeof heightPt !== 'number' ||
    !Number.isFinite(widthPt) ||
    !Number.isFinite(heightPt) ||
    widthPt <= 0 ||
    heightPt <= 0
  ) {
    return null;
  }

  const ratio = widthPt / heightPt;
  if (Math.abs(ratio - 1) <= 0.04) return 'Square';
  return ratio > 1 ? 'Landscape' : 'Portrait';
}

/**
 * Formats real PDF page dimensions from points (`1 pt = 25.4/72 mm`) without guessing.
 */
export function formatPdfDimensions(
  widthPt: number | null | undefined,
  heightPt: number | null | undefined
): string | null {
  if (
    typeof widthPt !== 'number' ||
    typeof heightPt !== 'number' ||
    !Number.isFinite(widthPt) ||
    !Number.isFinite(heightPt) ||
    widthPt <= 0 ||
    heightPt <= 0
  ) {
    return null;
  }

  const wMm = Math.round(widthPt * PT_TO_MM);
  const hMm = Math.round(heightPt * PT_TO_MM);
  return `${wMm} × ${hMm} mm (${Math.round(widthPt)} × ${Math.round(heightPt)} pt)`;
}

/**
 * Computes exact document aspect ratio from real PDF dimensions.
 */
export function formatPdfAspectRatio(
  widthPt: number | null | undefined,
  heightPt: number | null | undefined
): string | null {
  if (
    typeof widthPt !== 'number' ||
    typeof heightPt !== 'number' ||
    !Number.isFinite(widthPt) ||
    !Number.isFinite(heightPt) ||
    widthPt <= 0 ||
    heightPt <= 0
  ) {
    return null;
  }

  const ratio = widthPt / heightPt;
  const normalized = ratio >= 1 ? ratio : 1 / ratio;
  const formattedRatio = `${ratio.toFixed(2)} : 1`;

  if (Math.abs(normalized - Math.SQRT2) <= 0.03) {
    return `${formattedRatio} (ISO A-Series)`;
  }
  if (Math.abs(normalized - 16 / 9) <= 0.03) {
    return `${formattedRatio} (16:9)`;
  }
  if (Math.abs(normalized - 4 / 3) <= 0.03) {
    return `${formattedRatio} (4:3)`;
  }
  if (Math.abs(normalized - 1) <= 0.03) {
    return '1.00 : 1 (Square)';
  }
  return formattedRatio;
}

/**
 * Extracts a clean display filename from the PDF document URL (collapsing `.pdf.pdf` to `.pdf`).
 */
export function extractOriginalFilename(
  documentUrl: string | null | undefined
): string | null {
  if (!documentUrl) return null;
  const trimmed = documentUrl.trim();
  if (!trimmed) return null;
  const raw = trimmed.split('/').pop()?.split('?')[0]?.trim();
  if (!raw) return null;
  return raw.replace(/(\.pdf)+$/i, '.pdf');
}

/**
 * Builds an honest, dynamically computed technical PDF File Analysis Report.
 * Any missing or non-finite property remains strictly `null` (never fabricated).
 */
export function buildPdfFileAnalysisReport(input: {
  fileFormat?: string | null;
  numPages?: number | null;
  pageWidthPt?: number | null;
  pageHeightPt?: number | null;
  documentUrl?: string | null;
}): PdfFileAnalysisReport {
  const safePages =
    typeof input.numPages === 'number' &&
    Number.isFinite(input.numPages) &&
    input.numPages >= 1
      ? Math.floor(input.numPages)
      : null;

  const safeFormat = input.fileFormat?.trim() ? input.fileFormat.trim() : null;

  return {
    fileFormat: safeFormat,
    pageCount: safePages,
    orientation: formatPdfOrientation(input.pageWidthPt, input.pageHeightPt),
    dimensionsLabel: formatPdfDimensions(input.pageWidthPt, input.pageHeightPt),
    aspectRatioLabel: formatPdfAspectRatio(input.pageWidthPt, input.pageHeightPt),
    originalFilename: extractOriginalFilename(input.documentUrl),
  };
}

/**
 * Formats compact page indicator metadata for the minimal Forensic Lab toolbar.
 */
export function formatPdfPageIndicator(
  currentPage: number,
  totalPages: number
): string {
  const safeTotal = Math.max(
    1,
    Math.floor(Number.isFinite(totalPages) ? totalPages : 1)
  );
  const safeCurrent = clampPdfPage(currentPage, safeTotal);
  return `${safeCurrent} / ${safeTotal}`;
}

/**
 * Builds deterministic 1-based page array for rendering multi-page PDF stacks.
 */
export function getPdfPageNumbers(totalPages: number): number[] {
  const safeTotal = Math.max(
    0,
    Math.floor(Number.isFinite(totalPages) ? totalPages : 0)
  );
  return Array.from({ length: safeTotal }, (_, idx) => idx + 1);
}
