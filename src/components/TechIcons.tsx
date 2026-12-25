import {
  Braces,
  Cloud,
  Code2,
  Database,
  FileCode2,
  Figma,
  GitBranch,
  Github,
  Globe,
  Layers,
  Send,
  Server,
  Table2,
  Terminal,
  Triangle,
  Wind,
  Zap,
} from 'lucide-react';

interface TechIconProps {
  skillId: string;
  className?: string;
}

export function TechIcon({ skillId, className = 'h-5 w-5' }: TechIconProps) {
  switch (skillId) {
    case 'html':
      return <FileCode2 className={className} aria-hidden="true" />;
    case 'css':
      return <Layers className={className} aria-hidden="true" />;
    case 'javascript':
      return <Braces className={className} aria-hidden="true" />;
    case 'typescript':
      return <Code2 className={className} aria-hidden="true" />;
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.5" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(120 12 12)"
          />
        </svg>
      );
    case 'tailwind':
      return <Wind className={className} aria-hidden="true" />;
    case 'nodejs':
      return <Server className={className} aria-hidden="true" />;
    case 'express':
      return <Terminal className={className} aria-hidden="true" />;
    case 'restapi':
      return <Globe className={className} aria-hidden="true" />;
    case 'postgresql':
      return <Database className={className} aria-hidden="true" />;
    case 'sql':
      return <Table2 className={className} aria-hidden="true" />;
    case 'drizzle':
      return <Zap className={className} aria-hidden="true" />;
    case 'neon':
      return <Cloud className={className} aria-hidden="true" />;
    case 'git':
      return <GitBranch className={className} aria-hidden="true" />;
    case 'github':
      return <Github className={className} aria-hidden="true" />;
    case 'vercel':
      return <Triangle className={className} aria-hidden="true" />;
    case 'figma':
      return <Figma className={className} aria-hidden="true" />;
    case 'postman':
      return <Send className={className} aria-hidden="true" />;
    default:
      return <Code2 className={className} aria-hidden="true" />;
  }
}
