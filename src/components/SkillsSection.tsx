import { useState } from 'react';
import {
  skillCategories,
  skillsList,
  type SkillCategoryId,
} from '../data/skills';
import { getFilteredSkills } from '../utils/portfolioFilters';
import { DigitalStamp } from './motion/DigitalStamp';
import { StaggeredHeading } from './motion/StaggeredHeading';
import { TechIcon } from './TechIcons';

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategoryId>('all');
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);

  const visibleSkills = getFilteredSkills(skillsList, activeCategory);
  const hoveredSkill =
    skillsList.find((s) => s.id === hoveredSkillId) ?? visibleSkills[0] ?? skillsList[0];

  return (
    <section
      id="skills"
      aria-labelledby="skills-toolkit-heading"
      className="bg-[#111315] py-24 sm:py-28 lg:py-32 text-[#F1EEE4] overflow-hidden bg-forensic-grid-dark border-t border-[#F1EEE4]/10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F5D52A]">
                06 // DEVELOPER TOOLKIT
              </span>
              <DigitalStamp label="FIELD KIT" tone="muted" tilted={false} size="sm" />
            </div>

            <StaggeredHeading
              as="h2"
              id="skills-toolkit-heading"
              lines={['TOOLS & EQUIPMENT']}
              className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.01] tracking-[-0.03em] text-[#F1EEE4]"
            />
          </div>

          {/* Interactive Category Switcher */}
          <div
            role="tablist"
            aria-label="Filter toolkit categories"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#F1EEE4]/14 bg-[#191C20] p-1.5 shrink-0"
          >
            {skillCategories.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-lg px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] ${
                    selected
                      ? 'bg-[#F5D52A] text-[#111315]'
                      : 'text-[#A4B0A0] hover:text-[#F1EEE4]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Forensic Metadata Inspector Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-[#F1EEE4]/14 bg-[#171A1E]/80 px-4 py-3.5 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[#88908A]">ACTIVE TOOL:</span>
            <span className="font-bold text-[#F5D52A]">{hoveredSkill.name}</span>
            <span aria-hidden="true" className="text-[#F1EEE4]/30">
              //
            </span>
            <span className="text-[#D4D9D4]">{hoveredSkill.role}</span>
          </div>
          <span className="uppercase tracking-wider text-[#A4B0A0]">
            {hoveredSkill.categoryLabel}
          </span>
        </div>

        {/* Architectural Equipment Grid (zero fake percentages, zero uniform white cards) */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 border-l border-t border-[#F1EEE4]/12">
          {visibleSkills.map((skill) => {
            const isHovered = hoveredSkillId === skill.id;
            return (
              <button
                key={skill.id}
                type="button"
                onMouseEnter={() => setHoveredSkillId(skill.id)}
                onFocus={() => setHoveredSkillId(skill.id)}
                onClick={() => setHoveredSkillId(skill.id)}
                title={
                  skill.detail ? `${skill.name} — ${skill.detail}` : `${skill.name} — ${skill.role}`
                }
                className={`group relative flex flex-col items-start justify-between gap-6 border-r border-b border-[#F1EEE4]/12 p-5 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F5D52A] ${
                  isHovered
                    ? 'bg-[#F5D52A] text-[#111315]'
                    : 'bg-[#14171A] text-[#F1EEE4] hover:bg-[#1E2228]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <TechIcon
                    skillId={skill.id}
                    className={`h-6 w-6 transition-transform duration-200 group-hover:scale-110 ${
                      isHovered ? 'text-[#111315]' : 'text-[#F5D52A]'
                    }`}
                  />
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider ${
                      isHovered ? 'text-[#111315]/75' : 'text-[#88908A]'
                    }`}
                  >
                    {skill.category.slice(0, 4)}
                  </span>
                </div>

                <div>
                  <p className="font-display text-base font-bold leading-tight">
                    {skill.name}
                  </p>
                  <p
                    className={`mt-1 text-[11px] leading-snug ${
                      isHovered ? 'text-[#111315]/80' : 'text-[#A4B0A0]'
                    }`}
                  >
                    {skill.role}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Equipment Ticker */}
      <div
        aria-label="Tools and equipment ticker"
        className="ticker-pause mt-16 border-y border-[#F1EEE4]/12 py-4 overflow-hidden select-none"
      >
        <div className="flex w-max animate-ticker">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? true : undefined}
              className="flex shrink-0 items-center"
            >
              {skillsList.map((skill) => (
                <span
                  key={`${dup}-${skill.id}`}
                  className="inline-flex items-center font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F1EEE4]/85"
                >
                  <span className="px-5">{skill.name}</span>
                  <span aria-hidden="true" className="text-[#F5D52A]">
                    //
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
