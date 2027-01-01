interface DocumentScanBeamProps {
  active: boolean;
  cycle: number;
  reducedMotion?: boolean;
}

/**
 * Single crisp forensic-yellow horizontal scanning line with a subtle trailing
 * light sweep moving smoothly top-to-bottom across the document (~850ms).
 * Strictly decorative — never alters original document colors or flashes.
 */
export function DocumentScanBeam({
  active,
  cycle,
  reducedMotion = false,
}: DocumentScanBeamProps) {
  if (!active) return null;

  return (
    <div
      key={cycle}
      data-testid="document-scan-beam"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {!reducedMotion ? (
        <div className="animate-lab-document-scan absolute inset-x-0 h-14 -translate-y-full">
          {/* Subtle warm forensic-yellow trailing light sweep */}
          <div className="h-full w-full bg-gradient-to-b from-transparent via-[#E8C92A]/12 to-[#E8C92A]/22" />
          {/* Crisp 2px forensic-yellow scanning line */}
          <div className="h-[2px] w-full bg-[#E8C92A] shadow-[0_0_12px_rgba(232,201,42,0.85)]" />
        </div>
      ) : (
        <div className="absolute inset-0 ring-2 ring-inset ring-[#E8C92A]/65" />
      )}
    </div>
  );
}
