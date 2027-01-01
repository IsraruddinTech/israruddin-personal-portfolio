import { RotateCcw } from 'lucide-react';
import type { PortfolioLocation } from '../data/locations';
import { getSiteClassification } from '../utils/traceMap';

interface TraceSequenceBarProps {
  locations: PortfolioLocation[];
  selectedLocationId: string | null;
  onSelectLocation: (location: PortfolioLocation) => void;
  onResetFilter?: () => void;
}

export function TraceSequenceBar({
  locations,
  selectedLocationId,
  onSelectLocation,
  onResetFilter,
}: TraceSequenceBarProps) {
  return (
    <div
      data-testid="trace-sequence-section"
      className="mt-10 pt-8 border-t border-[#F1EEE4]/10"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5D52A]">
            TRACE SEQUENCE // LOCATION RECORDS
          </p>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E9690] tabular-nums">
            {locations.length} {locations.length === 1 ? 'SITE' : 'SITES'} IN VIEW
          </span>
        </div>

        <p className="font-mono text-[10.5px] text-[#7E8680]">
          Documented chronological progression — not a daily commute route.
        </p>
      </div>

      {locations.length === 0 ? (
        <div
          data-testid="trace-sequence-empty"
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-dashed border-[#F1EEE4]/16 bg-[#15171A] px-5 py-6"
        >
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#F1EEE4]">
              NO LOCATION RECORDS MATCH THIS FILTER
            </p>
            <p className="mt-1 text-sm text-[#9DA5A0]">
              Reset the category filter to restore all documented investigation sites.
            </p>
          </div>
          {onResetFilter && (
            <button
              type="button"
              onClick={onResetFilter}
              className="inline-flex items-center gap-2 border border-[#F5D52A]/50 bg-[#F5D52A]/10 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F5D52A] transition-colors hover:bg-[#F5D52A] hover:text-[#111315] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show All Places</span>
            </button>
          )}
        </div>
      ) : (
        <div
          role="list"
          aria-label="Trace sequence location records"
          className="relative"
        >
          {/* Subtle Horizontal Connection Line (Desktop/Tablet) */}
          {locations.length > 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute top-[21px] left-6 right-6 border-t border-dashed border-[#F5D52A]/30"
            />
          )}

          {/* Subtle Vertical Connection Line (Mobile) */}
          {locations.length > 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none md:hidden absolute top-6 bottom-6 left-[21px] border-l border-dashed border-[#F5D52A]/30"
            />
          )}

          <div
            className={`grid grid-cols-1 gap-3 md:gap-5 ${
              locations.length === 1
                ? 'md:grid-cols-1 max-w-md'
                : locations.length === 2
                  ? 'md:grid-cols-2'
                  : locations.length === 3
                    ? 'md:grid-cols-3'
                    : 'md:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {locations.map((loc) => {
              const isSelected = loc.id === selectedLocationId;
              const classification = getSiteClassification(loc);

              return (
                <div key={loc.id} role="listitem" className="relative">
                  <button
                    type="button"
                    onClick={() => onSelectLocation(loc)}
                    aria-pressed={isSelected}
                    data-testid={`location-item-${loc.id}`}
                    className={`group relative flex md:flex-col items-start gap-3.5 md:gap-3 w-full text-left p-2.5 md:p-0 md:pt-0 md:pb-3 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D52A] ${
                      isSelected
                        ? 'text-[#F1EEE4]'
                        : 'text-[#A4B0A0] hover:text-[#F1EEE4]'
                    }`}
                  >
                    {/* Numbered Sequence Node */}
                    <div className="relative z-10 flex items-center gap-2.5 shrink-0">
                      <span
                        className={`relative flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-extrabold tabular-nums transition-all duration-200 ${
                          isSelected
                            ? 'bg-[#F5D52A] text-[#111315] ring-4 ring-[#F5D52A]/20 scale-[1.04]'
                            : 'bg-[#141619] text-[#F1EEE4] border border-[#F1EEE4]/25 group-hover:border-[#F5D52A]/75'
                        }`}
                      >
                        {classification.siteNumber}
                      </span>

                      <span className="hidden md:inline-flex items-center gap-1.5 bg-[#0E1013] pl-1 pr-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E9690]">
                        <span>{loc.recordCode}</span>
                        {loc.isCurrent && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-[#F5D52A]">CURRENT</span>
                          </>
                        )}
                      </span>
                    </div>

                    {/* Text Details */}
                    <div className="min-w-0 flex-1 md:w-full md:pr-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-[0.15em]">
                        <span
                          className={
                            isSelected ? 'font-bold text-[#F5D52A]' : 'text-[#8E9690]'
                          }
                        >
                          {classification.roleLabel}
                        </span>
                        <span className="md:hidden text-[#7E8680]" aria-hidden="true">
                          ·
                        </span>
                        <span className="md:hidden text-[#8E9690]">{loc.recordCode}</span>
                        {loc.isCurrent && (
                          <span className="md:hidden font-bold text-[#F5D52A]">
                            · CURRENT
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-1 font-display text-[15px] font-bold leading-snug transition-colors ${
                          isSelected
                            ? 'text-[#F1EEE4]'
                            : 'text-[#D6D4CC] group-hover:text-[#F1EEE4]'
                        }`}
                      >
                        {loc.name}
                      </p>

                      <p className="mt-0.5 font-mono text-[11px] leading-relaxed text-[#7E8680] line-clamp-2">
                        {loc.shortArea}
                      </p>

                      {/* Quiet Active Selection Rule */}
                      <span
                        aria-hidden="true"
                        className={`mt-2.5 block h-[2px] transition-all duration-300 ${
                          isSelected
                            ? 'w-12 bg-[#F5D52A]'
                            : 'w-5 bg-[#F1EEE4]/12 group-hover:w-8 group-hover:bg-[#F5D52A]/45'
                        }`}
                      />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
