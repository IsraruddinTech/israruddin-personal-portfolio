import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#111315]/18 text-[#111315] transition-colors duration-200 hover:bg-[#111315] hover:text-[#F5D52A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] dark:border-[#F1EEE4]/18 dark:text-[#F1EEE4] dark:hover:bg-[#F5D52A] dark:hover:text-[#111315] shrink-0 cursor-pointer"
    >
      {isDark ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
