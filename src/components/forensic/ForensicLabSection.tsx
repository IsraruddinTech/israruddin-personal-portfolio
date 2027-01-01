import {
  ArrowUpRight,
  Download,
  Eye,
  FileText,
  RotateCcw,
  ScanLine,
  Search,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CERTIFICATE_CATEGORIES,
  certificates,
} from '../../data/certificates';
import { CERTIFICATE_LAB_COPY } from '../../data/forensicLab';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  clampLabZoom,
  computeMagnifierPosition,
  countCertificatesByCategory,
  filterCertificatesByCategory,
  formatDocumentAspectMetadata,
  getCertificateCategoryMeta,
  getCertificateDateLabel,
  getSafeDownloadFilename,
  indexCertificates,
  isPdfDocumentUrl,
  LAB_ZOOM_STEP,
  MAX_LAB_ZOOM,
  MIN_LAB_ZOOM,
  normalizeCertificateNumber,
  normalizeCredentialVerificationUrl,
  normalizeDocumentAssetUrl,
  selectFeaturedCertificate,
  selectFeaturedCertificateForCategory,
  type CertificateFilterValue,
  type IndexedCertificate,
  type MagnifierPosition,
} from '../../utils/forensicLab';
import { analyzePdfDocument } from '../../utils/pdfAnalyzer';
import type { PdfFileAnalysisReport } from '../../utils/pdfViewer';
import { EvidenceReveal } from '../motion/EvidenceReveal';
import { StaggeredHeading } from '../motion/StaggeredHeading';
import { DocumentScanBeam } from './DocumentScanBeam';
import { FileAnalysisReportPanel } from './FileAnalysisReportPanel';
import { ForensicInspectionModal } from './ForensicInspectionModal';
import {
  FingerprintWatermark,
  HorizontalScaleRuler,
  PaperClipSvg,
} from './ForensicSvgArtwork';

// ~18% smaller circular optical lens for unobtrusive document examination
const MAGNIFIER_LENS_SIZE = 124;
const MAGNIFIER_ZOOM_FACTOR = 2.1;
const DOCUMENT_SCAN_DURATION_MS = 850;

/**
 * Section 07 — FORENSIC LAB: DOCUMENT EXAMINATION UNIT
 * Exclusively exhibits Israruddin's original electronic certificates (Internship &
 * Short Courses) backed directly by verified PDF files in `public/assets/certificates/`.
 */
export function ForensicLabSection() {
  const reducedMotion = useReducedMotion();

  const indexedCertificates = useMemo(
    () => indexCertificates(certificates),
    []
  );
  const categoryCounts = useMemo(
    () => countCertificatesByCategory(certificates),
    []
  );
  const defaultFeaturedCert = useMemo(
    () => selectFeaturedCertificate(indexedCertificates),
    [indexedCertificates]
  );

  const [selectedTableCert, setSelectedTableCert] =
    useState<IndexedCertificate | null>(defaultFeaturedCert);
  const [activeCategory, setActiveCategory] =
    useState<CertificateFilterValue>('all');
  const [magnifierEnabled, setMagnifierEnabled] = useState(true);
  const [lensPos, setLensPos] = useState<MagnifierPosition | null>(null);
  const [mobileZoom, setMobileZoom] = useState(MIN_LAB_ZOOM);
  const [scanActive, setScanActive] = useState(false);
  const [scanCycle, setScanCycle] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisReport, setAnalysisReport] =
    useState<PdfFileAnalysisReport | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [tablePreviewError, setTablePreviewError] = useState(false);
  const [failedGalleryIds, setFailedGalleryIds] = useState<
    Record<string, boolean>
  >({});
  const [tableNaturalSize, setTableNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [inspectingCert, setInspectingCert] =
    useState<IndexedCertificate | null>(null);

  const tableSectionRef = useRef<HTMLDivElement | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const scanAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
      }
      scanAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    scanAbortRef.current?.abort();
    scanAbortRef.current = null;

    setTableNaturalSize(null);
    setTablePreviewError(false);
    setLensPos(null);
    setScanActive(false);
    setReportOpen(false);
    setAnalysisLoading(false);
    setAnalysisReport(null);
    setAnalysisError(null);
  }, [selectedTableCert?.id]);

  const filteredCertificates = useMemo(
    () => filterCertificatesByCategory(indexedCertificates, activeCategory),
    [indexedCertificates, activeCategory]
  );

  const internshipCertificates = useMemo(
    () => filterCertificatesByCategory(indexedCertificates, 'internship'),
    [indexedCertificates]
  );
  const shortCourseCertificates = useMemo(
    () => filterCertificatesByCategory(indexedCertificates, 'short-courses'),
    [indexedCertificates]
  );

  const activeCategoryMeta = useMemo(
    () =>
      activeCategory === 'all'
        ? null
        : getCertificateCategoryMeta(activeCategory),
    [activeCategory]
  );

  const activeTablePreviewUrl = selectedTableCert
    ? normalizeDocumentAssetUrl(selectedTableCert.previewImage)
    : null;
  const activeTableDocumentUrl = selectedTableCert
    ? normalizeDocumentAssetUrl(selectedTableCert.documentUrl) ??
      activeTablePreviewUrl
    : null;
  const activeTableIsPdf = isPdfDocumentUrl(activeTableDocumentUrl);
  const activeTableCertNumber = selectedTableCert
    ? normalizeCertificateNumber(selectedTableCert.certificateNumber)
    : null;
  const activeTableVerificationUrl = selectedTableCert
    ? normalizeCredentialVerificationUrl(selectedTableCert.credentialUrl)
    : null;
  const activeTableCategoryMeta = selectedTableCert
    ? getCertificateCategoryMeta(selectedTableCert.category)
    : null;

  // Magnifier is strictly disabled when no real certificate preview image is rendered
  const canMagnify = Boolean(
    selectedTableCert && activeTablePreviewUrl && !tablePreviewError
  );
  const isMagnifierActive = canMagnify && magnifierEnabled;

  const hasCertificates = indexedCertificates.length > 0;

  const tableFormatLabel = formatDocumentAspectMetadata({
    naturalWidth: tableNaturalSize?.width ?? null,
    naturalHeight: tableNaturalSize?.height ?? null,
    isPdf: Boolean(selectedTableCert && activeTableIsPdf),
  });

  const canScanTablePdf = Boolean(
    selectedTableCert && activeTableDocumentUrl && activeTableIsPdf
  );

  const handleDocumentScan = () => {
    if (!canScanTablePdf || !activeTableDocumentUrl) return;

    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
    }
    scanAbortRef.current?.abort();

    const controller = new AbortController();
    scanAbortRef.current = controller;

    setScanActive(true);
    setScanCycle((c) => c + 1);
    setAnalysisError(null);
    setAnalysisLoading(true);

    const scanWait = new Promise<void>((resolve) => {
      const delay = reducedMotion ? 120 : DOCUMENT_SCAN_DURATION_MS;
      scanTimerRef.current = window.setTimeout(() => {
        scanTimerRef.current = null;
        resolve();
      }, delay);
    });

    void Promise.allSettled([
      scanWait,
      analyzePdfDocument(activeTableDocumentUrl, controller.signal),
    ]).then(([, analysisResult]) => {
      if (controller.signal.aborted) return;
      setScanActive(false);
      setAnalysisLoading(false);

      if (analysisResult.status === 'fulfilled') {
        setAnalysisReport(analysisResult.value);
        setAnalysisError(null);
      } else {
        console.error(
          '[ForensicLabSection] Document Scan analysis failed:',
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

  const handleSelectCategory = (nextCategory: CertificateFilterValue) => {
    if (nextCategory === activeCategory) return;
    setActiveCategory(nextCategory);
    setSelectedTableCert(
      selectFeaturedCertificateForCategory(indexedCertificates, nextCategory)
    );
    setMobileZoom(MIN_LAB_ZOOM);
    setLensPos(null);
  };

  const handleOpenInspectionModal = (cert: IndexedCertificate) => {
    setInspectingCert(cert);
  };

  const handlePlaceCertificateOnTable = (cert: IndexedCertificate) => {
    setSelectedTableCert(cert);
    setMobileZoom(MIN_LAB_ZOOM);
    setLensPos(null);
    tableSectionRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  };

  const handleDocumentMouseMove = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (!isMagnifierActive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setLensPos(
      computeMagnifierPosition(
        event.clientX,
        event.clientY,
        rect,
        MAGNIFIER_LENS_SIZE,
        MAGNIFIER_ZOOM_FACTOR
      )
    );
  };

  const tableTransitionKey = `${activeCategory}-${selectedTableCert?.id ?? 'empty'}`;

  const renderGalleryCard = (
    cert: IndexedCertificate,
    index: number,
    options?: { featuredWide?: boolean }
  ) => {
    const imgUrl = normalizeDocumentAssetUrl(cert.previewImage);
    const previewAvailable = Boolean(imgUrl && !failedGalleryIds[cert.id]);
    const catMeta = getCertificateCategoryMeta(cert.category);
    const certNumber = normalizeCertificateNumber(cert.certificateNumber);
    const dateLabel = getCertificateDateLabel(cert);
    const isSelectedOnTable = selectedTableCert?.id === cert.id;

    const subtleTilt = options?.featuredWide
      ? 'lg:-rotate-[0.4deg]'
      : index % 3 === 0
        ? 'lg:-rotate-[0.7deg]'
        : index % 3 === 1
          ? 'lg:rotate-[0.6deg]'
          : 'lg:-rotate-[0.45deg]';

    return (
      <article
        key={cert.id}
        data-testid={`certificate-card-${cert.id}`}
        className={`${subtleTilt} group relative lab-paper-surface text-[#151619] p-5 sm:p-6 shadow-[0_26px_60px_rgba(0,0,0,0.62)] transition-[transform,box-shadow] duration-300 ease-out hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[0_36px_74px_rgba(0,0,0,0.75)] motion-reduce:transform-none ${
          isSelectedOnTable ? 'ring-2 ring-[#E8C92A]/85' : ''
        }`}
      >
        {/* Subtle Paper Corner Alignment Marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-[#151619]/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-[#151619]/35"
        />

        <div className="flex items-center justify-between gap-2 pb-3 font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#151619]/65">
          <span>
            {catMeta.code} · {catMeta.shortLabel}
          </span>
          <span className="font-bold text-[#A34B3D]">{cert.archiveCode}</span>
        </div>

        {/* Uncropped Original Aspect Ratio First-Page Preview */}
        <button
          type="button"
          onClick={() => handleOpenInspectionModal(cert)}
          aria-label={`View certificate ${cert.title}`}
          className="block w-full overflow-hidden bg-[#151619]/[0.05] border border-[#151619]/12 p-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151619]"
        >
          {previewAvailable && imgUrl ? (
            <img
              src={imgUrl}
              alt={`${cert.title} issued by ${cert.issuer}`}
              loading="lazy"
              decoding="async"
              onError={() =>
                setFailedGalleryIds((prev) => ({ ...prev, [cert.id]: true }))
              }
              className="w-full h-auto object-contain block"
            />
          ) : (
            <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 text-center px-4">
              <FileText
                className="h-6 w-6 text-[#A34B3D]"
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
                ORIGINAL PDF CERTIFICATE
              </span>
            </div>
          )}
        </button>

        <div className="mt-4 space-y-2">
          <h4 className="font-display text-lg sm:text-[1.15rem] font-extrabold leading-snug text-[#151619]">
            {cert.title}
          </h4>

          <p className="text-xs font-medium text-[#151619]/78">
            {cert.issuer}
            {dateLabel ? ` · ${dateLabel}` : ''}
          </p>

          {cert.program && (
            <p className="text-[11.5px] leading-snug text-[#151619]/65">
              {cert.program}
            </p>
          )}

          {(certNumber || cert.predicate) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#777D61]">
              {certNumber && <span className="truncate">NO. {certNumber}</span>}
              {cert.predicate && (
                <span className="font-bold text-[#A34B3D]">
                  PREDICATE: {cert.predicate}
                </span>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#151619]/12 font-mono text-[10px] uppercase tracking-[0.14em]">
            <button
              type="button"
              onClick={() => handlePlaceCertificateOnTable(cert)}
              className="font-bold text-[#151619] hover:text-[#A34B3D] transition-colors cursor-pointer"
            >
              {isSelectedOnTable ? 'On Table' : 'Examine on Table'}
            </button>
            <button
              type="button"
              data-testid={`view-certificate-${cert.id}`}
              onClick={() => handleOpenInspectionModal(cert)}
              className="inline-flex items-center gap-1 font-bold text-[#A34B3D] hover:text-[#151619] transition-colors cursor-pointer"
            >
              <span>View Certificate</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      id="forensic-lab"
      aria-labelledby="forensic-lab-heading"
      className="relative bg-[#151619] text-[#F3F0E8] border-t border-[#F3F0E8]/10 overflow-x-clip"
    >
      {/* Dimly-Lit Overhead Laboratory Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lab-room-spotlight"
      />

      {/* Faint Decorative Fingerprint Watermark */}
      <FingerprintWatermark className="pointer-events-none absolute top-14 -right-12 sm:right-6 lg:right-12 h-[320px] w-[270px] sm:h-[400px] sm:w-[340px] text-[#E9E2D4]/[0.045]" />

      {/* =================================================================== */}
      {/* 1. FORENSIC LAB — HERO                                              */}
      {/* =================================================================== */}
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-22">
        <EvidenceReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#E8C92A]">
                  {CERTIFICATE_LAB_COPY.sectionCode}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-px w-10 bg-[#777D61]/60"
                />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F3F0E8]/70">
                  {CERTIFICATE_LAB_COPY.unitLabel}
                </span>
              </div>

              <StaggeredHeading
                as="h2"
                id="forensic-lab-heading"
                lines={[
                  CERTIFICATE_LAB_COPY.headlineLine1,
                  CERTIFICATE_LAB_COPY.headlineLine2,
                ]}
                className="mt-5 font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-[#F3F0E8]"
              />
            </div>

            <div className="lg:col-span-4 space-y-5 lg:pb-2">
              <p className="text-base sm:text-[17px] leading-[1.68] text-[#F3F0E8]/80">
                {CERTIFICATE_LAB_COPY.supportingCopy}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#F3F0E8]/12">
                <span className="inline-block border border-[#A34B3D]/70 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#D8796A] -rotate-1 tabular-nums">
                  {indexedCertificates.length} ORIGINAL PDF FILES
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#777D61]">
                  CASE ISR-001
                </span>
              </div>
            </div>
          </div>
        </EvidenceReveal>
      </div>

      {/* =================================================================== */}
      {/* 2. FEATURED CERTIFICATE — THE EXAMINATION TABLE                     */}
      {/* =================================================================== */}
      <div
        ref={tableSectionRef}
        data-testid="forensic-examination-table"
        className="relative bg-[#0C0D10] py-16 sm:py-20 lg:py-24 border-y border-[#F3F0E8]/8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lab-light-table-glow opacity-100"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          {/* Desk Edge Label & Precision Measurement Scale */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#E8C92A]">
                EXAMINATION TABLE
              </span>
              <span aria-hidden="true" className="text-[#777D61]">
                —
              </span>
              <span className="lab-handwriting text-sm text-[#F3F0E8]/72">
                {selectedTableCert ? (
                  <>
                    <span className="hidden lg:inline">
                      {isMagnifierActive
                        ? `Inspecting original PDF preview · hover document to magnify`
                        : `Inspecting ${selectedTableCert.archiveCode} · ${selectedTableCert.issuer}`}
                    </span>
                    <span className="lg:hidden">
                      Original certificate loaded · use zoom or inspect full PDF
                    </span>
                  </>
                ) : activeCategoryMeta ? (
                  `${activeCategoryMeta.code} ${activeCategoryMeta.shortLabel} tray · awaiting authentic upload`
                ) : (
                  'Light table ready · awaiting original certificate file'
                )}
              </span>
            </div>

            <div className="hidden md:flex items-center gap-3 text-[#777D61]">
              <HorizontalScaleRuler className="h-4 w-56" />
              <span className="font-mono text-[9.5px] tracking-[0.16em]">
                0 — 40 MM
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* LEFT 8 COLS: PHYSICAL WARM IVORY CERTIFICATE EXAMINATION SHEET */}
            <div className="lg:col-span-8 flex flex-col items-center">
              <div className="relative w-full max-w-[680px] py-4 sm:py-6">
                {/* Stacked Archival Paper Edges Beneath */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 sm:inset-x-5 top-5 bottom-3 bg-[#DCD3C2]/75 shadow-[0_24px_60px_rgba(0,0,0,0.65)] rotate-[1.8deg] transition-transform duration-500 ease-out"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 sm:inset-x-3 top-4 bottom-4 bg-[#E4DCCB]/88 shadow-[0_28px_68px_rgba(0,0,0,0.68)] -rotate-[1.5deg] transition-transform duration-500 ease-out"
                />

                {/* Corner Forensic Alignment Crop Marks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -left-1 sm:-left-3 h-5 w-5 border-t border-l border-[#E8C92A]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -right-1 sm:-right-3 h-5 w-5 border-t border-r border-[#E8C92A]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 -left-1 sm:-left-3 h-5 w-5 border-b border-l border-[#E8C92A]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 -right-1 sm:-right-3 h-5 w-5 border-b border-r border-[#E8C92A]/55"
                />

                {/* PRIMARY WARM PAPER EXAMINATION SURFACE */}
                <div
                  data-testid="examination-paper-surface"
                  className="group relative z-10 lab-paper-surface text-[#151619] px-5 pt-10 pb-7 sm:px-8 sm:pt-11 sm:pb-8 shadow-[0_38px_85px_rgba(0,0,0,0.75)] transition-[transform,box-shadow] duration-500 ease-out lg:-rotate-[0.65deg] lg:hover:rotate-0 lg:hover:-translate-y-1 lg:hover:shadow-[0_46px_96px_rgba(0,0,0,0.84)] motion-reduce:transform-none"
                >
                  {/* Subtle Light Sweep Layer */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 lab-surface-sheen"
                  />

                  {/* Translucent Masking Tape */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-3 right-8 sm:right-12 h-7 w-24 bg-[#E8C92A]/36 backdrop-blur-[1px] rotate-[6deg] shadow-sm border-y border-[#151619]/8"
                  />

                  {/* Metallic Paper Clip */}
                  <PaperClipSvg className="pointer-events-none absolute -top-5 left-5 sm:left-8 h-12 w-5 text-[#55595E] drop-shadow-[0_4px_5px_rgba(0,0,0,0.35)]" />

                  {/* Subtle Paper Fold Crease */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-px lab-paper-fold opacity-70"
                  />

                  {/* Subtle Corner Fingerprint Watermark */}
                  <FingerprintWatermark className="pointer-events-none absolute right-4 bottom-4 h-22 w-18 text-[#151619]/[0.05]" />

                  <div
                    key={tableTransitionKey}
                    className="relative z-10 animate-lab-category-swap transition-transform duration-200 origin-top"
                    style={{
                      transform:
                        mobileZoom > 1 ? `scale(${mobileZoom})` : undefined,
                    }}
                  >
                    {selectedTableCert && activeTableCategoryMeta ? (
                      /* ORIGINAL FEATURED E-CERTIFICATE ON EXAMINATION TABLE */
                      <div
                        data-testid="table-featured-certificate"
                        className="space-y-4 sm:space-y-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#151619]/15 pb-3">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#151619]/65">
                            {activeTableCategoryMeta.code} ·{' '}
                            {activeTableCategoryMeta.title}
                          </span>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A34B3D]">
                            {selectedTableCert.archiveCode}
                          </span>
                        </div>

                        {activeTablePreviewUrl && !tablePreviewError ? (
                          <div className="flex justify-center bg-[#151619]/[0.055] p-2 sm:p-3 border border-[#151619]/12">
                            <div
                              data-testid="examination-document-frame"
                              onMouseMove={handleDocumentMouseMove}
                              onMouseLeave={() => setLensPos(null)}
                              className={`relative inline-block max-w-full overflow-hidden shadow-[0_14px_32px_rgba(21,22,25,0.22)] ${
                                isMagnifierActive
                                  ? 'lg:cursor-none'
                                  : 'cursor-default'
                              }`}
                            >
                              <img
                                src={activeTablePreviewUrl}
                                alt={`${selectedTableCert.title} issued by ${selectedTableCert.issuer}`}
                                onLoad={(e) => {
                                  setTableNaturalSize({
                                    width: e.currentTarget.naturalWidth,
                                    height: e.currentTarget.naturalHeight,
                                  });
                                }}
                                onError={() => setTablePreviewError(true)}
                                className="mx-auto max-h-[410px] w-auto max-w-full object-contain block"
                              />

                              {/* FORENSIC-YELLOW DOCUMENT SCAN LINE OVERLAY */}
                              <DocumentScanBeam
                                active={scanActive}
                                cycle={scanCycle}
                                reducedMotion={reducedMotion}
                              />

                              {/* REFINED BOUNDED OPTICAL MAGNIFYING LENS */}
                              {isMagnifierActive && lensPos && (
                                <div
                                  data-testid="lab-magnifying-lens"
                                  aria-hidden="true"
                                  className="pointer-events-none hidden lg:flex items-center justify-center absolute top-0 left-0 z-30 rounded-full overflow-hidden border-[1.5px] border-[#E8C92A]/90 shadow-[0_16px_34px_rgba(0,0,0,0.52),inset_0_0_20px_rgba(255,255,255,0.3)] transition-transform duration-75 ease-out will-change-transform"
                                  style={{
                                    width: `${MAGNIFIER_LENS_SIZE}px`,
                                    height: `${MAGNIFIER_LENS_SIZE}px`,
                                    transform: `translate3d(${lensPos.lensLeftPx}px, ${lensPos.lensTopPx}px, 0)`,
                                    backgroundColor: '#F3F0E8',
                                    backgroundImage: `url(${activeTablePreviewUrl})`,
                                    backgroundRepeat: 'no-repeat',
                                    backgroundSize: `${lensPos.bgWidthPx}px ${lensPos.bgHeightPx}px`,
                                    backgroundPosition: `${lensPos.bgPosXPx}px ${lensPos.bgPosYPx}px`,
                                  }}
                                >
                                  <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_26%,rgba(255,255,255,0.28),transparent_58%)]" />
                                  <div className="h-3.5 w-px bg-[#E8C92A]/60" />
                                  <div className="absolute h-px w-3.5 bg-[#E8C92A]/60" />
                                  <span className="absolute bottom-2 rounded-sm bg-[#0C0D10]/78 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.14em] text-[#E8C92A] tabular-nums">
                                    {MAGNIFIER_ZOOM_FACTOR.toFixed(1)}X
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 border border-dashed border-[#151619]/20 bg-[#F3F0E8]/55 px-6 py-10 text-center">
                            <FileText
                              className="h-7 w-7 text-[#A34B3D]"
                              aria-hidden="true"
                            />
                            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#151619]">
                              {activeTableIsPdf
                                ? 'ORIGINAL PDF CERTIFICATE'
                                : 'ORIGINAL DOCUMENT ATTACHED'}
                            </p>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                          <div className="min-w-0">
                            <h3 className="font-display text-xl sm:text-[1.45rem] font-extrabold leading-tight tracking-[-0.02em] text-[#151619]">
                              {selectedTableCert.title}
                            </h3>
                            <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.15em] text-[#777D61] tabular-nums">
                              {tableFormatLabel}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              data-testid="table-inspect-button"
                              onClick={() =>
                                handleOpenInspectionModal(selectedTableCert)
                              }
                              className="inline-flex items-center gap-2 bg-[#151619] px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#E8C92A] transition-colors hover:bg-[#0C0D10] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151619]"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Inspect PDF</span>
                            </button>

                            {activeTableDocumentUrl && (
                              <a
                                href={activeTableDocumentUrl}
                                download={getSafeDownloadFilename(
                                  selectedTableCert
                                )}
                                aria-label={`Download ${selectedTableCert.title}`}
                                className="inline-flex h-[38px] w-[38px] items-center justify-center border border-[#151619]/25 text-[#151619] transition-colors hover:border-[#151619] hover:bg-[#151619] hover:text-[#E8C92A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151619]"
                              >
                                <Download
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* REFINED EMPTY ARCHIVAL SHEET (SHOWN ONLY IF A CATEGORY HAS 0 CERTIFICATES) */
                      <div
                        data-testid="table-awaiting-certificate"
                        className="space-y-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#151619]/14 pb-3">
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#151619]/65">
                            {activeCategoryMeta
                              ? `${activeCategoryMeta.code} · ${activeCategoryMeta.title}`
                              : 'CASE ISR-001 · CERTIFICATE TRAY'}
                          </span>
                          <span className="border-[1.5px] border-[#A34B3D]/85 px-2.5 py-0.5 font-mono text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-[#A34B3D] -rotate-1">
                            AWAITING FILE
                          </span>
                        </div>

                        <div className="py-8 sm:py-11 text-center border border-dashed border-[#151619]/18 bg-[#F3F0E8]/42 px-5 sm:px-9">
                          <p className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#777D61]">
                            {activeCategoryMeta
                              ? `${activeCategoryMeta.shortLabel.toUpperCase()} SLOT · 0 ARCHIVED`
                              : 'ORIGINAL E-CERTIFICATE SLOT'}
                          </p>
                          <h3 className="mt-3 font-display text-2xl sm:text-[1.75rem] font-extrabold tracking-[-0.025em] text-[#151619]">
                            {CERTIFICATE_LAB_COPY.emptyHeadline}
                          </h3>
                          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#151619]/72">
                            {CERTIFICATE_LAB_COPY.emptySupporting}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 font-mono text-[9.5px] uppercase tracking-[0.15em] text-[#777D61]">
                          <span>SUPPORTS: IMAGE / PDF</span>
                          <span>ORIGINAL DOCUMENT FORMAT</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Mobile & Tablet Touch Zoom Controls (Only when a real certificate preview is loaded) */}
              {canMagnify && (
                <div className="mt-6 flex lg:hidden items-center gap-2 font-mono text-[10.5px]">
                  <button
                    type="button"
                    data-testid="mobile-zoom-out"
                    onClick={() =>
                      setMobileZoom((z) => clampLabZoom(z - LAB_ZOOM_STEP))
                    }
                    disabled={mobileZoom <= MIN_LAB_ZOOM}
                    aria-label="Zoom out certificate"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#F3F0E8]/20 text-[#F3F0E8] disabled:opacity-35 cursor-pointer"
                  >
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[54px] text-center text-[#E8C92A] tabular-nums">
                    {Math.round(mobileZoom * 100)}%
                  </span>
                  <button
                    type="button"
                    data-testid="mobile-zoom-in"
                    onClick={() =>
                      setMobileZoom((z) => clampLabZoom(z + LAB_ZOOM_STEP))
                    }
                    disabled={mobileZoom >= MAX_LAB_ZOOM}
                    aria-label="Zoom in certificate"
                    className="inline-flex h-10 w-10 items-center justify-center border border-[#F3F0E8]/20 text-[#F3F0E8] disabled:opacity-35 cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT 4 COLS: REFINED INVESTIGATOR NOTES & OPTICAL TOOLS */}
            <div className="lg:col-span-4 space-y-7">
              <div
                key={`notes-${tableTransitionKey}`}
                className="animate-lab-category-swap space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#777D61]">
                    INVESTIGATOR NOTES
                  </p>
                  {selectedTableCert && activeTableCategoryMeta && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#E8C92A]">
                      {activeTableCategoryMeta.code} ·{' '}
                      {activeTableCategoryMeta.shortLabel}
                    </span>
                  )}
                </div>

                {selectedTableCert && activeTableCategoryMeta ? (
                  <div className="space-y-4">
                    <dl className="divide-y divide-[#F3F0E8]/10 border-y border-[#F3F0E8]/12 text-sm">
                      <div className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                          ISSUER
                        </dt>
                        <dd className="text-right font-medium text-[#F3F0E8]">
                          {selectedTableCert.issuer}
                        </dd>
                      </div>

                      {selectedTableCert.program && (
                        <div className="flex items-baseline justify-between gap-4 py-2.5">
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                            PROGRAM
                          </dt>
                          <dd className="text-right text-[13px] leading-snug text-[#F3F0E8]/88">
                            {selectedTableCert.program}
                          </dd>
                        </div>
                      )}

                      {selectedTableCert.completionPeriod && (
                        <div className="flex items-baseline justify-between gap-4 py-2.5">
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                            PERIOD
                          </dt>
                          <dd className="text-right font-mono text-xs text-[#F3F0E8]/92 tabular-nums">
                            {selectedTableCert.completionPeriod}
                          </dd>
                        </div>
                      )}

                      {selectedTableCert.issueDate && (
                        <div className="flex items-baseline justify-between gap-4 py-2.5">
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                            ISSUE DATE
                          </dt>
                          <dd className="text-right font-mono text-xs text-[#F3F0E8]/92 tabular-nums">
                            {selectedTableCert.issueDate}
                          </dd>
                        </div>
                      )}

                      {selectedTableCert.predicate && (
                        <div className="flex items-baseline justify-between gap-4 py-2.5">
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                            PREDICATE
                          </dt>
                          <dd className="text-right font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#E8C92A]">
                            {selectedTableCert.predicate}
                          </dd>
                        </div>
                      )}

                      {activeTableCertNumber && (
                        <div className="flex items-baseline justify-between gap-4 py-2.5">
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#777D61] shrink-0">
                            CERTIFICATE NO.
                          </dt>
                          <dd className="font-mono text-xs text-[#E8C92A] text-right break-all">
                            {activeTableCertNumber}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {activeTableVerificationUrl && (
                      <a
                        href={activeTableVerificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#E8C92A] hover:text-[#F3F0E8] transition-colors"
                      >
                        <ShieldCheck
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>Verify Official Credential</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xl sm:text-[1.4rem] font-display font-bold leading-snug text-[#F3F0E8]">
                      {activeCategoryMeta
                        ? activeCategoryMeta.title
                        : 'Original E-Certificates Only'}
                    </p>
                    <p className="text-sm leading-relaxed text-[#F3F0E8]/74">
                      {activeCategoryMeta
                        ? activeCategoryMeta.description
                        : 'This unit archives strictly authentic electronic certificates preserved at their original aspect ratio.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Optical Instrument Controls */}
              <div className="space-y-3 border-t border-[#F3F0E8]/12 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#777D61]">
                    OPTICAL INSTRUMENTS
                  </p>
                  {canMagnify && (
                    <span className="hidden lg:inline font-mono text-[9.5px] tracking-[0.12em] text-[#777D61]">
                      HOVER SHEET · 2.1X
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    data-testid="lab-magnifier-toggle"
                    disabled={!canMagnify}
                    aria-pressed={isMagnifierActive}
                    title={
                      canMagnify
                        ? 'Toggle cursor magnifying glass'
                        : 'Magnifier activates when a certificate preview is loaded'
                    }
                    onClick={() => {
                      if (!canMagnify) return;
                      setMagnifierEnabled((prev) => !prev);
                      setLensPos(null);
                    }}
                    className={`hidden lg:inline-flex items-center gap-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] ${
                      !canMagnify
                        ? 'border-[#F3F0E8]/12 text-[#F3F0E8]/35 cursor-not-allowed'
                        : isMagnifierActive
                          ? 'border-[#E8C92A] bg-[#E8C92A]/12 text-[#E8C92A] cursor-pointer'
                          : 'border-[#F3F0E8]/20 text-[#F3F0E8]/75 hover:border-[#F3F0E8]/45 cursor-pointer'
                    }`}
                  >
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Magnifier {isMagnifierActive ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="lab-document-scan-button"
                    disabled={!canScanTablePdf}
                    aria-expanded={reportOpen}
                    onClick={handleDocumentScan}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] ${
                      !canScanTablePdf
                        ? 'border-[#F3F0E8]/12 text-[#F3F0E8]/35 cursor-not-allowed'
                        : scanActive || reportOpen
                          ? 'border-[#E8C92A] bg-[#E8C92A]/14 text-[#E8C92A] cursor-pointer'
                          : 'border-[#F3F0E8]/20 text-[#F3F0E8]/80 hover:border-[#E8C92A] hover:text-[#E8C92A] cursor-pointer'
                    }`}
                  >
                    <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{scanActive ? 'Scanning…' : 'Document Scan'}</span>
                  </button>

                  {selectedTableCert &&
                    defaultFeaturedCert &&
                    selectedTableCert.id !== defaultFeaturedCert.id && (
                      <button
                        type="button"
                        data-testid="lab-reset-featured"
                        onClick={() => {
                          setActiveCategory('all');
                          setSelectedTableCert(defaultFeaturedCert);
                          setMobileZoom(MIN_LAB_ZOOM);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F3F0E8]/65 hover:text-[#E8C92A] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Featured</span>
                      </button>
                    )}
                </div>

                {/* Dynamic PDF.js File Analysis Report (Forensic Annotation Panel) */}
                <FileAnalysisReportPanel
                  open={reportOpen}
                  scanning={analysisLoading}
                  report={analysisReport}
                  error={analysisError}
                  onClose={() => setReportOpen(false)}
                />
              </div>

              {/* Subtle Archival Quote — Minimal, Non-Dominating */}
              <div className="border-t border-[#F3F0E8]/10 pt-4 space-y-1.5">
                <p className="lab-handwriting text-[13.5px] leading-relaxed text-[#E9E2D4]/68">
                  &ldquo;{CERTIFICATE_LAB_COPY.investigatorQuote}&rdquo;
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#777D61]/85">
                  ARCHIVAL INTEGRITY · UNIT ISR-001
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Certificate Classification Navigation (Active Real Categories Only) */}
          <nav
            aria-label="Certificate classification navigation"
            data-testid="certificate-classification-nav"
            className="mt-14 pt-6 border-t border-[#F3F0E8]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#777D61]">
                CERTIFICATE CLASSIFICATIONS
              </span>
              <button
                type="button"
                data-testid="category-nav-all"
                aria-pressed={activeCategory === 'all'}
                onClick={() => handleSelectCategory('all')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] ${
                  activeCategory === 'all'
                    ? 'border-[#E8C92A] bg-[#E8C92A]/14 text-[#E8C92A] font-bold'
                    : 'border-[#F3F0E8]/14 text-[#F3F0E8]/60 hover:border-[#F3F0E8]/35 hover:text-[#F3F0E8]'
                }`}
              >
                <span>ALL</span>
                <span className="tabular-nums opacity-85">
                  ({indexedCertificates.length})
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {CERTIFICATE_CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.id;
                const count = categoryCounts[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid={`category-nav-${cat.id}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C92A] ${
                      isSelected
                        ? 'border-[#E8C92A] bg-[#E8C92A]/14 text-[#E8C92A] font-bold'
                        : 'border-[#F3F0E8]/12 text-[#F3F0E8]/70 hover:border-[#E8C92A]/50 hover:text-[#F3F0E8]'
                    }`}
                  >
                    <span
                      className={
                        isSelected ? 'text-[#E8C92A]' : 'text-[#E8C92A]/80'
                      }
                    >
                      {cat.code}
                    </span>
                    <span aria-hidden="true" className="opacity-40">
                      —
                    </span>
                    <span>{cat.title}</span>
                    <span
                      className={`ml-0.5 tabular-nums text-[9.5px] ${
                        isSelected ? 'text-[#E8C92A]' : 'text-[#777D61]'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. EDITORIAL CERTIFICATE ARCHIVE GALLERY                            */}
      {/* =================================================================== */}
      {hasCertificates && (
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8C92A]">
                CERTIFICATE ARCHIVE GALLERY
              </span>
              <h3 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#F3F0E8]">
                {activeCategoryMeta
                  ? `${activeCategoryMeta.code} — ${activeCategoryMeta.shortLabel}.`
                  : 'Verified E-Certificate Collection.'}
              </h3>
            </div>

            <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#777D61] tabular-nums">
              {filteredCertificates.length}{' '}
              {filteredCertificates.length === 1 ? 'CERTIFICATE' : 'CERTIFICATES'}{' '}
              ARCHIVED
            </span>
          </div>

          {filteredCertificates.length === 0 ? (
            <div className="mt-10 border border-dashed border-[#F3F0E8]/15 bg-[#0C0D10]/55 px-6 py-12 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8C92A]">
                {activeCategoryMeta
                  ? `${activeCategoryMeta.code} — ${activeCategoryMeta.title}`
                  : 'ARCHIVE FILTER'}
              </p>
              <p className="mt-2.5 text-sm text-[#F3F0E8]/72">
                No authentic electronic certificates have been archived in this
                classification yet.
              </p>
            </div>
          ) : activeCategory === 'all' ? (
            <div
              key="gallery-all"
              data-testid="certificate-gallery-grid"
              className="mt-12 space-y-16 animate-lab-category-swap"
            >
              {/* FEATURED: INTERNSHIP CERTIFICATE */}
              {internshipCertificates.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-4 border-b border-[#F3F0E8]/10 pb-3">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E8C92A]">
                      01 · FEATURED INTERNSHIP CERTIFICATE
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] tabular-nums">
                      {internshipCertificates.length} FILE
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {internshipCertificates.map((cert, idx) => (
                      <div key={cert.id} className="lg:col-span-7">
                        {renderGalleryCard(cert, idx, { featuredWide: true })}
                      </div>
                    ))}
                    <div className="lg:col-span-5 lg:pt-8 space-y-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#777D61]">
                        EXHIBIT NOTE · 01
                      </p>
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#F3F0E8]/78">
                        Completed industrial internship (Praktek Kerja Lapangan)
                        at{' '}
                        <span className="text-[#F3F0E8] font-medium">
                          PT Digital Hasanah Indonesia
                        </span>{' '}
                        from January 2024 to March 2024 with a final predicate
                        of{' '}
                        <span className="font-mono text-xs font-bold text-[#E8C92A]">
                          BAIK
                        </span>
                        .
                      </p>
                      <p className="font-mono text-[10.5px] text-[#777D61]">
                        Original A4 landscape PDF preserved uncropped and
                        available for full inspection or download.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SHORT COURSE COLLECTION (4 CERTIFICATES) */}
              {shortCourseCertificates.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-4 border-b border-[#F3F0E8]/10 pb-3">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E8C92A]">
                      02 · SHORT COURSE COLLECTION
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777D61] tabular-nums">
                      {shortCourseCertificates.length} FILES
                    </span>
                  </div>

                  {/* Max 3 cols desktop, 2 cols tablet, 1 col mobile — preserving natural 16:9 & A4 proportions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
                    {shortCourseCertificates.map((cert, idx) => (
                      <div
                        key={cert.id}
                        className={idx === 1 ? 'lg:mt-6' : idx === 3 ? 'lg:-mt-2' : ''}
                      >
                        {renderGalleryCard(cert, idx)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Single-Category Filtered Editorial Grid */
            <div
              key={`gallery-${activeCategory}`}
              data-testid="certificate-gallery-grid"
              className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-start animate-lab-category-swap"
            >
              {filteredCertificates.map((cert, idx) => (
                <div key={cert.id} className={idx === 1 ? 'lg:mt-5' : ''}>
                  {renderGalleryCard(cert, idx)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Document Inspection Mode Lightbox */}
      <ForensicInspectionModal
        certificate={inspectingCert}
        onClose={() => setInspectingCert(null)}
      />
    </section>
  );
}
