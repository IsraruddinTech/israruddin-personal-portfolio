export type SkillCategoryId = 'all' | 'frontend' | 'backend' | 'database' | 'tools';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategoryId, 'all'>;
  categoryLabel: string;
  role: string;
  detail?: string;
}

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  label: string;
}

export const skillCategories: SkillCategoryMeta[] = [
  { id: 'all', label: 'All Stack' },
  { id: 'frontend', label: 'Frontend Development' },
  { id: 'backend', label: 'Backend Development' },
  { id: 'database', label: 'Database' },
  { id: 'tools', label: 'Tools & Workflow' },
];

export const skillsList: SkillItem[] = [
  // Frontend Development
  {
    id: 'html',
    name: 'HTML',
    category: 'frontend',
    categoryLabel: 'Frontend Development',
    role: 'Semantic markup & accessibility',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'frontend',
    categoryLabel: 'Frontend Development',
    role: 'Responsive layout & motion',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'frontend',
    categoryLabel: 'Frontend Development',
    role: 'Interactive web logic',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'frontend',
    categoryLabel: 'Frontend Development',
    role: 'Type-safe frontend & backend',
  },
  {
    id: 'react',
    name: 'React',
    category: 'frontend',
    categoryLabel: 'Frontend Development',
    role: 'Component-driven interfaces',
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'frontend',
    categoryLabel: 'Frontend Development',
    role: 'Utility-first design systems',
  },

  // Backend Development
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'backend',
    categoryLabel: 'Backend Development',
    role: 'JavaScript server runtime',
  },
  {
    id: 'express',
    name: 'Express.js',
    category: 'backend',
    categoryLabel: 'Backend Development',
    role: 'Lightweight web server & routing',
  },
  {
    id: 'restapi',
    name: 'REST API',
    category: 'backend',
    categoryLabel: 'Backend Development',
    role: 'Structured HTTP endpoints',
  },

  // Database
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'database',
    categoryLabel: 'Database',
    role: 'Relational database engine',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'database',
    categoryLabel: 'Database',
    role: 'Querying & schema modeling',
  },
  {
    id: 'drizzle',
    name: 'Drizzle ORM',
    category: 'database',
    categoryLabel: 'Database',
    role: 'Type-safe SQL ORM',
  },
  {
    id: 'neon',
    name: 'Neon',
    category: 'database',
    categoryLabel: 'Database',
    role: 'Serverless Postgres hosting',
  },

  // Tools & Workflow
  {
    id: 'git',
    name: 'Git',
    category: 'tools',
    categoryLabel: 'Tools & Workflow',
    role: 'Version control workflow',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'tools',
    categoryLabel: 'Tools & Workflow',
    role: 'Collaboration & repositories',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'tools',
    categoryLabel: 'Tools & Workflow',
    role: 'Frontend deployment & previews',
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'tools',
    categoryLabel: 'Tools & Workflow',
    role: 'UI/UX wireframing & prototyping',
  },
  {
    id: 'postman',
    name: 'Postman',
    category: 'tools',
    categoryLabel: 'Tools & Workflow',
    role: 'API requests, testing & debugging',
    detail:
      'Build and test API requests, inspect responses, manage collections, and debug backend endpoints.',
  },
];
