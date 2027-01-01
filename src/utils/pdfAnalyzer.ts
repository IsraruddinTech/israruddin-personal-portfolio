import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  buildPdfFileAnalysisReport,
  extractPdfFormatFromBytes,
  type PdfFileAnalysisReport,
} from './pdfViewer';

// Ensure Vite-bundled local PDF.js ES module worker is configured before parsing
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

const analysisCache = new Map<string, PdfFileAnalysisReport>();

/**
 * Dynamically fetches and inspects an authentic PDF file via PDF.js to read its
 * real technical file properties (format version, page count, orientation, dimensions,
 * aspect ratio, and filename). Never fabricates unavailable metadata.
 */
export async function analyzePdfDocument(
  documentUrl: string,
  signal?: AbortSignal
): Promise<PdfFileAnalysisReport> {
  const cached = analysisCache.get(documentUrl);
  if (cached) {
    return cached;
  }

  const response = await fetch(documentUrl, {
    signal,
    credentials: 'same-origin',
  });

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status} while inspecting PDF file metadata.`
    );
  }

  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const fileFormat = extractPdfFormatFromBytes(bytes);

  if (!fileFormat) {
    throw new Error('File does not contain a valid PDF binary header.');
  }

  const loadingTask = pdfjsLib.getDocument({ data: bytes });
  try {
    const doc = await loadingTask.promise;
    const firstPage = await doc.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1 });

    const report = buildPdfFileAnalysisReport({
      fileFormat,
      numPages: doc.numPages,
      pageWidthPt: viewport.width,
      pageHeightPt: viewport.height,
      documentUrl,
    });

    await doc.cleanup().catch(() => {});
    analysisCache.set(documentUrl, report);
    return report;
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}

/**
 * Stores a report already extracted by the live PDF.js viewer to avoid duplicate fetches.
 */
export function cachePdfAnalysisReport(
  documentUrl: string,
  report: PdfFileAnalysisReport
): void {
  analysisCache.set(documentUrl, report);
}
