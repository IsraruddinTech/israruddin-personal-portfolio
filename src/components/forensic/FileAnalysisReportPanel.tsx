import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, FileSearch, Loader2, X } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { PdfFileAnalysisReport } from '../../utils/pdfViewer';

interface FileAnalysisReportPanelProps {
  open: boolean;
  scanning: boolean;
  report: PdfFileAnalysisReport | null;
  error: string | null;
  onClose: () => void;
  compact?: boolean;
}

/**
 * Compact Forensic Annotation panel displaying strictly real, dynamically parsed
 * technical PDF properties from PDF.js. Never claims document authentication or
 * physical verification.
 */
export function FileAnalysisReportPanel({
  open,
  scanning,
  report,
  error,
  onClose,
  compact = false,
}: FileAnalysisReportPanelProps) {
  const reducedMotion = useReducedMotion();

  const rows: Array<{
    label: string;
    value: string;
    accent?: boolean;
    stacked?: boolean;
  }> = report
    ? [
        ...(report.fileFormat
          ? [{ label: 'FILE FORMAT', value: report.fileFormat, accent: true }]
          : []),
        ...(report.pageCount !== null
          ? [
              {
                label: 'PAGES',
                value: `${report.pageCount} ${
                  report.pageCount === 1 ? 'Page' : 'Pages'
                }`,
              },
            ]
          : []),
        ...(report.orientation
          ? [{ label: 'ORIENTATION', value: report.orientation }]
          : []),
        ...(report.dimensionsLabel
          ? [{ label: 'PAGE DIMENSIONS', value: report.dimensionsLabel }]
          : []),
        ...(report.aspectRatioLabel
          ? [{ label: 'ASPECT RATIO', value: report.aspectRatioLabel }]
          : []),
        ...(report.originalFilename
          ? [
              {
                label: 'ORIGINAL FILENAME',
                value: report.originalFilename,
                stacked: true,
              },
            ]
          : []),
      ]
    : [];

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="file-analysis-report-panel"
          data-testid="file-analysis-report"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className={`relative border border-[#E8C92A]/45 bg-[#101115] ${
            compact ? 'p-3.5' : 'p-4'
          }`}
        >
          {/* Corner Forensic Highlight Marks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t-2 border-l-2 border-[#E8C92A]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 border-[#E8C92A]"
          />

          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F3F0E8]/10">
            <div className="flex items-center gap-2 min-w-0">
              <FileSearch
                className="h-3.5 w-3.5 shrink-0 text-[#E8C92A]"
                aria-hidden="true"
              />
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8C92A] truncate">
                FILE ANALYSIS REPORT
              </p>
            </div>

            <button
              type="button"
              data-testid="close-file-analysis-report"
              onClick={onClose}
              aria-label="Close file analysis report"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center border border-[#F3F0E8]/16 text-[#F3F0E8]/70 transition-colors hover:border-[#E8C92A] hover:text-[#E8C92A] cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>

          {scanning ? (
            <div
              data-testid="file-analysis-scanning"
              className="flex items-center gap-2.5 py-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F3F0E8]/80"
            >
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-[#E8C92A]"
                aria-hidden="true"
              />
              <span>Scanning PDF structure…</span>
            </div>
          ) : error ? (
            <div
              data-testid="file-analysis-error"
              className="flex items-start gap-2.5 py-3 text-xs text-[#D8796A]"
            >
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <p className="leading-relaxed">{error}</p>
            </div>
          ) : rows.length > 0 ? (
            <dl className="mt-1 divide-y divide-[#F3F0E8]/8 font-mono text-[10.5px]">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className={
                    row.stacked
                      ? 'flex flex-col gap-1 py-2'
                      : 'flex items-baseline justify-between gap-3 py-2'
                  }
                >
                  <dt className="text-[9.5px] uppercase tracking-[0.15em] text-[#777D61] shrink-0">
                    {row.label}
                  </dt>
                  <dd
                    className={`tabular-nums ${
                      row.stacked
                        ? 'text-left text-[10px] leading-relaxed break-words'
                        : 'text-right'
                    } ${
                      row.accent
                        ? 'font-bold text-[#E8C92A]'
                        : 'text-[#F3F0E8]/90'
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F3F0E8]/60">
              No readable PDF properties available for this file.
            </p>
          )}

          <p className="mt-2.5 pt-2 border-t border-[#F3F0E8]/8 font-mono text-[9px] leading-relaxed tracking-[0.08em] text-[#777D61]">
            Technical PDF file properties read via PDF.js — separate from
            official issuer verification.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
