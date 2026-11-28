import React from 'react';
import { PageView } from '../types/exam';
import { getPathForView, isPlainLeftClick } from '../utils/seo';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const renderLink = (page: PageView, label: string) => (
    <a
      href={getPathForView(page)}
      onClick={(e) => {
        if (!isPlainLeftClick(e)) return;
        e.preventDefault();
        onNavigate(page);
      }}
      className="hover:text-white transition-colors cursor-pointer"
    >
      {label}
    </a>
  );

  return (
    <footer className="print:hidden bg-merit-hero text-slate-300 border-t border-slate-800 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="font-display text-lg font-bold text-white">
            MeritPath <span className="text-emerald-400">PK</span>
          </div>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            Prepare Today, Succeed Tomorrow. Dedicated exam preparation portal for Pakistan &amp; Azad Jammu &amp; Kashmir Defence, Police, Public Service Commissions, Teaching, Banking, WAPDA, Railways, and Testing Service exams.
          </p>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            Disclaimer: Practice MCQs and mock tests are educational self-study aids covering roughly 80% of standard syllabus concepts—not official exam papers. Always confirm closing dates and roll-number slips on official portals.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider uppercase text-white mb-3">
            Study &amp; Exams
          </h3>
          <ul className="space-y-2 text-sm">
            <li>{renderLink('explore', 'Latest Jobs & Exams')}</li>
            <li>{renderLink('post_syllabus', 'Post-Wise Syllabi')}</li>
            <li>{renderLink('mcq_bank', '5,000 MCQs Packs')}</li>
            <li>{renderLink('notes_generator', 'Generate Notes & PDF')}</li>
            <li>{renderLink('practice_tests', 'Timed Mock Tests')}</li>
            <li>{renderLink('prep_hub', 'Prep Hub & Past Papers')}</li>
            <li>{renderLink('ai_tutor', 'AI Study Tutor')}</li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-wider uppercase text-white mb-3">
            Policies &amp; Info
          </h3>
          <ul className="space-y-2 text-sm">
            <li>{renderLink('about_author', 'About Us')}</li>
            <li>{renderLink('contact', 'Contact Us')}</li>
            <li>{renderLink('privacy_policy', 'Privacy Policy')}</li>
            <li>{renderLink('terms', 'Terms & Conditions')}</li>
            <li>{renderLink('disclaimer', 'Disclaimer')}</li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <span>© 2026 MeritPath PK · Created by Zohaib Qureshi (Neelum Valley, AJK) · Est. Nov 26, 2026</span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {renderLink('about_author', 'About Us')}
          <span aria-hidden="true">·</span>
          {renderLink('contact', 'Contact Us')}
          <span aria-hidden="true">·</span>
          {renderLink('privacy_policy', 'Privacy Policy')}
          <span aria-hidden="true">·</span>
          {renderLink('terms', 'Terms')}
          <span aria-hidden="true">·</span>
          {renderLink('disclaimer', 'Disclaimer')}
        </div>
      </div>
    </footer>
  );
};
