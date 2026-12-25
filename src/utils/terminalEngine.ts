export interface TerminalLine {
  id: string;
  kind: 'command' | 'output' | 'accent' | 'error' | 'muted';
  text: string;
}

export interface TerminalExecutionResult {
  action: 'append' | 'clear';
  lines: TerminalLine[];
}

export const QUICK_COMMANDS = [
  'help',
  'whoami',
  'objective',
  'status',
  'places',
  'cases',
  'tools',
  'socials',
  'clear',
] as const;

export const INITIAL_TERMINAL_LINES: TerminalLine[] = [
  { id: 'init-1', kind: 'command', text: 'whoami' },
  {
    id: 'init-2',
    kind: 'output',
    text: 'Information Systems Student & Web Developer',
  },
  { id: 'init-3', kind: 'command', text: 'objective' },
  { id: 'init-4', kind: 'output', text: 'Build meaningful digital experiences.' },
  { id: 'init-5', kind: 'command', text: 'status' },
  { id: 'init-6', kind: 'accent', text: 'ALWAYS LEARNING. ALWAYS BUILDING.' },
];

/**
 * Pure allowlisted investigation log console simulator.
 * Never evaluates arbitrary code or operating-system commands.
 */
export function executeTerminalCommand(
  rawInput: string,
  idPrefix = 'cmd'
): TerminalExecutionResult {
  const trimmed = rawInput.trim();
  const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');

  if (!normalized) {
    return { action: 'append', lines: [] };
  }

  if (normalized === 'clear' || normalized === 'cls') {
    return { action: 'clear', lines: [] };
  }

  const commandEcho: TerminalLine = {
    id: `${idPrefix}-in`,
    kind: 'command',
    text: trimmed,
  };

  const makeOut = (
    idx: number,
    text: string,
    kind: TerminalLine['kind'] = 'output'
  ): TerminalLine => ({
    id: `${idPrefix}-out-${idx}`,
    kind,
    text,
  });

  switch (normalized) {
    case 'help':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, 'Available investigation log commands:', 'accent'),
          makeOut(2, '  whoami     — Subject profile identity'),
          makeOut(3, '  objective  — Core engineering objective'),
          makeOut(4, '  status     — Active build status'),
          makeOut(5, '  places     — Field investigation locations'),
          makeOut(6, '  cases      — Evidence archive (Case 001–004)'),
          makeOut(7, '  tools      — Verified stack & equipment'),
          makeOut(8, '  socials    — Verified communication channels'),
          makeOut(9, '  clear      — Clear console logs', 'muted'),
        ],
      };

    case 'whoami':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, 'Information Systems Student & Web Developer'),
          makeOut(2, 'SUBJECT: ISRARUDDIN · FILE ISR-001 · INDONESIA', 'muted'),
        ],
      };

    case 'objective':
    case 'current-focus':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, 'Build meaningful digital experiences.'),
          makeOut(2, 'Every project has a story. Every solution leaves evidence.', 'muted'),
        ],
      };

    case 'status':
    case 'philosophy':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, 'ALWAYS LEARNING. ALWAYS BUILDING.', 'accent'),
        ],
      };

    case 'places':
    case 'journey':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, '01. SMK Letris Indonesia 2 — Pondok Benda, Pamulang (Education)'),
          makeOut(2, '02. UIN Syarif Hidayatullah Jakarta — Ciputat, Tangerang Selatan (Education)'),
          makeOut(3, '03. Apotek Parakan — Jl. Parakan No. 101e, Pamulang (Work Experience)'),
          makeOut(4, '04. PT Digital Hasanah Indonesia — Alamanda Tower, Cilandak, Jakarta Selatan (Internship)'),
        ],
      };

    case 'cases':
    case 'projects':
    case 'ls':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, 'CASE 001 · CodePath   — Educational Coding Platform'),
          makeOut(2, 'CASE 002 · MomoBites  — Food Ordering Platform'),
          makeOut(3, 'CASE 003 · MangaToon  — Digital Comic Platform'),
          makeOut(4, 'CASE 004 · CIGAP      — Digital Project / Web Application'),
        ],
      };

    case 'tools':
    case 'skills':
    case 'stack':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, 'Frontend : HTML, CSS, JavaScript, TypeScript, React, Tailwind CSS'),
          makeOut(2, 'Backend  : Node.js, Express.js, REST API'),
          makeOut(3, 'Database : PostgreSQL, SQL, Drizzle ORM, Neon'),
          makeOut(4, 'Tools    : Git, GitHub, Vercel, Figma, Google AI Studio'),
        ],
      };

    case 'socials':
    case 'contact':
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(1, 'GitHub    : https://github.com/IsraruddinTech'),
          makeOut(2, 'Instagram : @sra_ajaa'),
          makeOut(3, 'Scroll to #contact to open a channel.', 'muted'),
        ],
      };

    default:
      return {
        action: 'append',
        lines: [
          commandEcho,
          makeOut(
            1,
            `Unrecognized log command: "${trimmed}". Type "help" for available commands.`,
            'error'
          ),
        ],
      };
  }
}
