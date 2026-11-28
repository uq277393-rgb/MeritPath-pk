import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageView } from '../types/exam';
import { useAuth } from '../context/AuthContext';
import { getPathForView, isPlainLeftClick } from '../utils/seo';

interface HeaderProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'explore', label: 'Jobs & Exams' },
  { id: 'practice_tests', label: 'Practice & Tests' },
  { id: 'mcq_bank', label: '5000 MCQs' },
  { id: 'notes_generator', label: 'Generate Notes' },
  { id: 'prep_hub', label: 'Prep Hub' },
  { id: 'dashboard', label: 'Profile' },
];

const MOBILE_NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  ...NAV_ITEMS,
  { id: 'ai_tutor', label: 'AI Study Tutor' },
];

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const { firebaseUser, profile, setAuthModalOpen } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: PageView) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="print:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href={getPathForView('home')}
          onClick={(e) => {
            if (!isPlainLeftClick(e)) return;
            e.preventDefault();
            handleNav('home');
          }}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#08182e] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded"
        >
          MeritPath <span className="text-emerald-600">PK</span>
        </a>

        {/* Zone 2: 5 concise single-line SEO nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.id ||
              (item.id === 'explore' && currentPage === 'post_syllabus');
            return (
              <a
                key={item.id}
                href={getPathForView(item.id)}
                onClick={(e) => {
                  if (!isPlainLeftClick(e)) return;
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'text-[#08182e] border-emerald-600 font-semibold'
                    : 'border-transparent hover:text-[#08182e] hover:border-slate-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (firebaseUser) {
                handleNav('dashboard');
              } else {
                setAuthModalOpen(true);
              }
            }}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer max-w-[160px] truncate shadow-xs"
          >
            {firebaseUser ? profile.displayName.split(' ')[0] : 'Sign In'}
          </button>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {MOBILE_NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.id ||
              (item.id === 'explore' && currentPage === 'post_syllabus');
            return (
              <a
                key={item.id}
                href={getPathForView(item.id)}
                onClick={(e) => {
                  if (!isPlainLeftClick(e)) return;
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                  active
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {!firebaseUser && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthModalOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0A192F] hover:bg-slate-50 min-h-[44px]"
            >
              Create Account / Login
            </button>
          )}
        </div>
      )}
    </header>
  );
};
