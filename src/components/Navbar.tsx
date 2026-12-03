import React from 'react';
import { Menu, Moon, Play, Sun } from 'lucide-react';
import { AppSection, ThemeMode } from '../types/typing';
import { Logo } from './Logo';

interface NavbarProps {
  activeSection: AppSection;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onStartQuickTest: () => void;
  onNavigate: (section: AppSection) => void;
  onOpenMobileMenu: () => void;
}

const SECTION_TITLES: Record<AppSection, string> = {
  home: 'Dashboard',
  test: 'Typing Test',
  progress: 'My Progress',
  history: 'Test History',
  records: 'Personal Best',
  settings: 'Settings',
};

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  theme,
  onToggleTheme,
  onStartQuickTest,
  onNavigate,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-500 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="lg:hidden focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-md"
        >
          <Logo />
        </button>

        <div className="hidden lg:flex items-center gap-2 text-sm">
          <span className="text-slate-500 dark:text-slate-400">TYPINGLAB</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
            /
          </span>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {SECTION_TITLES[activeSection]}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-indigo-500 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {activeSection !== 'test' && (
          <button
            type="button"
            onClick={onStartQuickTest}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start Test</span>
          </button>
        )}
      </div>
    </header>
  );
};
