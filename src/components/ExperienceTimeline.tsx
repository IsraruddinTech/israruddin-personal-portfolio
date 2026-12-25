import { ExternalLink, MapPin } from 'lucide-react';
import { portfolioLocations } from '../data/locations';
import { buildGoogleMapsSearchUrl, getLocationMapsQuery } from '../utils/mapLinks';
import { DigitalStamp } from './motion/DigitalStamp';
import { EvidenceReveal } from './motion/EvidenceReveal';
import { StaggeredHeading } from './motion/StaggeredHeading';

interface ExperienceTimelineProps {
  onJumpToMapLocation: (locationId: string) => void;
}

export function ExperienceTimeline({
  onJumpToMapLocation,
}: ExperienceTimelineProps) {
  return (
    <section
      id="records"
      aria-labelledby="records-heading"
      className="relative bg-[#F1EEE4] py-24 sm:py-28 lg:py-32 text-[#111315] dark:bg-[#16181B] dark:text-[#F1EEE4] border-t border-[#111315]/10 dark:border-[#F1EEE4]/10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#C94040] dark:text-[#F5D52A]">
                03 // CLASSIFIED TIMELINE
              </span>
              <DigitalStamp label="VERIFIED HISTORY" tone="ink" tilted={false} size="sm" />
            </div>

            <StaggeredHeading
              as="h2"
              id="records-heading"
              lines={['PROFESSIONAL RECORDS']}
              className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.01] tracking-[-0.03em] text-[#111315] dark:text-[#F1EEE4]"
            />
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[#464A4F] dark:text-[#A4B0A0]">
            Academic foundations, hands-on IT operations, and technology industry internship — documented chronologically and cross-linked to the Field Map.
          </p>
        </div>

        {/* Classified Record Sheets */}
        <ol className="mt-14 space-y-5">
          {portfolioLocations.map((record, index) => {
            const mapsUrl = buildGoogleMapsSearchUrl(getLocationMapsQuery(record));
            return (
              <li key={record.id}>
                <EvidenceReveal delay={index * 0.06}>
                  <article className="group relative grid grid-cols-1 lg:grid-cols-[224px_1fr_auto] gap-6 rounded-2xl border border-[#111315]/14 bg-[#FAF8F2] p-6 sm:p-7 transition-colors hover:border-[#111315]/35 dark:border-[#F1EEE4]/12 dark:bg-[#1C1F24] dark:hover:border-[#F5D52A]/50">
                    {/* Left Record Metadata Column: Code -> Category -> Large Centered Logo (if present) -> Record Number */}
                    <div className="flex flex-col justify-between gap-4 border-b border-[#111315]/10 pb-5 lg:border-r lg:border-b-0 lg:pb-0 lg:pr-6 dark:border-[#F1EEE4]/10">
                      <div className="flex items-start justify-between gap-3 lg:block">
                        <div>
                          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#5B6066] dark:text-[#A4B0A0]">
                            {record.recordCode}
                          </span>
                          <div className="mt-1 flex items-center gap-2">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: record.accentColor }}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#111315] dark:text-[#F1EEE4]">
                              {record.displayLabel}
                            </span>
                          </div>
                        </div>

                        {/* Mobile compact number when no logo is present */}
                        {!record.logo && (
                          <div className="flex items-center gap-2 lg:hidden">
                            {record.isCurrent ? (
                              <DigitalStamp label="CURRENT" tone="red" tilted={false} size="sm" />
                            ) : (
                              <span className="font-display text-3xl font-extrabold text-[#111315]/15 dark:text-[#F1EEE4]/15">
                                {record.orderLabel}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Institutional / Organization Logo — horizontally centered in left metadata column */}
                      {record.logo && (
                        <div className="my-2 flex justify-center lg:my-3">
                          <div
                            data-testid={`record-logo-${record.id}`}
                            className={`group/logo relative flex shrink-0 items-center justify-center transition-all duration-300 ${
                              record.logo.orientation === 'horizontal'
                                ? 'h-[74px] w-[136px] sm:h-[84px] sm:w-[152px] lg:h-[94px] lg:w-[172px] rounded-[11px] p-1.5 sm:p-2'
                                : 'h-[94px] w-[94px] sm:h-[112px] sm:w-[112px] lg:h-[126px] lg:w-[126px] rounded-[16px] p-2'
                            } ${
                              record.logo.surface === 'light'
                                ? 'border border-[#F5D52A]/55 bg-white shadow-[0_12px_28px_-14px_rgba(17,19,21,0.58)] hover:border-[#F5D52A] hover:shadow-[0_16px_32px_-12px_rgba(245,213,42,0.3)] dark:border-[#F5D52A]/45 dark:bg-white dark:hover:border-[#F5D52A]'
                                : 'border border-[#F5D52A]/42 bg-[#22262C] bg-[radial-gradient(circle_at_50%_45%,rgba(241,238,228,0.1),transparent_74%)] shadow-[0_14px_30px_-14px_rgba(17,19,21,0.68)] hover:border-[#F5D52A]/90 hover:shadow-[0_18px_36px_-12px_rgba(245,213,42,0.28)] dark:border-[#F5D52A]/38 dark:bg-[#23272D]'
                            }`}
                          >
                            <img
                              src={record.logo.src}
                              alt={record.logo.alt}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain object-center transition-transform duration-300 ease-out group-hover/logo:scale-[1.03] motion-reduce:group-hover/logo:scale-100"
                            />
                          </div>
                        </div>
                      )}

                      {/* Bottom Record Number / Status */}
                      <div
                        className={`items-center justify-between gap-2 ${
                          record.logo ? 'flex' : 'hidden lg:flex'
                        }`}
                      >
                        <span className="font-display text-3xl font-extrabold leading-none text-[#111315]/18 dark:text-[#F1EEE4]/18">
                          {record.orderLabel}
                        </span>
                        {record.isCurrent && (
                          <DigitalStamp label="CURRENT" tone="red" tilted={false} size="sm" />
                        )}
                      </div>
                    </div>

                    {/* Center Record Body — clean primary information column */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#111315] dark:text-[#F1EEE4] whitespace-normal break-normal">
                          {record.name}
                        </h3>
                        {record.additionalName && (
                          <span className="font-mono text-xs text-[#5B6066] dark:text-[#A4B0A0]">
                            ({record.additionalName})
                          </span>
                        )}
                      </div>

                      {(record.educationLevel || record.major) &&
                        (record.studyMajorBadge ? (
                          <p className="mt-1 font-mono text-xs font-semibold leading-relaxed text-[#5B6066] dark:text-[#A4B0A0]">
                            <span>{record.educationLevel}</span>
                            {record.major && (
                              <>
                                <span className="mx-1.5 opacity-60">·</span>
                                <span className="text-[#8A6D00] dark:text-[#F5D52A]">
                                  {record.major}
                                </span>
                              </>
                            )}
                          </p>
                        ) : (
                          <p className="mt-1 font-mono text-xs font-semibold text-[#C94040] dark:text-[#F5D52A]">
                            {record.educationLevel}
                            {record.major ? ` · ${record.major}` : ''}
                          </p>
                        ))}

                      {record.studyMajorBadge && (
                        <div
                          data-testid={`study-major-badge-${record.id}`}
                          className="mt-2.5 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-[#111315]/15 bg-[#111315]/[0.04] px-2.5 py-1 font-mono text-[10.5px] tracking-wider dark:border-[#F5D52A]/35 dark:bg-[#F5D52A]/10"
                        >
                          <span className="font-bold uppercase text-[#5B6066] dark:text-[#A4B0A0]">
                            STUDY MAJOR
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-[#111315]/25 dark:text-[#F5D52A]/45"
                          >
                            //
                          </span>
                          <span className="font-bold uppercase text-[#111315] dark:text-[#F5D52A]">
                            {record.studyMajorBadge}
                          </span>
                        </div>
                      )}

                      <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#34383D] dark:text-[#D1D5D1]">
                        {record.description}
                      </p>

                      {/* Complete Unclipped Address */}
                      <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#111315]/10 bg-[#F1EEE4]/80 px-3.5 py-2.5 dark:border-[#F1EEE4]/10 dark:bg-[#141619]">
                        <MapPin
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C94040] dark:text-[#F5D52A]"
                          aria-hidden="true"
                        />
                        <p className="font-mono text-xs leading-relaxed text-[#3E4247] dark:text-[#B9C0BA] whitespace-normal break-normal [overflow-wrap:anywhere]">
                          {record.address}
                        </p>
                      </div>
                    </div>

                    {/* Right Action Column */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-start lg:justify-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onJumpToMapLocation(record.id)}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#111315] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#F5D52A] transition-colors hover:bg-[#24272B] dark:bg-[#F5D52A] dark:text-[#111315] dark:hover:bg-[#FCE254] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A]"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View on Map</span>
                      </button>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#111315]/18 px-3.5 py-2 font-mono text-[11px] font-semibold text-[#111315] transition-colors hover:border-[#111315] dark:border-[#F1EEE4]/18 dark:text-[#F1EEE4] dark:hover:border-[#F5D52A] dark:hover:text-[#F5D52A]"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>Google Maps</span>
                      </a>
                    </div>
                  </article>
                </EvidenceReveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
