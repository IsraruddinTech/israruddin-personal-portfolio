import type { LocationFilter, PortfolioLocation } from '../data/locations';
import type { SkillCategoryId, SkillItem } from '../data/skills';

export function filterJourneyLocations(
  locations: PortfolioLocation[],
  filter: LocationFilter
): PortfolioLocation[] {
  if (filter === 'all') {
    return locations;
  }
  return locations.filter((loc) => loc.category === filter);
}

export function getFilteredSkills(
  skills: SkillItem[],
  activeCategory: SkillCategoryId
): SkillItem[] {
  if (activeCategory === 'all') {
    return skills;
  }
  return skills.filter((skill) => skill.category === activeCategory);
}
