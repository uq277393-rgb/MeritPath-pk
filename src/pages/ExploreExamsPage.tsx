import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { EXAM_CATEGORIES, EXAM_ORGANIZATIONS } from '../data/examsData';
import { useAuth } from '../context/AuthContext';
import { ExamCategoryId, Region } from '../types/exam';
import { getSyllabusPath, isPlainLeftClick } from '../utils/seo';

interface ExploreExamsPageProps {
  onSelectPost: (orgId: string, postId: string) => void;
}

export const ExploreExamsPage: React.FC<ExploreExamsPageProps> = ({ onSelectPost }) => {
  const { customPosts } = useAuth();
  const [regionFilter, setRegionFilter] = useState<'All' | Region>('All');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExamCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const enrichedOrgs = useMemo(() => {
    return EXAM_ORGANIZATIONS.map((org) => {
      const extras = customPosts.filter((cp) => cp.orgId === org.id);
      if (extras.length === 0) return org;
      return {
        ...org,
        featuredPosts: [...extras.map((e) => e.title), ...org.featuredPosts],
        postIds: [...extras.map((e) => e.id), ...org.postIds],
      };
    });
  }, [customPosts]);

  const filteredOrgs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedOrgs.filter((org) => {
      if (regionFilter !== 'All' && org.region !== regionFilter) return false;
      if (categoryFilter !== 'all' && org.category !== categoryFilter) return false;
      if (q) {
        const hay = `${org.name} ${org.description} ${org.featuredPosts.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedOrgs, regionFilter, categoryFilter, searchQuery]);

  const pakistanOrgs = filteredOrgs.filter((o) => o.region === 'Pakistan');
  const ajkOrgs = filteredOrgs.filter((o) => o.region === 'AJK');

  const getCategoryName = (catId: ExamCategoryId) =>
    EXAM_CATEGORIES.find((c) => c.id === catId)?.name || catId;

  const renderOrgSection = (title: string, subtitle: string, orgs: typeof filteredOrgs) => {
    if (orgs.length === 0) return null;
    return (
      <section className="space-y-4">
        <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A192F]">{title}</h2>
            <p className="text-sm text-slate-600">{subtitle}</p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {orgs.length} {orgs.length === 1 ? 'Organization' : 'Organizations'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {orgs.map((org) => (
            <div
              key={org.id}
              className="merit-card rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-emerald-700">{org.region}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getCategoryName(org.category)}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#08182e]">{org.name}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{org.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">
                    Included Posts & Cadres
                  </div>
                  <div className="text-xs text-slate-600 leading-relaxed">
                    {org.featuredPosts.join(' · ')}
                  </div>
                </div>
              </div>

              <a
                href={getSyllabusPath(org.id, org.postIds[0])}
                onClick={(e) => {
                  if (!isPlainLeftClick(e)) return;
                  e.preventDefault();
                  onSelectPost(org.id, org.postIds[0]);
                }}
                className="mt-5 w-full py-2.5 px-4 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
              >
                Open Posts &amp; Syllabus
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 pb-24">
      {/* Header & Search */}
      <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-slate-700/60">
        <div>
          <p className="text-xs font-medium text-emerald-400 mb-2">
            Pakistan & Azad Jammu & Kashmir Exam Directory
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
            Explore All Competitive Exams
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
            Browse 6 major recruitment sectors across separate Federal/Provincial Pakistan and AJK sections. Select any organization to inspect complete post syllabi, study material, and unit-wise MCQs.
          </p>
        </div>

        <div className="w-full lg:w-80 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Army, AJKPSC, Police, NTS..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#112645] border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Region Segmented Control */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['All', 'Pakistan', 'AJK'] as const).map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  regionFilter === region
                    ? 'bg-white text-[#0A192F] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {region === 'All' ? 'All Regions' : region === 'Pakistan' ? 'Pakistan Section' : 'AJK Section'}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            Showing {filteredOrgs.length} exam bodies
          </div>
        </div>

        {/* 6 Categories Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            All 6 Categories
          </button>
          {EXAM_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Separate Pakistan and AJK Sections */}
      {filteredOrgs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">No matching exam organizations found.</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search query or switching back to All Categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setRegionFilter('All');
              setCategoryFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {renderOrgSection(
            'Pakistan Competitive Exams (Federal & Provincial)',
            'Pakistan Army, Navy, PAF, Provincial & ICT Police, FPSC, PPSC, KPPSC, Teaching & Federal Departments.',
            pakistanOrgs
          )}
          {renderOrgSection(
            'Azad Jammu & Kashmir (AJK) Competitive Exams',
            'AJKPSC, AJK Police, Azad Kashmir Regiment, AJK Education Department, NTS AJK & State Utilities.',
            ajkOrgs
          )}
        </div>
      )}
    </div>
  );
};
