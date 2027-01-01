import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Maximize,
  Maximize2,
  Minimize,
  ScanLine,
  Search,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  clampLabZoom,
  computeMagnifierPosition,
  formatDocumentAspectMetadata,
  getCertificateCategoryMeta,
  getCertificateVerificationKind,
  getSafeDownloadFilename,
  isPdfDocumentUrl,
  LAB_ZOOM_STEP,
  MAX_LAB_ZOOM,
  MIN_LAB_ZOOM,
  normalizeCertificateNumber,
  normalizeCredentialVerificationUrl,
  normalizeDocumentAssetUrl,
  type IndexedCertificate,
  type MagnifierPosition,
} from '../../utils/forensicLab';
import { analyzePdfDocument } from '../../utils/pdfAnalyzer';
import {
  clampPdfPage,
  clampPdfZoom,
  formatPdfPageIndicator,
  PDF_DEFAULT_ZOOM,
  PDF_MAX_ZOOM,
  PDF_MIN_ZOOM,
  PDF_ZOOM_STEP,
  type PdfFileAnalysisReport,
} from '../../utils/pdfViewer';
import { DocumentScanBeam } from './DocumentScanBeam';
import { FileAnalysisReportPanel } from './FileAnalysisReportPanel';
import {
  ForensicPdfViewer,
  type PdfDocumentMetrics,
} from './ForensicPdfViewer';

interface ForensicInspectionModalProps {
  certificate: IndexedCertificate | null;
  onClose: () => void;
}

type ModalViewerMode = 'preview' | 'pdf';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

// ~17% smaller circular optical lens with crisp forensic yellow rim
const MODAL_LENS_SIZE = 120;
const MODAL_LENS_ZOOM = 2.15;
const DOCUMENT_SCAN_DURATION_MS = 850;

/**
 * Full-screen Document Inspection Mode for Section 07 — Forensic Lab.
 * Supports two integrated viewing modes:
 * - Optical View: high-resolution preview image with bounded Magnifier, Document Scan & Zoom.
 * - Original PDF: native PDF.js canvas renderer defaulting to Fit to Width (zero unnecessary
 *   horizontal scrollbar), supporting multi-page navigation, vertical scroll, zoom in/out,
 *   fit to width, full-screen, Document Scan + dynamic File Analysis Report, open & download.
 */
export function ForensicInspectionModal({
  certificate,
  onClose,
}: ForensicInspectionModalProps) {
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const scanAbortRef = useRef<AbortController | null>(null);

  const [zoom, setZoom] = useState(MIN_LAB_ZOOM);
  const [pdfZoom, setPdfZoom] = useState(PDF_DEFAULT_ZOOM);
  const [pdfPage, setPdfPage] = useState(1);
  const [pdfTotalPages, setPdfTotalPages] = useState(0);
  const [pdfNavRequest, setPdfNavRequest] = useState<{
    page: number;
    nonce: number;
  } | null>(null);
  const [pdfMetrics, setPdfMetrics] = useState<PdfDocumentMetrics | null>(null);
  const [pdfHasError, setPdfHasError] = useState(false);

  // Document Scan & dynamic PDF.js File Analysis Report state
  const [scanActive, setScanActive] = useState(false);
  const [scanCycle, setScanCycle] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisReport, setAnalysisReport] =
    useState<PdfFileAnalysisReport | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [lensEnabled, setLensEnabled] = useState(false);
  const [lensPos, setLensPos] = useState<MagnifierPosition | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewerMode, setViewerMode] = useState<ModalViewerMode>('preview');
  const [previewFailed, setPreviewFailed] = useState(false);
  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const categoryMeta = certificate
    ? getCertificateCategoryMeta(certificate.category)
    : null;
  const previewImageUrl = certificate
    ? normalizeDocumentAssetUrl(certificate.previewImage)
    : null;
  const originalDocumentUrl = certificate
    ? normalizeDocumentAssetUrl(certificate.documentUrl) ?? previewImageUrl
    : null;
  const verificationUrl = certificate
    ? normalizeCredentialVerificationUrl(certificate.credentialUrl)
    : null;
  const officialCertificateNumber = certificate
    ? normalizeCertificateNumber(certificate.certificateNumber)
    : null;
  const verificationKind = certificate
    ? getCertificateVerificationKind(certificate)
    : null;
  const documentIsPdf = isPdfDocumentUrl(originalDocumentUrl);
  const downloadFilename = certificate
    ? getSafeDownloadFilename(certificate)
    : 'certificate.pdf';

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
      }
      scanAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!certificate) return;
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    scanAbortRef.current?.abort();
    scanAbortRef.current = null;

    setZoom(MIN_LAB_ZOOM);
    setPdfZoom(PDF_DEFAULT_ZOOM);
    setPdfPage(1);
    setPdfTotalPages(0);
    setPdfNavRequest(null);
    setPdfMetrics(null);
    setPdfHasError(false);
    setScanActive(false);
    setReportOpen(false);
    setAnalysisLoading(false);
    setAnalysisReport(null);
    setAnalysisError(null);
    setLensEnabled(false);
    setLensPos(null);
    setIsFullscreen(false);
    setPreviewFailed(false);
    setNaturalSize(null);
    setViewerMode(previewImageUrl ? 'preview' : 'pdf');
  }, [certificate?.id, previewImageUrl]);

  useEffect(() => {
    if (!certificate) return;

    previousActiveRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === '+' || event.key === '=') {
        if (viewerMode === 'pdf') {
          setPdfZoom((z) => clampPdfZoom(z + PDF_ZOOM_STEP));
        } else {
          setZoom((z) => clampLabZoom(z + LAB_ZOOM_STEP));
        }
        return;
      }
      if (event.key === '-') {
        if (viewerMode === 'pdf') {
          setPdfZoom((z) => clampPdfZoom(z - PDF_ZOOM_STEP));
        } else {
          setZoom((z) => clampLabZoom(z - LAB_ZOOM_STEP));
        }
        return;
      }
      if (event.key === '0') {
        if (viewerMode === 'pdf') {
          setPdfZoom(PDF_DEFAULT_ZOOM);
        } else {
          setZoom(MIN_LAB_ZOOM);
        }
        return;
      }

      if (event.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;

      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      previousActiveRef.current?.focus();
    };
  }, [certificate, onClose, viewerMode]);

  const canShowPreviewImage = Boolean(previewImageUrl && !previewFailed);
  const isPdfMode =
    viewerMode === 'pdf' && documentIsPdf && Boolean(originalDocumentUrl);
  const activeZoom = isPdfMode ? pdfZoom : zoom;
  const activeMinZoom = isPdfMode ? PDF_MIN_ZOOM : MIN_LAB_ZOOM;
  const activeMaxZoom = isPdfMode ? PDF_MAX_ZOOM : MAX_LAB_ZOOM;

  const dynamicFormatLabel =
    isPdfMode && pdfMetrics
      ? `PDF.JS · ${pdfMetrics.numPages} ${
          pdfMetrics.numPages === 1 ? 'PAGE' : 'PAGES'
        } · ${
          pdfMetrics.pageWidthPt >= pdfMetrics.pageHeightPt
            ? 'LANDSCAPE'
            : 'PORTRAIT'
        }`
      : formatDocumentAspectMetadata({
          naturalWidth: naturalSize?.width ?? null,
          naturalHeight: naturalSize?.height ?? null,
          isPdf: documentIsPdf,
        });

  const handleDocumentScan = () => {
    if (!originalDocumentUrl || !documentIsPdf) return;

    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
    }
    scanAbortRef.current?.abort();

    const controller = new AbortController();
    scanAbortRef.current = controller;

    setScanActive(true);
    setScanCycle((c) => c + 1);
    setAnalysisError(null);

    const existingReport = pdfMetrics?.analysisReport ?? analysisReport;
    const scanWait = new Promise<void>((resolve) => {
      const delay = reducedMotion ? 120 : DOCUMENT_SCAN_DURATION_MS;
      scanTimerRef.current = window.setTimeout(() => {
        scanTimerRef.current = null;
        resolve();
      }, delay);
    });

    if (existingReport) {
      setAnalysisLoading(false);
      void scanWait.then(() => {
        if (controller.signal.aborted) return;
        setScanActive(false);
        setAnalysisReport(existingReport);
        setReportOpen(true);
      });
      return;
    }

    setAnalysisLoading(true);
    void Promise.allSettled([
      scanWait,
      analyzePdfDocument(originalDocumentUrl, controller.signal),
    ]).then(([, analysisResult]) => {
      if (controller.signal.aborted) return;
      setScanActive(false);
      setAnalysisLoading(false);

      if (analysisResult.status === 'fulfilled') {
        setAnalysisReport(analysisResult.value);
        setAnalysisError(null);
      } else {
        console.error(
          '[ForensicInspectionModal] Document Scan analysis failed:',
          analysisResult.reason
        );
        setAnalysisReport(null);
        setAnalysisError(
          analysisResult.reason instanceof Error
            ? analysisResult.reason.message
            : 'Unable to read technical PDF properties from this file.'
        );
      }
      setReportOpen(true);
    });
  };

  const handleZoomOut = () => {
    if (isPdfMode) {
      setPdfZoom((z) => clampPdfZoom(z - PDF_ZOOM_STEP));
    } else {
      setZoom((z) => clampLabZoom(z - LAB_ZOOM_STEP));
    }
  };

  const handleZoomIn = () => {
    if (isPdfMode) {
      setPdfZoom((z) => clampPdfZoom(z + PDF_ZOOM_STEP));
    } else {
      setZoom((z) => clampLabZoom(z + LAB_ZOOM_STEP));
    }
  };

  const handleFitScreen = () => {
    if (isPdfMode) {
      setPdfZoom(PDF_DEFAULT_ZOOM);
    } else {
      setZoom(MIN_LAB_ZOOM);
    }
  };

  const handleNavigatePdfPage = (delta: number) => {
    if (pdfTotalPages <= 0) return;
    setPdfPage((prev) => {
      const next = clampPdfPage(prev + delta, pdfTotalPages);
      setPdfNavRequest((req) => ({ page: next, nonce: (req?.nonce ?? 0) + 1 }));
      return next;
    });
  };

  const handleImageMouseMove = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (!lensEnabled || !canShowPreviewImage || viewerMode !== 'preview') return;
    const rect = event.currentTarget.getBoundingClientRect();
    setLensPos(
      computeMagnifierPosition(
        event.clientX,
        event.clientY,
        rect,
        MODAL_LENS_SIZE,
        MODAL_LENS_ZOOM
      )
    );
  };

  return (
    <AnimatePresence>
      {certificate && categoryMeta && (
        <motion.div
          key="forensic-cert-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forensic-cert-modal-title"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-[#07080A]/94 backdrop-blur-md ${
            isFullscreen ? 'p-0' : 'p-0 sm:p-5 lg:p-8'
          }`}
        >
          <motion.div
            ref={dialogRef}
            key="forensic-cert-panel"
            data-testid="forensic-inspection-modal"
            initial={
              reducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 10,
              scale: 0.985,
              transition: { duration: 0.14 },
            }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={`relative flex flex-col overflow-hidden bg-[#151619] text-[#F3F0E8] shadow-[0_48px_120px_rgba(0,0,0,0.9)] transition-[max-width,height] duration-200 ${
              isFullscreen
                ? 'h-dvh w-screen max-w-none'
                : 'h-dvh sm:h-auto sm:max-h-[92vh] w-full max-w-6xl sm:ring-1 sm:ring-[#F3F0E8]/14'
            }`}
          >
            {/* Top Viewer Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[#F3F0E8]/10 bg-[#0C0D10] px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-3 min-w-0 font-mono">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8C92A]">
                  DOCUMENT EXAMINATION UNIT
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline text-[#F3F0E8]/25"
                >
                  /
                </span>
                <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#F3F0E8]/75">
                  {certificate.archiveCode}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="modal-fullscreen-toggle"
                  onClick={() => setIsFullscreen((v) => !v)}
                  aria-pressed={isFullscreen}
                  aria-label={
                    isFullscreen ? 'Exit full-screen view' : 'Full-screen view'
                  }
                  className="hidden sm:inline-flex h-9 items-center gap-1.5 border border-[#F3F0E8]/18 bg-[#151619] px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#F3F0E8]/80 transition-colors hover:border-[#E8C92A] hover:text-[#E8C92A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] cursor-pointer"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Standard</span>
                    </>
                  ) : (
                    <>
                      <Maximize className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Full Screen</span>
                    </>
                  )}
                </button>

                <button
                  ref={closeButtonRef}
                  type="button"
                  data-testid="modal-close-inspection"
                  onClick={onClose}
                  aria-label="Close inspection"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-[#F3F0E8]/20 bg-[#151619] text-[#F3F0E8] transition-colors hover:border-[#E8C92A] hover:bg-[#E8C92A] hover:text-[#0C0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Split Inspection Body */}
            <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
              {/* LEFT: Certificate Lightbox Stage */}
              <div
                className={`relative flex flex-col border-b lg:border-b-0 lg:border-r border-[#F3F0E8]/10 bg-[#0C0D10] lg:overflow-hidden ${
                  isFullscreen ? 'lg:col-span-8' : 'lg:col-span-7'
                }`}
              >
                {/* Minimal Forensic Lab Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3F0E8]/8 bg-[#101115] px-3.5 sm:px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em]">
                  <div className="flex flex-wrap items-center gap-2">
                    {documentIsPdf && canShowPreviewImage && (
                      <div
                        className="inline-flex border border-[#F3F0E8]/16"
                        role="group"
                        aria-label="Document viewing mode"
                      >
                        <button
                          type="button"
                          data-testid="modal-mode-preview"
                          aria-pressed={viewerMode === 'preview'}
                          onClick={() => setViewerMode('preview')}
                          className={`px-2.5 py-1 transition-colors cursor-pointer ${
                            viewerMode === 'preview'
                              ? 'bg-[#E8C92A] text-[#0C0D10] font-bold'
                              : 'text-[#F3F0E8]/70 hover:text-[#F3F0E8]'
                          }`}
                        >
                          Optical View
                        </button>
                        <button
                          type="button"
                          data-testid="modal-mode-pdf"
                          aria-pressed={viewerMode === 'pdf'}
                          onClick={() => {
                            setViewerMode('pdf');
                            setLensEnabled(false);
                            setLensPos(null);
                          }}
                          className={`px-2.5 py-1 transition-colors cursor-pointer ${
                            viewerMode === 'pdf'
                              ? 'bg-[#E8C92A] text-[#0C0D10] font-bold'
                              : 'text-[#F3F0E8]/70 hover:text-[#F3F0E8]'
                          }`}
                        >
                          Original PDF
                        </button>
                      </div>
                    )}

                    <span className="hidden xl:inline text-[#F3F0E8]/55 tabular-nums">
                      {dynamicFormatLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* PDF Page Navigation (Previous / Page Indicator / Next) */}
                    {isPdfMode && (
                      <div
                        className="flex items-center gap-1 mr-0.5"
                        aria-label="PDF page navigation"
                      >
                        <button
                          type="button"
                          data-testid="pdf-prev-page"
                          onClick={() => handleNavigatePdfPage(-1)}
                          disabled={pdfTotalPages <= 1 || pdfPage <= 1}
                          aria-label="Previous PDF page"
                          className="inline-flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center border border-[#F3F0E8]/18 text-[#F3F0E8] transition-colors hover:border-[#E8C92A] hover:text-[#E8C92A] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ChevronLeft
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </button>

                        <span
                          data-testid="pdf-page-indicator"
                          className="inline-flex h-8 sm:h-7 min-w-[54px] items-center justify-center border border-[#F3F0E8]/14 bg-[#151619] px-2 text-[#F3F0E8]/85 tabular-nums"
                        >
                          {pdfTotalPages > 0
                            ? formatPdfPageIndicator(pdfPage, pdfTotalPages)
                            : '— / —'}
                        </span>

                        <button
                          type="button"
                          data-testid="pdf-next-page"
                          onClick={() => handleNavigatePdfPage(1)}
                          disabled={
                            pdfTotalPages <= 1 || pdfPage >= pdfTotalPages
                          }
                          aria-label="Next PDF page"
                          className="inline-flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center border border-[#F3F0E8]/18 text-[#F3F0E8] transition-colors hover:border-[#E8C92A] hover:text-[#E8C92A] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ChevronRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    )}

                    {/* Optical View Magnifying Glass Control */}
                    {viewerMode === 'preview' && canShowPreviewImage && (
                      <button
                        type="button"
                        data-testid="modal-lens-toggle"
                        aria-pressed={lensEnabled}
                        onClick={() => {
                          setLensEnabled((v) => !v);
                          setLensPos(null);
                        }}
                        className={`hidden lg:inline-flex h-7 items-center gap-1.5 px-2.5 border transition-colors cursor-pointer ${
                          lensEnabled
                            ? 'border-[#E8C92A] bg-[#E8C92A]/15 text-[#E8C92A]'
                            : 'border-[#F3F0E8]/18 text-[#F3F0E8]/75 hover:border-[#E8C92A] hover:text-[#E8C92A]'
                        }`}
                      >
                        <Search className="h-3 w-3" aria-hidden="true" />
                        <span>LENS {lensEnabled ? 'ON' : 'OFF'}</span>
                      </button>
                    )}

                    {/* Document Scan Control (Available in Both Optical View & Original PDF) */}
                    {documentIsPdf && originalDocumentUrl && (
                      <button
                        type="button"
                        data-testid="modal-document-scan-button"
                        aria-expanded={reportOpen}
                        onClick={handleDocumentScan}
                        className={`inline-flex h-8 sm:h-7 items-center gap-1.5 px-2.5 border transition-colors cursor-pointer ${
                          scanActive || reportOpen
                            ? 'border-[#E8C92A] bg-[#E8C92A]/15 text-[#E8C92A]'
                            : 'border-[#F3F0E8]/18 text-[#F3F0E8]/80 hover:border-[#E8C92A] hover:text-[#E8C92A]'
                        }`}
                      >
                        <ScanLine className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {scanActive ? 'SCANNING…' : 'DOCUMENT SCAN'}
                        </span>
                      </button>
                    )}

                    {/* Unified Zoom Controls (Optical View & Original PDF Fit-to-Width) */}
                    {(isPdfMode ||
                      (viewerMode === 'preview' && canShowPreviewImage)) && (
                      <div
                        className="flex items-center gap-1"
                        aria-label="Certificate zoom controls"
                      >
                        <button
                          type="button"
                          data-testid="modal-zoom-out"
                          onClick={handleZoomOut}
                          disabled={activeZoom <= activeMinZoom}
                          aria-label="Zoom out"
                          className="inline-flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center border border-[#F3F0E8]/18 text-[#F3F0E8] transition-colors hover:border-[#E8C92A] hover:text-[#E8C92A] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          data-testid="modal-fit-screen"
                          onClick={handleFitScreen}
                          aria-label="Fit certificate to width"
                          title="Fit to width (100%)"
                          className="inline-flex h-8 sm:h-7 items-center gap-1 border border-[#F3F0E8]/18 px-2 text-[#E8C92A] tabular-nums transition-colors hover:border-[#E8C92A] cursor-pointer"
                        >
                          <Maximize2 className="h-3 w-3" aria-hidden="true" />
                          <span>{Math.round(activeZoom * 100)}%</span>
                        </button>

                        <button
                          type="button"
                          data-testid="modal-zoom-in"
                          onClick={handleZoomIn}
                          disabled={activeZoom >= activeMaxZoom}
                          aria-label="Zoom in"
                          className="inline-flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center border border-[#F3F0E8]/18 text-[#F3F0E8] transition-colors hover:border-[#E8C92A] hover:text-[#E8C92A] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Scrollable Lightbox Viewport — Original Document Colors Strictly Unaltered */}
                <div
                  className={`relative flex-1 flex ${
                    isPdfMode
                      ? 'overflow-hidden min-h-[360px] sm:min-h-[460px]'
                      : 'overflow-auto p-4 sm:p-7 items-center justify-center min-h-[300px] sm:min-h-[420px]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 lab-light-table-glow opacity-90"
                  />

                  {isPdfMode && originalDocumentUrl ? (
                    <ForensicPdfViewer
                      documentUrl={originalDocumentUrl}
                      title={certificate.title}
                      downloadFilename={downloadFilename}
                      zoom={pdfZoom}
                      currentPage={pdfPage}
                      navigationRequest={pdfNavRequest}
                      scanActive={scanActive}
                      scanCycle={scanCycle}
                      reducedMotion={reducedMotion}
                      canFallbackToOptical={canShowPreviewImage}
                      onSwitchToOptical={() => setViewerMode('preview')}
                      onDocumentLoaded={(metrics) => {
                        setPdfMetrics(metrics);
                        setPdfTotalPages(metrics.numPages);
                        setPdfPage(1);
                        setAnalysisReport(metrics.analysisReport);
                      }}
                      onVisiblePageChange={(visiblePage) =>
                        setPdfPage(visiblePage)
                      }
                      onErrorStateChange={setPdfHasError}
                    />
                  ) : (
                    <div className="relative z-10 inline-flex max-w-full items-center justify-center p-3">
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

                      {canShowPreviewImage && previewImageUrl ? (
                        <div
                          className="relative bg-[#E9E2D4] p-2 sm:p-2.5 shadow-[0_28px_70px_rgba(0,0,0,0.75)] transition-transform duration-200 origin-center"
                          style={{
                            transform: zoom > 1 ? `scale(${zoom})` : undefined,
                          }}
                        >
                          <div
                            onMouseMove={handleImageMouseMove}
                            onMouseLeave={() => setLensPos(null)}
                            className={`relative overflow-hidden ${
                              lensEnabled ? 'lg:cursor-none' : ''
                            }`}
                          >
                            <img
                              src={previewImageUrl}
                              alt={`${certificate.title} — ${certificate.issuer}`}
                              onLoad={(e) => {
                                setNaturalSize({
                                  width: e.currentTarget.naturalWidth,
                                  height: e.currentTarget.naturalHeight,
                                });
                              }}
                              onError={() => setPreviewFailed(true)}
                              className={`${
                                isFullscreen
                                  ? 'max-h-[76vh]'
                                  : 'max-h-[56vh] lg:max-h-[66vh]'
                              } w-auto max-w-full object-contain block`}
                            />

                            <DocumentScanBeam
                              active={scanActive}
                              cycle={scanCycle}
                              reducedMotion={reducedMotion}
                            />

                            {lensEnabled && lensPos && (
                              <div
                                data-testid="modal-magnifying-lens"
                                aria-hidden="true"
                                className="pointer-events-none hidden lg:block absolute top-0 left-0 z-30 rounded-full border-[1.5px] border-[#E8C92A]/90 shadow-[0_14px_30px_rgba(0,0,0,0.58),inset_0_0_18px_rgba(255,255,255,0.28)] transition-transform duration-75 ease-out will-change-transform"
                                style={{
                                  width: `${MODAL_LENS_SIZE}px`,
                                  height: `${MODAL_LENS_SIZE}px`,
                                  transform: `translate3d(${lensPos.lensLeftPx}px, ${lensPos.lensTopPx}px, 0)`,
                                  backgroundColor: '#F3F0E8',
                                  backgroundImage: `url(${previewImageUrl})`,
                                  backgroundRepeat: 'no-repeat',
                                  backgroundSize: `${lensPos.bgWidthPx}px ${lensPos.bgHeightPx}px`,
                                  backgroundPosition: `${lensPos.bgPosXPx}px ${lensPos.bgPosYPx}px`,
                                }}
                              >
                                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.26),transparent_60%)]" />
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex min-h-[220px] w-full max-w-md flex-col items-center justify-center gap-3 bg-[#E9E2D4] px-6 py-10 text-center text-[#151619]">
                          <FileText
                            className="h-7 w-7 text-[#A34B3D]"
                            aria-hidden="true"
                          />
                          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em]">
                            {documentIsPdf
                              ? 'Original PDF Document Attached'
                              : 'Preview Unavailable'}
                          </p>
                          <p className="text-xs leading-relaxed text-[#151619]/75">
                            {originalDocumentUrl
                              ? 'Switch to Original PDF view, Open Original PDF, or Download Original to inspect the certificate file.'
                              : 'Certificate metadata only — no source file attached yet.'}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: Authentic Certificate Metadata, Dynamic File Analysis Report & Actions */}
              <div
                className={`flex flex-col justify-between bg-[#151619] p-6 sm:p-8 lg:overflow-y-auto ${
                  isFullscreen ? 'lg:col-span-4' : 'lg:col-span-5'
                }`}
              >
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="border border-[#A34B3D]/70 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#D8796A]">
                      ORIGINAL PDF
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E8C92A]">
                      {categoryMeta.code} · {categoryMeta.shortLabel}
                    </span>
                    {/* Only show Official Link indicator when a real issuer verification URL exists */}
                    {verificationKind === 'verifiable-credential' && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9EB896]">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        ISSUER LINK
                      </span>
                    )}
                  </div>

                  <div>
                    <h3
                      id="forensic-cert-modal-title"
                      className="font-display text-2xl sm:text-[1.75rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-[#F3F0E8]"
                    >
                      {certificate.title}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-[#E8C92A]">
                      {certificate.issuer}
                    </p>
                  </div>

                  {/* Authentic printed document metadata only — null fields strictly omitted */}
                  <dl className="divide-y divide-[#F3F0E8]/10 border-y border-[#F3F0E8]/12 text-sm">
                    <div className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                        CATEGORY
                      </dt>
                      <dd className="text-right font-medium text-[#F3F0E8]">
                        {categoryMeta.code} — {categoryMeta.title}
                      </dd>
                    </div>

                    {certificate.program && (
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                          PROGRAM
                        </dt>
                        <dd className="text-right text-sm text-[#F3F0E8]/90">
                          {certificate.program}
                        </dd>
                      </div>
                    )}

                    {certificate.completionPeriod && (
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                          EXPERIENCE PERIOD
                        </dt>
                        <dd className="text-right font-mono text-xs text-[#F3F0E8] tabular-nums">
                          {certificate.completionPeriod}
                        </dd>
                      </div>
                    )}

                    {certificate.issueDate && (
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                          ISSUE DATE
                        </dt>
                        <dd className="text-right font-mono text-xs text-[#F3F0E8] tabular-nums">
                          {certificate.issueDate}
                        </dd>
                      </div>
                    )}

                    {certificate.predicate && (
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                          PREDICATE
                        </dt>
                        <dd className="text-right font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#E8C92A]">
                          {certificate.predicate}
                        </dd>
                      </div>
                    )}

                    {officialCertificateNumber && (
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                          CERTIFICATE NO.
                        </dt>
                        <dd className="font-mono text-xs text-[#E8C92A] break-all text-right">
                          {officialCertificateNumber}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Dynamic Technical PDF File Analysis Report (Never covers certificate) */}
                  <FileAnalysisReportPanel
                    open={reportOpen}
                    scanning={analysisLoading}
                    report={analysisReport}
                    error={analysisError}
                    onClose={() => setReportOpen(false)}
                    compact
                  />

                  {isPdfMode && pdfHasError && (
                    <p className="font-mono text-[10.5px] text-[#D8796A]">
                      Notice: Inline PDF.js renderer reported a loading error.
                      You can still open or download the original PDF below.
                    </p>
                  )}
                </div>

                {/* Authentic Actions */}
                <div className="mt-8 space-y-2.5 border-t border-[#F3F0E8]/10 pt-5">
                  <div className="flex flex-wrap gap-2.5">
                    {originalDocumentUrl && (
                      <>
                        <a
                          data-testid="modal-open-original-pdf"
                          href={originalDocumentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-2 bg-[#E8C92A] px-4 py-2.5 font-mono text-xs font-extrabold uppercase tracking-[0.14em] text-[#0C0D10] transition-colors hover:bg-[#F3D84C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] whitespace-nowrap"
                        >
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Open Original PDF</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>

                        <a
                          data-testid="modal-download-original"
                          href={originalDocumentUrl}
                          download={downloadFilename}
                          className="inline-flex items-center justify-center gap-2 border border-[#F3F0E8]/22 bg-transparent px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#F3F0E8] transition-colors hover:border-[#E8C92A] hover:text-[#E8C92A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] whitespace-nowrap"
                        >
                          <Download
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Download Original</span>
                        </a>
                      </>
                    )}

                    {verificationUrl && (
                      <a
                        href={verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 border border-[#777D61] bg-[#777D61]/15 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#E9E2D4] transition-colors hover:bg-[#777D61] hover:text-[#0C0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A]"
                      >
                        <ShieldCheck
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>Verify Credential</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full border border-[#F3F0E8]/15 bg-transparent px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#F3F0E8]/70 transition-colors hover:border-[#F3F0E8]/40 hover:text-[#F3F0E8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] cursor-pointer"
                  >
                    Close Inspection
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
