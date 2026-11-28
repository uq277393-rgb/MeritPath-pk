import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  ShieldAlert,
  ShieldCheck,
  Timer,
  Video,
} from 'lucide-react';
import { LATEST_UPDATES } from '../data/examsData';
import { LATEST_JOBS_PAKISTAN_2026 } from '../data/featuredJobs2026';
import { useAuth } from '../context/AuthContext';
import { LiveOfficialJob, PageView } from '../types/exam';
import { StudyVideoCard } from './PrivacyPolicyPage';
import { LiveOfficialJobsFeed } from '../components/LiveOfficialJobsFeed';
import { StudyNotificationCenter } from '../components/StudyNotificationCenter';
import { getPathForView, getSyllabusPath, isPlainLeftClick } from '../utils/seo';

interface HomePageProps {
  onNavigate: (page: PageView) => void;
  onSelectPost: (orgId: string, postId: string) => void;
  onOpenAutoJobSyllabus?: (job: LiveOfficialJob) => void;
  onStartAutoJobTest?: (job: LiveOfficialJob) => void;
}

type JobHighlightFilter = 'All' | 'PSCs & Testing' | 'Defence & Police' | 'Federal, Bank & Tech';

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectPost,
  onOpenAutoJobSyllabus,
  onStartAutoJobTest,
}) => {
  const { cloudExamUpdates, studyVideos, authorProfile } = useAuth();
  const [jobFilter, setJobFilter] = useState<JobHighlightFilter>('All');
  const combinedUpdates = [...cloudExamUpdates, ...LATEST_UPDATES];

  const filteredJobs2026 = LATEST_JOBS_PAKISTAN_2026.filter((job) => {
    if (jobFilter === 'All') return true;
    if (jobFilter === 'PSCs & Testing') {
      return ['FPSC', 'PPSC', 'SPSC', 'KPPSC', 'BPSC', 'AJKPSC', 'NTS'].includes(job.shortTag);
    }
    if (jobFilter === 'Defence & Police') {
      return ['Police', 'Army', 'Navy', 'Air Force', 'ASF'].includes(job.shortTag);
    }
    return ['FIA', 'IB', 'Bank Jobs', 'Teaching', 'WAPDA', 'Railways'].includes(job.shortTag);
  });

  return (
    <div className="bg-[#f3f6fa]">
      {/* Hero Section */}
      <section className="bg-merit-hero text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-emerald-400 tracking-wide mb-3">
                Pakistan & Azad Jammu & Kashmir Competitive Exams
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance leading-[1.12]">
                Prepare Today, Succeed Tomorrow
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Structured syllabi, unit-wise study notes, YouTube & Facebook video lectures, timed 100-mark mock examinations, and a 5,000+ non-repeated MCQ bank designed for Defence, Police, Public Service Commissions, Teaching, and Testing Services.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={getPathForView('explore')}
                  onClick={(e) => {
                    if (!isPlainLeftClick(e)) return;
                    e.preventDefault();
                    onNavigate('explore');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] shadow-sm"
                >
                  Explore All Exams &amp; Syllabi
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={getPathForView('mcq_bank')}
                  onClick={(e) => {
                    if (!isPlainLeftClick(e)) return;
                    e.preventDefault();
                    onNavigate('mcq_bank');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-600 hover:border-amber-400/70 text-slate-100 hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  5000 MCQs Bank
                </a>
                <a
                  href={getPathForView('prep_hub')}
                  onClick={(e) => {
                    if (!isPlainLeftClick(e)) return;
                    e.preventDefault();
                    onNavigate('prep_hub');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-amber-400/60 bg-amber-950/30 hover:bg-amber-900/50 text-amber-200 hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  Daily Quiz &amp; Prep Hub
                </a>
                <a
                  href={getPathForView('notes_generator')}
                  onClick={(e) => {
                    if (!isPlainLeftClick(e)) return;
                    e.preventDefault();
                    onNavigate('notes_generator');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-amber-400/60 bg-amber-950/30 hover:bg-amber-900/50 text-amber-200 hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <FileText className="w-4 h-4 text-amber-300" />
                  Generate Notes PDF
                </a>
                <a
                  href={getPathForView('ai_tutor')}
                  onClick={(e) => {
                    if (!isPlainLeftClick(e)) return;
                    e.preventDefault();
                    onNavigate('ai_tutor');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-emerald-500/50 bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-200 hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <Bot className="w-4 h-4 text-emerald-400" />
                  Ask AI Tutor
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] rounded-2xl overflow-hidden border border-slate-700/80 bg-[#0f2747] shadow-lg">
                <img
                  src="/src/assets/images/hero_meritpath_study_1795688785714.jpg"
                  alt="Students preparing for Pakistan and AJK competitive examinations in a modern study hall"
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05101e]/85 via-[#05101e]/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
                  <span>Federal, Provincial & AJK Exam Tracks</span>
                  <span className="font-mono tabular-nums text-emerald-300">50 Packs · 5,000 MCQs</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Institutional Metrics Strip */}
          <div className="mt-10 pt-8 border-t border-slate-800/90 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="font-mono text-2xl font-bold text-white tabular-nums">5,000+</div>
              <div className="text-xs text-slate-300 mt-1">Non-Repeated MCQs (Packs 1–50)</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">100%</div>
              <div className="text-xs text-slate-300 mt-1">Pack Completion Unlocks Next Pack</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums">Pack 1 Free</div>
              <div className="text-xs text-slate-300 mt-1">Free Trial Pack (Packs 2–50 Locked)</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold text-white tabular-nums">16+ Depts</div>
              <div className="text-xs text-slate-300 mt-1">Pakistan & AJK Job Tracks</div>
            </div>
          </div>
        </div>
      </section>

      {/* Study-Only Class Notifications Opt-In & Teacher Updates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <StudyNotificationCenter onNavigate={onNavigate} compact />
      </section>

      {/* Latest Jobs in Pakistan 2026 Highlight Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-1">
              <Briefcase className="w-4 h-4" />
              Active Recruitment & Preparation Tracks
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#08182e] text-balance">
              Latest Jobs in Pakistan 2026
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-3xl">
              Explore current trending government, defence, banking, teaching, and semi-government openings across Pakistan & AJK with direct links to syllabi and 5,000+ MCQs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl shrink-0">
            {(['All', 'PSCs & Testing', 'Defence & Police', 'Federal, Bank & Tech'] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setJobFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    jobFilter === tab
                      ? 'bg-[#08182e] text-white'
                      : 'text-slate-600 hover:text-[#08182e] hover:bg-slate-50'
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs2026.map((job) => (
            <article
              key={job.id}
              className="merit-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-600/50 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-700">
                    {job.shortTag} · {job.sectorType}
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">{job.bpsOrScale}</span>
                </div>

                <h3 className="font-display text-base font-bold text-[#08182e] leading-snug">
                  {job.jobTitle}
                </h3>

                <div className="text-xs font-medium text-slate-600">{job.department}</div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2.5 py-1">
                  <CalendarClock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>Last Date: {job.lastDate}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <a
                    href={getSyllabusPath(job.targetOrgId, job.targetPostId)}
                    onClick={(e) => {
                      if (!isPlainLeftClick(e)) return;
                      e.preventDefault();
                      onSelectPost(job.targetOrgId, job.targetPostId);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs font-semibold cursor-pointer"
                  >
                    View Syllabus
                  </a>
                  <a
                    href={getPathForView('mcq_bank')}
                    onClick={(e) => {
                      if (!isPlainLeftClick(e)) return;
                      e.preventDefault();
                      onNavigate('mcq_bank');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold cursor-pointer"
                  >
                    5000 MCQs
                  </a>
                </div>

                <a
                  href={job.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#08182e]"
                >
                  Apply Portal
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Key Features — Editorial Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#08182e] text-balance">
              Key Preparation Features
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-2xl">
              Every module maps directly to official Pakistan and AJK recruitment patterns: Jobs to Syllabus to MCQs.
            </p>
          </div>
          <a
            href={getPathForView('practice_tests')}
            onClick={(e) => {
              if (!isPlainLeftClick(e)) return;
              e.preventDefault();
              onNavigate('practice_tests');
            }}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Practice &amp; Tests
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 (Span 2 on desktop) */}
          <div className="md:col-span-2 merit-card rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2">
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-emerald-700 mb-2">
                  01. Progressive Mastery Packs
                </div>
                <h3 className="font-display text-xl font-bold text-[#08182e]">
                  5000 MCQs Bank (Packs 1 to 50)
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Pack 1 is completely free for everyone. Complete Pack 1 100% (all 100 MCQs) to unlock Pack 2, and unlock every next pack sequentially through Pack 50. Track your pack-by-pack points privately inside your Profile.
                </p>
              </div>
              <div className="mt-6">
                <a
                  href={getPathForView('mcq_bank')}
                  onClick={(e) => {
                    if (!isPlainLeftClick(e)) return;
                    e.preventDefault();
                    onNavigate('mcq_bank');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08182e] hover:text-emerald-700 cursor-pointer"
                >
                  Open Pack 1 Free
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="h-52 sm:h-auto bg-slate-100">
              <img
                src="/src/assets/images/card_psc_commissions_1795688786382.jpg"
                alt="Constitutional law and public service commission reference volumes"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Feature 2 */}
          <div className="merit-card rounded-2xl overflow-hidden flex flex-col">
            <div className="h-44 bg-slate-100">
              <img
                src="/src/assets/images/card_defence_forces_1795688785861.jpg"
                alt="Defence forces navigation compass and northern Pakistan map"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-emerald-700 mb-2">
                  02. Post-Wise Syllabi
                </div>
                <h3 className="font-display text-lg font-bold text-[#08182e]">
                  Army, Police & PSC Posts
                </h3>
                <p className="text-sm text-slate-600 mt-2">
                  Soldier, Clerk, Captain Entry, Medical Assistant, Technical Trade, AJKPSC & Police syllabi with study notes.
                </p>
              </div>
              <a
                href={getSyllabusPath('pak-army', 'army-soldier')}
                onClick={(e) => {
                  if (!isPlainLeftClick(e)) return;
                  e.preventDefault();
                  onSelectPost('pak-army', 'army-soldier');
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#08182e] hover:text-emerald-700 cursor-pointer"
              >
                View Pakistan Army Posts
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="merit-card rounded-2xl overflow-hidden flex flex-col">
            <div className="h-44 bg-slate-100">
              <img
                src="/src/assets/images/card_ajk_testing_1795688786930.jpg"
                alt="Azad Kashmir library overlooking mist-covered hills in Muzaffarabad"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-emerald-700 mb-2">
                  03. Dedicated AJK Track
                </div>
                <h3 className="font-display text-lg font-bold text-[#08182e]">
                  AJKPSC, AJK Police & NTS
                </h3>
                <p className="text-sm text-slate-600 mt-2">
                  Dedicated Azad Jammu & Kashmir preparation covering AJK Interim Constitution 1974, 10 districts, and state exams.
                </p>
              </div>
              <a
                href={getSyllabusPath('ajkpsc', 'ajkpsc-ac-so')}
                onClick={(e) => {
                  if (!isPlainLeftClick(e)) return;
                  e.preventDefault();
                  onSelectPost('ajkpsc', 'ajkpsc-ac-so');
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#08182e] hover:text-emerald-700 cursor-pointer"
              >
                Explore AJK Syllabus
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Feature 4 (Span 2 on desktop) */}
          <div className="md:col-span-2 merit-card rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex flex-col justify-between">
              <div>
                <Timer className="w-5 h-5 text-emerald-700 mb-3" />
                <h3 className="font-display text-base font-bold text-[#08182e]">
                  Timed Mock & Two-Unit Tests
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">
                  100-mark Two-Unit Combined Tests and Full Mock exams with countdown timer and complete answer explanations.
                </p>
              </div>
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <BookOpen className="w-5 h-5 text-emerald-700 mb-3" />
                <h3 className="font-display text-base font-bold text-[#08182e]">
                  Paragraph Study & Videos
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">
                  Read analytical passages, toggle English/Urdu medium notes, and watch YouTube or Facebook study video lectures.
                </p>
              </div>
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <ShieldCheck className="w-5 h-5 text-emerald-700 mb-3" />
                <h3 className="font-display text-base font-bold text-[#08182e]">
                  Bookmarks & Private Profile
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">
                  Save difficult MCQs for revision, review correct/wrong accuracy ratios, and monitor your private MCQ Pack points.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Study Video Lectures Section (Displayed when Admin adds YouTube/Facebook links) */}
      {studyVideos.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-1">
                <Video className="w-4 h-4" />
                Featured Video Lectures
              </div>
              <h2 className="font-display text-2xl font-bold text-[#08182e]">
                YouTube & Facebook Study Lectures
              </h2>
            </div>
            <a
              href={getSyllabusPath('pak-army', 'army-soldier')}
              onClick={(e) => {
                if (!isPlainLeftClick(e)) return;
                e.preventDefault();
                onSelectPost('pak-army', 'army-soldier');
              }}
              className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Browse All Post Videos →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {studyVideos.slice(0, 3).map((v) => (
              <StudyVideoCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Updates Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10 space-y-6">
        {/* Auto-Synced Live Official Pakistan & AJK Job Feed */}
        <div className="merit-card rounded-2xl p-6 sm:p-8">
          <LiveOfficialJobsFeed
            onSelectPost={onSelectPost}
            onOpenAutoJobSyllabus={onOpenAutoJobSyllabus}
            onStartAutoJobTest={onStartAutoJobTest}
          />
        </div>

        {/* Saved Bulletins & Departmental Schedules */}
        <div className="merit-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#08182e]">
                Departmental Exam Bulletins &amp; Schedules
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Admin-pinned notices, core induction cycles, and matching syllabus schedules across Pakistan &amp; AJK.
              </p>
            </div>
            <a
              href={getPathForView('explore')}
              onClick={(e) => {
                if (!isPlainLeftClick(e)) return;
                e.preventDefault();
                onNavigate('explore');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              Browse All Departments
            </a>
          </div>

          <div className="divide-y divide-slate-200">
            {combinedUpdates.map((item) => (
              <div
                key={item.id}
                className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700">{item.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.department}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.deadlineLabel}</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#08182e]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 max-w-3xl">{item.summary}</p>
                </div>

                <div className="shrink-0">
                  <a
                    href={getSyllabusPath(item.targetOrgId, item.targetPostId)}
                    onClick={(e) => {
                      if (!isPlainLeftClick(e)) return;
                      e.preventDefault();
                      onSelectPost(item.targetOrgId, item.targetPostId);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:border-emerald-700 hover:text-emerald-800 text-sm font-semibold text-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    Syllabus &amp; MCQs
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Academic Disclaimer & Privacy Policy Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-white border border-amber-300/80 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#08182e]">
                Independent Preparation Platform · Practice Only (Not Official Exam Papers)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Every student account keeps its own private setup, saved bookmarks, and MCQ Pack progress. All practice MCQs are{' '}
                <strong className="text-[#08182e]">for educational preparation only</strong> and not official leaked papers—consistent practice covers roughly{' '}
                <strong className="text-emerald-700">80% of syllabus concepts</strong>.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={getPathForView('disclaimer')}
              onClick={(e) => {
                if (!isPlainLeftClick(e)) return;
                e.preventDefault();
                onNavigate('disclaimer');
              }}
              className="px-4 py-2 rounded-lg border border-slate-300 hover:border-emerald-700 text-xs sm:text-sm font-semibold text-[#08182e] whitespace-nowrap cursor-pointer"
            >
              Read Disclaimer
            </a>
            <a
              href={getPathForView('privacy_policy')}
              onClick={(e) => {
                if (!isPlainLeftClick(e)) return;
                e.preventDefault();
                onNavigate('privacy_policy');
              }}
              className="px-4 py-2 rounded-lg border border-slate-300 hover:border-emerald-700 text-xs sm:text-sm font-semibold text-[#08182e] whitespace-nowrap cursor-pointer"
            >
              Privacy Policy
            </a>
          </div>
        </div>

        {/* Subtle Author Credit Card */}
        <div className="mt-4 merit-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#08182e] text-white flex items-center justify-center font-display font-bold text-base shrink-0 border border-slate-300">
              {authorProfile.photoUrl ? (
                <img
                  src={authorProfile.photoUrl}
                  alt={authorProfile.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              ) : (
                authorProfile.name
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || '')
                  .join('') || 'ZQ'
              )}
            </div>
            <div>
              <div className="text-xs text-emerald-700 font-semibold">
                Platform Creator · Built {authorProfile.launchedDate}
              </div>
              <div className="font-display text-sm sm:text-base font-bold text-[#08182e]">
                {authorProfile.name} · {authorProfile.location}
              </div>
            </div>
          </div>

          <a
            href={getPathForView('about_author')}
            onClick={(e) => {
              if (!isPlainLeftClick(e)) return;
              e.preventDefault();
              onNavigate('about_author');
            }}
            className="px-4 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            About Us
          </a>
        </div>
      </section>
    </div>
  );
};
