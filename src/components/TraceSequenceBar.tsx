import { Check, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import type { PortfolioLocation } from '../data/locations';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { formatVisitedProgressLabel } from '../utils/operationTrace';
import { getSiteClassification } from '../utils/traceMap';

interface TraceSequenceBarProps {
  /** Always receives all chronological locations to preserve full 4-site story context. */
  locations: PortfolioLocation[];
  /** IDs matching the active category filter (locations outside render cleanly muted). */
  matchingLocationIds: Set<string>;
  /** User-selected location displayed in the Location Dossier. */
  selectedLocationId: string | null;
  /** Waypoint ID currently occupied by the deployed patrol unit. */
  patrolCurrentSiteId?: string | null;
  /** Location IDs actually reached by the patrol vehicle during the current browser session. */
  visitedLocationIds?: Set<string>;
  /** Transiently set when a site is newly stamped on arrival for a single stamp animation. */
  justStampedLocationId?: string | null;
  /** True once Section 02 has entered the viewport for one-time reveal. */
  hasEnteredViewport?: boolean;
  onSelectLocation: (location: PortfolioLocation) => void;
  onResetFilter?: () => void;
}

export function TraceSequenceBar({
  locations,
  matchingLocationIds,
  selectedLocationId,
  patrolCurrentSiteId = null,
  visitedLocationIds = new Set<string>(),
  justStampedLocationId = null,
  hasEnteredViewport = true,
  onSelectLocation,
  onResetFilter,
}: TraceSequenceBarProps) {
  const reducedMotion = useReducedMotion();
  const matchingCount = matchingLocationIds.size;
  const visitedCount = locations.reduce(
    (sum, loc) => sum + (visitedLocationIds.has(loc.id) ? 1 : 0),
    0
  );
  const visitedProgressLabel = formatVisitedProgressLabel(
    visitedCount,
    locations.length
  );

  return (
    <div
      data-testid="trace-sequence-section"
      className="mt-12 pt-8 border-t border-[#F1EEE4]/10"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-7">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5D52A]">
            TRACE SEQUENCE // WAYPOINT ROUTE
          </p>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E9690] tabular-nums">
            {matchingCount === locations.length
              ? `${locations.length} NODES PLOTTED`
              : `${matchingCount} OF ${locations.length} IN FILTER`}
          </span>
          <span
            data-testid="visited-progress-readout"
            data-visited-count={visitedCount}
            data-total-count={locations.length}
            className={`font-mono text-[10px] font-semibold uppercase tracking-[0.14em] tabular-nums ${
              visitedCount > 0 ? 'text-[#F5D52A]' : 'text-[#7E8680]'
            }`}
          >
            SESSION {visitedProgressLabel}
          </span>
        </div>

        <p className="font-mono text-[10.5px] text-[#7E8680]">
          Chronological trace sequence — not a turn-by-turn road route.
        </p>
      </div>

      {matchingCount === 0 ? (
        <div
          data-testid="trace-sequence-empty"
          className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pl-5 py-3"
        >
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-px bg-gradient-to-b from-[#F5D52A]/70 to-transparent"
          />
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#F1EEE4]">
              NO WAYPOINT NODES MATCH THIS FILTER
            </p>
            <p className="mt-1 text-sm text-[#9DA5A0]">
              Reset the category filter to restore all four documented investigation coordinates.
            </p>
          </div>
          {onResetFilter && (
            <button
              type="button"
              onClick={onResetFilter}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#F5D52A] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#050608] transition-colors hover:bg-[#FCE254] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show All Places</span>
            </button>
          )}
        </div>
      ) : (
        <div
          role="list"
          aria-label="Trace sequence waypoint nodes"
          className="relative"
        >
          {/* Thin Dashed Vertical Connecting Route (Mobile) */}
          {locations.length > 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none md:hidden absolute top-6 bottom-6 left-[21px] border-l border-dashed border-[#F5D52A]/35"
            />
          )}

          <div
            className={`grid grid-cols-1 gap-5 md:gap-x-6 md:gap-y-7 ${
              locations.length === 1
                ? 'md:grid-cols-1 max-w-md'
                : locations.length === 2
                  ? 'md:grid-cols-2'
                  : locations.length === 3
                    ? 'md:grid-cols-3'
                    : 'md:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {locations.map((loc, idx) => {
              const isSelected = loc.id === selectedLocationId;
              const isInFilter = matchingLocationIds.has(loc.id);
              const isPatrolHere = isInFilter && loc.id === patrolCurrentSiteId;
              const isVisited = visitedLocationIds.has(loc.id);
              const isNewlyStamped = justStampedLocationId === loc.id;
              const classification = getSiteClassification(loc);
              const isLastOverall = idx === locations.length - 1;
              const isEndOfTabletRow = locations.length === 4 && idx % 2 === 1;

              return (
                <motion.div
                  key={loc.id}
                  role="listitem"
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={
                    hasEnteredViewport
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 12 }
                  }
                  transition={{
                    duration: 0.36,
                    delay: reducedMotion ? 0 : 0.12 + idx * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative"
                >
                  <button
                    type="button"
                    onClick={() => onSelectLocation(loc)}
                    aria-pressed={isSelected}
                    data-testid={`location-item-${loc.id}`}
                    data-in-filter={isInFilter ? 'true' : 'false'}
                    data-patrol-current={isPatrolHere ? 'true' : 'false'}
                    data-visited={isVisited ? 'true' : 'false'}
                    className={`group relative flex md:flex-col items-start gap-4 md:gap-3.5 w-full text-left py-1 md:py-0 transition-all duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D52A] ${
                      !isInFilter
                        ? 'opacity-35 hover:opacity-75 text-[#8E9690]'
                        : isSelected
                          ? 'text-[#F1EEE4]'
                          : 'text-[#A4B0A0] hover:text-[#F1EEE4]'
                    }`}
                  >
                    {/* Circular Waypoint Node + Quiet Record Code + Per-Row Dashed Connector */}
                    <div className="relative z-10 flex items-center gap-3 shrink-0 md:w-full">
                      <motion.span
                        initial={reducedMotion ? false : { scale: 0.84 }}
                        animate={
                          hasEnteredViewport
                            ? { scale: isSelected ? 1.04 : 1 }
                            : { scale: 0.84 }
                        }
                        transition={{
                          duration: 0.32,
                          delay: reducedMotion ? 0 : 0.16 + idx * 0.09,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-xs font-extrabold tabular-nums transition-colors duration-250 ${
                          isVisited && isSelected
                            ? 'bg-[#F5D52A] text-[#050608] ring-1 ring-offset-4 ring-offset-[#0E1013] ring-[#F5D52A]'
                            : isVisited
                              ? 'bg-[#F5D52A] text-[#050608] shadow-[0_0_16px_rgba(245,213,42,0.28)]'
                              : isSelected
                                ? 'bg-[#F5D52A]/16 text-[#F5D52A] border border-[#F5D52A] ring-1 ring-offset-4 ring-offset-[#0E1013] ring-[#F5D52A]/55'
                                : isPatrolHere
                                  ? 'bg-[#F5D52A]/12 text-[#F5D52A] border border-[#F5D52A]/85'
                                  : 'bg-[#0B0D10] text-[#E3E0D6] border border-[#F5D52A]/30 group-hover:border-[#F5D52A]/85 group-hover:text-[#F5D52A]'
                        }`}
                      >
                        {classification.siteNumber}
                        {/* Subtle live beacon when patrol unit is currently positioned at this node */}
                        {isPatrolHere && (
                          <span
                            aria-hidden="true"
                            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-[#0E1013] bg-[#5CD68D]"
                          />
                        )}
                      </motion.span>

                      <span className="hidden md:inline-flex items-center gap-1.5 shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E9690]">
                        <span>{loc.recordCode}</span>
                        {loc.isCurrent && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-[#F5D52A]">CURRENT</span>
                          </>
                        )}
                      </span>

                      {!isLastOverall && (
                        <motion.span
                          aria-hidden="true"
                          initial={reducedMotion ? false : { scaleX: 0 }}
                          animate={
                            hasEnteredViewport ? { scaleX: 1 } : { scaleX: 0 }
                          }
                          transition={{
                            duration: 0.45,
                            delay: reducedMotion ? 0 : 0.24 + idx * 0.11,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          style={{ transformOrigin: 'left center' }}
                          className={`pointer-events-none flex-1 border-t border-dashed ${
                            isVisited ? 'border-[#F5D52A]/65' : 'border-[#F5D52A]/35'
                          } ${
                            isEndOfTabletRow ? 'hidden lg:block' : 'hidden md:block'
                          }`}
                        />
                      )}
                    </div>

                    {/* Open Editorial Waypoint Details (No Card Background or Border) */}
                    <div className="min-w-0 flex-1 md:w-full md:pr-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-[0.16em]">
                        <span
                          className={
                            isSelected || isPatrolHere || isVisited
                              ? 'font-bold text-[#F5D52A]'
                              : 'text-[#8E9690]'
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
                        {isVisited && (
                          <span
                            data-testid={`visited-stamp-${loc.id}`}
                            className={`trace-visited-stamp inline-flex items-center gap-1 rounded-[2px] bg-[#F5D52A]/12 px-1.5 py-[1px] font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#7BD4A0] ${
                              isNewlyStamped && !reducedMotion ? 'is-newly-stamped' : ''
                            }`}
                          >
                            <Check className="h-2.5 w-2.5 text-[#F5D52A]" aria-hidden="true" />
                            <span>VISITED</span>
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-1 font-display text-[15.5px] font-bold leading-snug transition-colors ${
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

                      {/* Minimal Active Selection Underline */}
                      <span
                        aria-hidden="true"
                        className={`mt-2.5 block h-[1.5px] transition-all duration-300 ${
                          isSelected
                            ? 'w-12 bg-[#F5D52A]'
                            : isVisited
                              ? 'w-8 bg-[#F5D52A]/75'
                              : isPatrolHere
                                ? 'w-8 bg-[#5CD68D]/70'
                                : 'w-4 bg-[#F1EEE4]/14 group-hover:w-8 group-hover:bg-[#F5D52A]/50'
                        }`}
                      />
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
