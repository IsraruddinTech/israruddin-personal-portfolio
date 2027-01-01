import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useEffect, useMemo, useRef, useState } from 'react';
import { cachePdfAnalysisReport } from '../../utils/pdfAnalyzer';
import {
  buildPdfFileAnalysisReport,
  clampPdfPage,
  computeCanvasRenderDimensions,
  computeFitWidthScale,
  extractPdfFormatFromBytes,
  getPdfPageNumbers,
  type PdfFileAnalysisReport,
} from '../../utils/pdfViewer';
import { DocumentScanBeam } from './DocumentScanBeam';

// Configure Vite-bundled local PDF.js ES module worker (no external CDN, zero Chrome iframe plugin dependency)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export interface PdfDocumentMetrics {
  numPages: number;
  pageWidthPt: number;
  pageHeightPt: number;
  analysisReport: PdfFileAnalysisReport;
}

interface ForensicPdfViewerProps {
  documentUrl: string;
  title: string;
  downloadFilename: string;
  zoom: number;
  currentPage: number;
  navigationRequest: { page: number; nonce: number } | null;
  scanActive?: boolean;
  scanCycle?: number;
  reducedMotion?: boolean;
  canFallbackToOptical?: boolean;
  onSwitchToOptical?: () => void;
  onDocumentLoaded?: (metrics: PdfDocumentMetrics) => void;
  onVisiblePageChange?: (page: number) => void;
  onErrorStateChange?: (hasError: boolean) => void;
}

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  totalPages: number;
  containerClientWidth: number;
  zoom: number;
  scanActive: boolean;
  scanCycle: number;
  reducedMotion: boolean;
  onRenderError: (pageNumber: number, error: unknown) => void;
  registerPageRef: (pageNumber: number, el: HTMLDivElement | null) => void;
}

function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  totalPages,
  containerClientWidth,
  zoom,
  scanActive,
  scanCycle,
  reducedMotion,
  onRenderError,
  registerPageRef,
}: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);
  const [pageCssSize, setPageCssSize] = useState<{
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let activeRenderTask: RenderTask | null = null;

    async function renderPage() {
      const canvas = canvasRef.current;
      if (!canvas || containerClientWidth <= 0) return;

      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        // Exact horizontal chrome: container padding (32/48) + crop-mark frame (24) + ivory border (16/20) + safety buffer (12)
        const horizontalChromePx = containerClientWidth < 520 ? 84 : 104;
        const fitWidthScale = computeFitWidthScale(
          baseViewport.width,
          containerClientWidth,
          horizontalChromePx
        );

        const dpr =
          typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const dims = computeCanvasRenderDimensions(
          baseViewport.width,
          baseViewport.height,
          fitWidthScale,
          zoom,
          dpr
        );

        if (cancelled) return;
        setPageCssSize({ width: dims.cssWidth, height: dims.cssHeight });

        canvas.width = dims.pixelWidth;
        canvas.height = dims.pixelHeight;
        canvas.style.width = `${dims.cssWidth}px`;
        canvas.style.height = `${dims.cssHeight}px`;

        const renderViewport = page.getViewport({ scale: dims.viewportScale });
        const transform =
          dims.outputScale !== 1
            ? [dims.outputScale, 0, 0, dims.outputScale, 0, 0]
            : undefined;

        activeRenderTask = page.render({
          canvas,
          viewport: renderViewport,
          transform,
        });

        await activeRenderTask.promise;
        if (!cancelled) {
          setRendered(true);
        }
      } catch (err) {
        if (cancelled) return;
        const errName =
          err instanceof Error
            ? err.name
            : String((err as { name?: string })?.name ?? '');
        if (errName === 'RenderingCancelledException') {
          return;
        }
        console.error(
          `[ForensicPdfViewer] Failed to render page ${pageNumber}:`,
          err
        );
        onRenderError(pageNumber, err);
      }
    }

    setRendered(false);
    void renderPage();

    return () => {
      cancelled = true;
      if (activeRenderTask) {
        try {
          activeRenderTask.cancel();
        } catch {
          // Ignore cancel errors on unmount
        }
      }
    };
  }, [pdfDoc, pageNumber, containerClientWidth, zoom, onRenderError]);

  return (
    <div
      ref={(el) => registerPageRef(pageNumber, el)}
      data-page-number={pageNumber}
      data-testid={`pdfjs-page-wrapper-${pageNumber}`}
      className="relative mx-auto flex flex-col items-center shrink-0"
    >
      <div className="relative p-3">
        {/* Forensic Corner Alignment Crop Marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-4 w-4 border-t border-l border-[#E8C92A]/65"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 h-4 w-4 border-t border-r border-[#E8C92A]/65"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b border-l border-[#E8C92A]/65"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b border-r border-[#E8C92A]/65"
        />

        {/* Warm Ivory Document Sheet Frame — PDF rendered inside with zero color filters */}
        <div
          className="relative bg-[#E9E2D4] p-2 sm:p-2.5 shadow-[0_28px_70px_rgba(0,0,0,0.75)]"
          style={
            pageCssSize
              ? undefined
              : { minWidth: '220px', minHeight: '160px' }
          }
        >
          <div className="relative overflow-hidden">
            <canvas
              ref={canvasRef}
              data-testid={`pdfjs-page-canvas-${pageNumber}`}
              data-rendered={rendered ? 'true' : 'false'}
              aria-label={`Original PDF page ${pageNumber} of ${totalPages}`}
              className="block bg-white"
            />

            <DocumentScanBeam
              active={scanActive}
              cycle={scanCycle}
              reducedMotion={reducedMotion}
            />
          </div>

          {!rendered && (
            <div className="pointer-events-none absolute inset-2 sm:inset-2.5 flex items-center justify-center bg-[#151619]/85">
              <Loader2
                className="h-5 w-5 animate-spin text-[#E8C92A]"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </div>

      {totalPages > 1 && (
        <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#F3F0E8]/55 tabular-nums">
          PAGE {pageNumber} OF {totalPages}
        </span>
      )}
    </div>
  );
}

/**
 * Integrated PDF.js Canvas Renderer for the Forensic Lab Document Inspection Modal.
 * Defaults to Fit to Width (zero horizontal scrollbar at <=100% zoom, centered cleanly),
 * enables horizontal scrolling only when zoomed past viewport width, parses dynamic
 * PDF file metadata, and preserves original aspect ratios without Chrome iframe blocking.
 */
export function ForensicPdfViewer({
  documentUrl,
  title,
  downloadFilename,
  zoom,
  currentPage,
  navigationRequest,
  scanActive = false,
  scanCycle = 0,
  reducedMotion = false,
  canFallbackToOptical = false,
  onSwitchToOptical,
  onDocumentLoaded,
  onVisiblePageChange,
  onErrorStateChange,
}: ForensicPdfViewerProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const callbacksRef = useRef({
    onDocumentLoaded,
    onVisiblePageChange,
    onErrorStateChange,
  });
  callbacksRef.current = {
    onDocumentLoaded,
    onVisiblePageChange,
    onErrorStateChange,
  };

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [containerClientWidth, setContainerClientWidth] = useState(0);

  // Measure inner clientWidth (strictly excluding scrollbars) so Fit-to-Width never causes horizontal overflow
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.floor(el.clientWidth);
      if (nextWidth > 0) {
        setContainerClientWidth((prev) =>
          Math.abs(prev - nextWidth) < 2 ? prev : nextWidth
        );
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Fetch and parse the original PDF binary with PDF.js
  useEffect(() => {
    let active = true;
    const abortController = new AbortController();
    let loadedDocument: PDFDocumentProxy | null = null;
    let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;

    async function loadPdf() {
      setStatus('loading');
      setErrorMessage(null);
      setPdfDoc(null);
      setNumPages(0);
      callbacksRef.current.onErrorStateChange?.(false);

      try {
        const response = await fetch(documentUrl, {
          signal: abortController.signal,
          credentials: 'same-origin',
        });

        if (!response.ok) {
          throw new Error(
            `Server returned HTTP ${response.status} while fetching PDF.`
          );
        }

        const buffer = await response.arrayBuffer();
        if (!active) return;

        const bytes = new Uint8Array(buffer);
        const fileFormat = extractPdfFormatFromBytes(bytes);
        if (!fileFormat) {
          throw new Error(
            'The received file is not a valid PDF document (missing %PDF- signature).'
          );
        }

        loadingTask = pdfjsLib.getDocument({
          data: bytes,
        });

        const doc = await loadingTask.promise;
        if (!active) {
          void doc.cleanup();
          void loadingTask.destroy();
          return;
        }

        loadedDocument = doc;
        const firstPage = await doc.getPage(1);
        if (!active) return;
        const baseViewport = firstPage.getViewport({ scale: 1 });

        const analysisReport = buildPdfFileAnalysisReport({
          fileFormat,
          numPages: doc.numPages,
          pageWidthPt: baseViewport.width,
          pageHeightPt: baseViewport.height,
          documentUrl,
        });
        cachePdfAnalysisReport(documentUrl, analysisReport);

        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setStatus('ready');
        callbacksRef.current.onDocumentLoaded?.({
          numPages: doc.numPages,
          pageWidthPt: Math.round(baseViewport.width),
          pageHeightPt: Math.round(baseViewport.height),
          analysisReport,
        });
      } catch (err) {
        if (!active || abortController.signal.aborted) return;
        console.error(
          `[ForensicPdfViewer] Unable to load original PDF (${documentUrl}):`,
          err
        );
        const detail =
          err instanceof Error
            ? err.message
            : 'Unexpected error while parsing the original PDF file.';
        setErrorMessage(detail);
        setStatus('error');
        callbacksRef.current.onErrorStateChange?.(true);
      }
    }

    void loadPdf();

    return () => {
      active = false;
      abortController.abort();
      if (loadedDocument) {
        void loadedDocument.cleanup().catch(() => {});
      }
      if (loadingTask) {
        void loadingTask.destroy().catch(() => {});
      }
    };
  }, [documentUrl]);

  // Scroll smoothly to requested page when user clicks Previous / Next in toolbar
  useEffect(() => {
    if (!navigationRequest || numPages <= 0) return;
    const clamped = clampPdfPage(navigationRequest.page, numPages);
    const targetEl = pageRefs.current.get(clamped);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [navigationRequest, numPages]);

  // Sync active page indicator while vertically scrolling multi-page PDFs
  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root || numPages <= 1 || status !== 'ready') return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestPage = currentPage;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            const pageAttr = Number(
              (entry.target as HTMLElement).dataset.pageNumber
            );
            if (Number.isFinite(pageAttr) && pageAttr >= 1) {
              bestRatio = entry.intersectionRatio;
              bestPage = pageAttr;
            }
          }
        }
        if (bestRatio > 0 && bestPage !== currentPage) {
          callbacksRef.current.onVisiblePageChange?.(bestPage);
        }
      },
      {
        root,
        threshold: [0.35, 0.6, 0.85],
      }
    );

    for (const el of pageRefs.current.values()) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [numPages, status, currentPage]);

  const pageNumbers = useMemo(() => getPdfPageNumbers(numPages), [numPages]);

  const handlePageRenderError = useMemo(
    () => (pageNumber: number, error: unknown) => {
      const detail =
        error instanceof Error
          ? error.message
          : `Failed to render PDF page ${pageNumber}.`;
      setErrorMessage(detail);
      setStatus('error');
      callbacksRef.current.onErrorStateChange?.(true);
    },
    []
  );

  const registerPageRef = useMemo(
    () => (pageNumber: number, el: HTMLDivElement | null) => {
      if (el) {
        pageRefs.current.set(pageNumber, el);
      } else {
        pageRefs.current.delete(pageNumber);
      }
    },
    []
  );

  // Enable horizontal scroll strictly when zoomed past viewport width (>100% Fit-to-Width)
  const allowHorizontalScroll = zoom > 1.01;

  return (
    <div
      ref={scrollContainerRef}
      data-testid="pdfjs-viewer-container"
      data-pdf-status={status}
      data-pdf-pages={numPages}
      aria-label={`${title} — Original PDF Viewer`}
      className={`relative z-10 flex-1 w-full h-full min-h-[340px] sm:min-h-[460px] overflow-y-auto px-4 py-5 sm:px-6 sm:py-7 ${
        allowHorizontalScroll ? 'overflow-x-auto' : 'overflow-x-hidden'
      }`}
    >
      {status === 'loading' && (
        <div
          data-testid="modal-pdf-loading"
          className="flex h-full min-h-[300px] sm:min-h-[400px] w-full flex-col items-center justify-center gap-3 border border-[#F3F0E8]/12 bg-[#151619]/75 px-6 py-12 text-center"
        >
          <Loader2
            className="h-6 w-6 animate-spin text-[#E8C92A]"
            aria-hidden="true"
          />
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#F3F0E8]">
            Rendering Original PDF Document…
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3F0E8]/55">
            PDF.JS ENGINE · FIT TO WIDTH
          </p>
        </div>
      )}

      {status === 'error' && (
        <div
          data-testid="modal-pdf-error"
          role="alert"
          className="flex h-full min-h-[300px] sm:min-h-[400px] w-full flex-col items-center justify-center gap-4 border border-[#A34B3D]/55 bg-[#151619]/92 px-6 py-10 text-center"
        >
          <AlertTriangle
            className="h-8 w-8 text-[#D8796A]"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#F3F0E8]">
              Unable to Render Original PDF
            </p>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-[#F3F0E8]/72">
              {errorMessage ??
                'The PDF renderer encountered an issue loading this certificate file.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <a
              href={documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#E8C92A] px-3.5 py-2 font-mono text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#0C0D10] hover:bg-[#F3D84C] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Original PDF</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href={documentUrl}
              download={downloadFilename}
              className="inline-flex items-center gap-1.5 border border-[#F3F0E8]/24 px-3.5 py-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#F3F0E8] hover:border-[#E8C92A] hover:text-[#E8C92A] transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Original</span>
            </a>

            {canFallbackToOptical && onSwitchToOptical && (
              <button
                type="button"
                onClick={onSwitchToOptical}
                className="inline-flex items-center gap-1.5 border border-[#F3F0E8]/18 px-3.5 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#F3F0E8]/75 hover:border-[#F3F0E8]/45 hover:text-[#F3F0E8] transition-colors cursor-pointer"
              >
                Switch to Optical View
              </button>
            )}
          </div>
        </div>
      )}

      {status === 'ready' && pdfDoc && (
        <div
          data-testid="pdfjs-pages-stack"
          className="flex min-h-full w-full flex-col justify-center gap-6"
        >
          {pageNumbers.map((pageNumber) => (
            <PdfPageCanvas
              key={`${documentUrl}-p-${pageNumber}`}
              pdfDoc={pdfDoc}
              pageNumber={pageNumber}
              totalPages={numPages}
              containerClientWidth={containerClientWidth}
              zoom={zoom}
              scanActive={scanActive}
              scanCycle={scanCycle}
              reducedMotion={reducedMotion}
              onRenderError={handlePageRenderError}
              registerPageRef={registerPageRef}
            />
          ))}
        </div>
      )}
    </div>
  );
}
