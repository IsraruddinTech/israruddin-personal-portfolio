import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import type { ThemeMode } from '../hooks/useTheme';
import { ThemeToggle } from './ThemeToggle';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'Profile', href: '#about' },
  { id: 'journey', label: 'Field Map', href: '#journey' },
  { id: 'projects', label: 'Evidence', href: '#projects' },
  { id: 'skills', label: 'Tools', href: '#skills' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  activeSection: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Navbar({ activeSection, theme, onToggleTheme }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#111315]/12 bg-[#F1EEE4]/92 backdrop-blur-md dark:border-[#F1EEE4]/12 dark:bg-[#111315]/92'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        {/* Zone 1: Wordmark + Subtle Case Code */}
        <a
          href="#home"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D52A]"
        >
          <span className="font-display text-lg font-extrabold tracking-[-0.03em] text-[#111315] dark:text-[#F1EEE4]">
            {portfolioData.brand.wordmark}
          </span>
          <span className="inline-block rounded-sm bg-[#111315] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#F5D52A] dark:bg-[#F5D52A] dark:text-[#111315]">
            {portfolioData.brand.caseNumber}
          </span>
        </a>

        {/* Zone 2: Minimal Single-Line Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D52A] ${
                  isActive
                    ? 'text-[#111315] dark:text-[#F5D52A]'
                    : 'text-[#55595E] hover:text-[#111315] dark:text-[#A4B0A0] dark:hover:text-[#F1EEE4]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#C94040] dark:bg-[#F5D52A] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Mobile Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-[#111315]/18 text-[#111315] transition-colors hover:bg-[#111315] hover:text-[#F5D52A] dark:border-[#F1EEE4]/18 dark:text-[#F1EEE4] dark:hover:bg-[#F5D52A] dark:hover:text-[#111315] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Full-Width Sheet */}
      <div
        id="mobile-navigation-drawer"
        className={`md:hidden overflow-hidden transition-all duration-300 ease-out border-b ${
          mobileOpen
            ? 'max-h-[420px] opacity-100 border-[#111315]/12 bg-[#F1EEE4]/96 backdrop-blur-md dark:border-[#F1EEE4]/12 dark:bg-[#111315]/96'
            : 'max-h-0 opacity-0 border-transparent pointer-events-none'
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col px-5 py-4 divide-y divide-[#111315]/10 dark:divide-[#F1EEE4]/10"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-baseline justify-between py-3.5 font-display text-xl font-bold transition-colors ${
                  isActive
                    ? 'text-[#C94040] dark:text-[#F5D52A]'
                    : 'text-[#111315] dark:text-[#F1EEE4]'
                }`}
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-[#6E7275] dark:text-[#A4B0A0]">
                  0{idx + 1}
                </span>
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
