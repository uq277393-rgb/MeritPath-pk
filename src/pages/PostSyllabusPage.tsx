import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  HelpCircle,
  Languages,
  Lock,
  Printer,
  RotateCw,
  Shuffle,
  Video,
  XCircle,
} from 'lucide-react';
import { EXAM_ORGANIZATIONS, POST_SYLLABI } from '../data/examsData';
import { getUnitQuestionsForPost } from '../data/mcqBank5000';
import { getUrduTranslationForPost } from '../data/urduTranslations';
import { useAuth } from '../context/AuthContext';
import { MCQ, PageView, PostSyllabus } from '../types/exam';
import { StudyVideoCard } from './PrivacyPolicyPage';
import { CertificateModal } from '../components/CertificateModal';
import { getPathForView, isPlainLeftClick } from '../utils/seo';

interface PostSyllabusPageProps {
  selectedOrgId: string;
  selectedPostId: string;
  dynamicJobPost?: PostSyllabus | null;
  onSelectPost: (orgId: string, postId: string) => void;
  onNavigate: (page: PageView) => void;
  onAskAi?: (topic?: string) => void;
}

type PostTab = 'syllabus' | 'study' | 'mcqs' | 'videos';
type StudyMedium = 'en' | 'ur';

interface PersistedUnitSession {
  seed: number;
  attemptNumber: number;
  answers: Record<string, number>;
  mcqPage: number;
  showAllMcqs: boolean;
  startMs: number;
}

interface PersistedPostUiState {
  activeTab: PostTab;
  selectedUnitIdx: number;
}

function getPostUiKey(postId: string): string {
  return `meritpath_post_ui_v1_${postId}`;
}

function getUnitSessionKey(uid: string, postId: string, unitIdx: number): string {
  return `meritpath_unit_session_v1_${uid}_${postId}_${unitIdx}`;
}

function readPostUiState(postId: string): PersistedPostUiState | null {
  try {
    const raw = window.localStorage.getItem(getPostUiKey(postId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedPostUiState>;
    if (
      parsed.activeTab &&
      (['syllabus', 'study', 'mcqs', 'videos'] as PostTab[]).includes(parsed.activeTab)
    ) {
      return {
        activeTab: parsed.activeTab,
        selectedUnitIdx: typeof parsed.selectedUnitIdx === 'number' ? parsed.selectedUnitIdx : 0,
      };
    }
  } catch {
    // ignore storage failures
  }
  return null;
}

function readUnitSession(uid: string, postId: string, unitIdx: number): PersistedUnitSession | null {
  try {
    const raw = window.localStorage.getItem(getUnitSessionKey(uid, postId, unitIdx));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedUnitSession>;
    if (typeof parsed.seed === 'number' && typeof parsed.attemptNumber === 'number') {
      return {
        seed: parsed.seed,
        attemptNumber: parsed.attemptNumber,
        answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
        mcqPage: typeof parsed.mcqPage === 'number' ? parsed.mcqPage : 0,
        showAllMcqs: Boolean(parsed.showAllMcqs),
        startMs: typeof parsed.startMs === 'number' ? parsed.startMs : Date.now(),
      };
    }
  } catch {
    // ignore storage failures
  }
  return null;
}

function makeFreshSeed(): number {
  return (Date.now() % 100000) + Math.floor(Math.random() * 9999);
}

export const PostSyllabusPage: React.FC<PostSyllabusPageProps> = ({
  selectedOrgId,
  selectedPostId,
  dynamicJobPost,
  onSelectPost,
  onNavigate,
  onAskAi,
}) => {
  const { profile, toggleBookmark, isBookmarked, recordPracticeAttempt, customPosts, studyVideos } =
    useAuth();
  const org = EXAM_ORGANIZATIONS.find((o) => o.id === selectedOrgId) || EXAM_ORGANIZATIONS[0];

  const matchingVideos = useMemo(() => {
    return studyVideos.filter((v) => v.orgId === org.id || v.orgId === 'all');
  }, [studyVideos, org.id]);

  const availablePosts: PostSyllabus[] = useMemo(() => {
    const basePosts = org.postIds.map((pid) => POST_SYLLABI[pid]).filter(Boolean);
    const adminPostsForOrg: PostSyllabus[] = customPosts
      .filter((cp) => cp.orgId === org.id)
      .map((cp) => ({
        id: cp.id,
        orgId: cp.orgId,
        orgName: cp.orgName,
        region: cp.region,
        category: cp.category,
        title: cp.title,
        bpsOrRank: cp.bpsOrRank,
        eligibility: cp.eligibility,
        totalMarks: cp.totalMarks,
        durationMinutes: cp.durationMinutes,
        passingCriteria: cp.passingCriteria,
        urduSummary: cp.urduSummary,
        units: [
          {
            id: `unit_${cp.id}`,
            title: cp.unitTitle,
            weightagePercent: 100,
            topics: [cp.unitTitle, cp.passingCriteria],
            studyMaterial: {
              summary: cp.unitSummary,
              keyPoints: [
                `Scale / Rank: ${cp.bpsOrRank}`,
                `Eligibility: ${cp.eligibility}`,
                `Total Marks: ${cp.totalMarks} (${cp.durationMinutes} Minutes)`,
              ],
            },
          },
        ],
      }));
    const dynamicList =
      dynamicJobPost && dynamicJobPost.id === selectedPostId ? [dynamicJobPost] : [];
    return [...dynamicList, ...adminPostsForOrg, ...basePosts];
  }, [org.id, org.postIds, customPosts, dynamicJobPost, selectedPostId]);

  const currentPost =
    (dynamicJobPost && dynamicJobPost.id === selectedPostId ? dynamicJobPost : null) ||
    availablePosts.find((p) => p.id === selectedPostId) ||
    POST_SYLLABI[selectedPostId] ||
    availablePosts[0] ||
    Object.values(POST_SYLLABI)[0];

  const isAutoGeneratedJob = Boolean(
    dynamicJobPost && dynamicJobPost.id === currentPost.id
  );

  const initialUi = readPostUiState(currentPost.id);
  const initialSafeUnitIdx =
    initialUi && initialUi.selectedUnitIdx < currentPost.units.length
      ? initialUi.selectedUnitIdx
      : 0;
  const initialSession = readUnitSession(profile.uid, currentPost.id, initialSafeUnitIdx);

  const [activeTab, setActiveTab] = useState<PostTab>(initialUi?.activeTab || 'syllabus');
  const [medium, setMedium] = useState<StudyMedium>('en');
  const [selectedUnitIdx, setSelectedUnitIdx] = useState(initialSafeUnitIdx);
  const [answers, setAnswers] = useState<Record<string, number>>(initialSession?.answers || {});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [unitAttemptNumber, setUnitAttemptNumber] = useState(initialSession?.attemptNumber || 1);
  const [unitSeed, setUnitSeed] = useState(() => initialSession?.seed ?? makeFreshSeed());
  const [mcqPage, setMcqPage] = useState(initialSession?.mcqPage || 0);
  const [showAllMcqs, setShowAllMcqs] = useState(initialSession?.showAllMcqs || false);
  const [unitStartMs, setUnitStartMs] = useState(() => initialSession?.startMs ?? Date.now());
  const [showCertificate, setShowCertificate] = useState(false);

  const safeUnitIdx = selectedUnitIdx < currentPost.units.length ? selectedUnitIdx : 0;
  const activeUnit = currentPost.units[safeUnitIdx];
  const urduData = useMemo(() => getUrduTranslationForPost(currentPost), [currentPost]);

  // Persist active tab & unit per post so refresh restores exact view
  useEffect(() => {
    try {
      window.localStorage.setItem(
        getPostUiKey(currentPost.id),
        JSON.stringify({ activeTab, selectedUnitIdx: safeUnitIdx })
      );
    } catch {
      // ignore storage errors
    }
  }, [currentPost.id, activeTab, safeUnitIdx]);

  // Restore saved unit session when switching post, unit, or user account
  useEffect(() => {
    if (quizSubmitted) return;
    const saved = readUnitSession(profile.uid, currentPost.id, safeUnitIdx);
    if (saved) {
      setUnitSeed(saved.seed);
      setUnitAttemptNumber(saved.attemptNumber);
      setAnswers(saved.answers);
      setMcqPage(saved.mcqPage);
      setShowAllMcqs(saved.showAllMcqs);
      setUnitStartMs(saved.startMs);
    }
  }, [profile.uid, currentPost.id, safeUnitIdx, quizSubmitted]);

  // Persist active unit session (locked answers + exact question order seed) until test completed
  useEffect(() => {
    if (quizSubmitted || !activeUnit) return;
    const saveSnapshot = () => {
      try {
        const payload: PersistedUnitSession = {
          seed: unitSeed,
          attemptNumber: unitAttemptNumber,
          answers,
          mcqPage,
          showAllMcqs,
          startMs: unitStartMs,
        };
        window.localStorage.setItem(
          getUnitSessionKey(profile.uid, currentPost.id, safeUnitIdx),
          JSON.stringify(payload)
        );
      } catch {
        // ignore storage quota errors
      }
    };
    saveSnapshot();
    window.addEventListener('beforeunload', saveSnapshot);
    return () => window.removeEventListener('beforeunload', saveSnapshot);
  }, [
    profile.uid,
    currentPost.id,
    safeUnitIdx,
    activeUnit,
    quizSubmitted,
    unitSeed,
    unitAttemptNumber,
    answers,
    mcqPage,
    showAllMcqs,
    unitStartMs,
  ]);

  const unitMcqs: MCQ[] = useMemo(() => {
    if (!activeUnit) return [];
    const baseSeed =
      currentPost.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + safeUnitIdx * 37;
    return getUnitQuestionsForPost(
      activeUnit.title,
      100,
      baseSeed + unitSeed + unitAttemptNumber * 7919
    );
  }, [currentPost.id, activeUnit, safeUnitIdx, unitSeed, unitAttemptNumber]);

  const clearUnitSession = (postId: string, unitIdx: number) => {
    try {
      window.localStorage.removeItem(getUnitSessionKey(profile.uid, postId, unitIdx));
    } catch {
      // ignore storage errors
    }
  };

  const hasLockedAnswersInProgress = !quizSubmitted && Object.keys(answers).length > 0;

  const startFreshShuffledUnitTest = () => {
    if (hasLockedAnswersInProgress) return;
    clearUnitSession(currentPost.id, safeUnitIdx);
    const nextAttempt = unitAttemptNumber + 1;
    const freshSeed = makeFreshSeed();
    setUnitAttemptNumber(nextAttempt);
    setUnitSeed(freshSeed);
    setAnswers({});
    setQuizSubmitted(false);
    setMcqPage(0);
    setUnitStartMs(Date.now());
    setShowCertificate(false);
  };

  const handleSelectPostItem = (postId: string) => {
    onSelectPost(org.id, postId);
    const savedUi = readPostUiState(postId);
    const targetUnit = savedUi?.selectedUnitIdx ?? 0;
    const saved = readUnitSession(profile.uid, postId, targetUnit);
    setSelectedUnitIdx(targetUnit);
    setQuizSubmitted(false);
    setShowCertificate(false);
    if (saved) {
      setUnitSeed(saved.seed);
      setUnitAttemptNumber(saved.attemptNumber);
      setAnswers(saved.answers);
      setMcqPage(saved.mcqPage);
      setShowAllMcqs(saved.showAllMcqs);
      setUnitStartMs(saved.startMs);
    } else {
      setAnswers({});
      setUnitSeed(makeFreshSeed());
      setUnitAttemptNumber(1);
      setMcqPage(0);
      setUnitStartMs(Date.now());
    }
  };

  const handleUnitChange = (idx: number) => {
    setSelectedUnitIdx(idx);
    setQuizSubmitted(false);
    setShowCertificate(false);
    const saved = readUnitSession(profile.uid, currentPost.id, idx);
    if (saved) {
      setUnitSeed(saved.seed);
      setUnitAttemptNumber(saved.attemptNumber);
      setAnswers(saved.answers);
      setMcqPage(saved.mcqPage);
      setShowAllMcqs(saved.showAllMcqs);
      setUnitStartMs(saved.startMs);
    } else {
      setAnswers({});
      setUnitSeed(makeFreshSeed());
      setUnitAttemptNumber(1);
      setMcqPage(0);
      setUnitStartMs(Date.now());
    }
  };

  const handleSubmitUnitQuiz = async () => {
    setQuizSubmitted(true);
    clearUnitSession(currentPost.id, safeUnitIdx);
    let correct = 0;
    unitMcqs.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const elapsedSeconds = Math.max(10, Math.round((Date.now() - unitStartMs) / 1000));
    await recordPracticeAttempt({
      testType: 'unit_practice',
      title: `${currentPost.title} — ${activeUnit.title} (Test #${unitAttemptNumber})`,
      category: currentPost.orgName,
      score: correct,
      totalMarks: unitMcqs.length,
      durationSeconds: elapsedSeconds,
    });
  };

  const handleDownloadNotes = () => {
    const lines: string[] = [
      `MERITPATH PK — SYLLABUS & STUDY NOTES`,
      `Prepare Today, Succeed Tomorrow`,
      `==================================================`,
      `Organization: ${currentPost.orgName} (${currentPost.region})`,
      `Post: ${currentPost.title}`,
      `Scale / Rank: ${currentPost.bpsOrRank}`,
      `Eligibility: ${currentPost.eligibility}`,
      `Format: ${currentPost.totalMarks} Marks | ${currentPost.durationMinutes} Minutes`,
      `Selection Standard: ${currentPost.passingCriteria}`,
      ``,
    ];

    currentPost.units.forEach((u, i) => {
      lines.push(`UNIT ${i + 1}: ${u.title} (${u.weightagePercent}%)`);
      lines.push(`Topics:`);
      u.topics.forEach((t) => lines.push(`  - ${t}`));
      lines.push(`Summary: ${u.studyMaterial.summary}`);
      lines.push(`Key Points:`);
      u.studyMaterial.keyPoints.forEach((kp) => lines.push(`  * ${kp}`));
      lines.push(``);
    });

    lines.push(`--- URDU MEDIUM BRIEF (${urduData.title}) ---`);
    lines.push(urduData.overview);
    urduData.keyPoints.forEach((kp) => lines.push(`  * ${kp}`));

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentPost.id}_syllabus_notes.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const unitScore = unitMcqs.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-20">
      {/* Breadcrumb Back Navigation + Medium & Export Controls */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
        <a
          href={getPathForView('explore')}
          onClick={(e) => {
            if (!isPlainLeftClick(e)) return;
            e.preventDefault();
            onNavigate('explore');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0A192F] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore All Exams
        </a>

        <div className="flex flex-wrap items-center gap-2">
          {/* English / Urdu Medium Switch */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setMedium('en')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                medium === 'en' ? 'bg-white text-[#0A192F] shadow-xs' : 'text-slate-600'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              English Medium
            </button>
            <button
              type="button"
              onClick={() => setMedium('ur')}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                medium === 'ur' ? 'bg-white text-[#0A192F] shadow-xs' : 'text-slate-600'
              }`}
            >
              اردو میڈیم
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadNotes}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-700" />
            Download Notes
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#0A192F]" />
            Print Syllabus
          </button>

          {onAskAi && (
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Help me prepare for ${currentPost.orgName} — ${currentPost.title} (${currentPost.bpsOrRank}). Summarize key syllabus tips and important topics.`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-xs font-semibold text-white cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              Ask AI Tutor
            </button>
          )}
        </div>
      </div>

      {/* Organization Header & Post Selector */}
      <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-8 space-y-5 border border-slate-700/60">
        <div>
          <div className="text-xs font-medium text-emerald-400 mb-1">
            {isAutoGeneratedJob
              ? `${currentPost.region} · Auto-Generated Syllabus & 100-MCQ Unit Prep for Newly Announced Job`
              : `${org.region} · Post & Complete Syllabus Guide`}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            {isAutoGeneratedJob ? currentPost.title : org.name}
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-3xl">
            {isAutoGeneratedJob
              ? `${currentPost.orgName} — Automatically prepared syllabus breakdown, study notes, and 100-MCQ randomized unit tests matched to this live recruitment notice.`
              : org.description}
          </p>
        </div>

        <div className="print:hidden">
          <div className="text-xs text-slate-400 mb-2">Select Post / Entry Cadre:</div>
          <div className="flex flex-wrap gap-2">
            {availablePosts.map((post) => {
              const active = post.id === currentPost.id;
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => handleSelectPostItem(post.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#112645] text-slate-200 hover:bg-[#1a365d] border border-slate-700'
                  }`}
                >
                  {post.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Post Specification Summary */}
      {medium === 'ur' ? (
        <div
          dir="rtl"
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-right"
        >
          <div className="text-xs font-semibold text-emerald-700">اردو میڈیم خلاصہ و نصاب</div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A192F]">
            {urduData.title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-slate-500">تعلیمی قابلیت و اہلیت</div>
              <div className="font-semibold text-[#0A192F] mt-1">{urduData.eligibility}</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs text-slate-500">کامیابی کا معیار</div>
              <div className="font-semibold text-emerald-700 mt-1">{urduData.passingCriteria}</div>
            </div>
          </div>
          <p className="text-sm sm:text-base text-slate-700 leading-loose">{urduData.overview}</p>
          <div className="pt-3 border-t border-slate-200">
            <h3 className="font-bold text-sm text-[#0A192F] mb-2">اہم امتحانی نکات</h3>
            <ul className="space-y-2 text-sm text-slate-700">
              {urduData.keyPoints.map((kp) => (
                <li
                  key={kp}
                  className="flex items-start gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <div className="text-xs text-slate-500">Post / Scale</div>
            <div className="font-semibold text-sm text-[#0A192F] mt-1">{currentPost.bpsOrRank}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Eligibility</div>
            <div className="font-semibold text-sm text-[#0A192F] mt-1">{currentPost.eligibility}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Exam Format</div>
            <div className="font-mono font-semibold text-sm text-[#0A192F] mt-1 tabular-nums">
              {currentPost.totalMarks} Marks · {currentPost.durationMinutes} Mins
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Selection Standard</div>
            <div className="font-semibold text-sm text-emerald-700 mt-1">
              {currentPost.passingCriteria}
            </div>
          </div>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('syllabus')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'syllabus'
                ? 'bg-white text-[#0A192F] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Complete Syllabus
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('study')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'study'
                ? 'bg-white text-[#0A192F] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Study Material
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mcqs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'mcqs'
                ? 'bg-white text-[#08182e] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Unit-wise MCQs (100)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('videos')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-white text-[#08182e] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Video className="w-4 h-4" />
            Study Videos ({matchingVideos.length})
          </button>
        </div>

        <a
          href={getPathForView('practice_tests')}
          onClick={(e) => {
            if (!isPlainLeftClick(e)) return;
            e.preventDefault();
            onNavigate('practice_tests');
          }}
          className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
        >
          Take 100-Mark Full Mock Test →
        </a>
      </div>

      {/* Tab Content */}
      {activeTab === 'syllabus' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {currentPost.units.map((unit, idx) => (
            <div key={unit.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-emerald-700">
                    Unit {idx + 1} · {unit.weightagePercent}% Weightage
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0A192F] mt-1">
                    {unit.title}
                  </h2>
                </div>
                <span className="font-mono text-sm font-bold text-slate-700 tabular-nums">
                  {unit.weightagePercent} Marks
                </span>
              </div>

              <ul className="space-y-2 text-sm text-slate-700">
                {unit.topics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2">
                    <span className="text-emerald-700 font-bold mt-0.5">•</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>

              <div className="print:hidden pt-3 border-t border-slate-100 flex items-center gap-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    handleUnitChange(idx);
                    setActiveTab('study');
                  }}
                  className="text-[#0A192F] hover:text-emerald-700 cursor-pointer"
                >
                  Read Study Material
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => {
                    handleUnitChange(idx);
                    setActiveTab('mcqs');
                  }}
                  className="text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  Practice Unit MCQs
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'study' && (
        <div className="space-y-5">
          <div className="print:hidden flex flex-wrap gap-2">
            {currentPost.units.map((unit, idx) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleUnitChange(idx)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  safeUnitIdx === idx
                    ? 'bg-[#0A192F] text-white border-[#0A192F]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                Unit {idx + 1}: {unit.title}
              </button>
            ))}
          </div>

          {activeUnit && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <div className="text-xs font-medium text-emerald-700">
                  Study Notes · {currentPost.title}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0A192F] mt-1">
                  {activeUnit.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-700 mt-3 leading-relaxed">
                  {activeUnit.studyMaterial.summary}
                </p>
              </div>

              <div className="pt-5 border-t border-slate-200">
                <h3 className="font-display text-base font-bold text-[#0A192F] mb-3">
                  High-Yield Exam Key Facts
                </h3>
                <ul className="space-y-2.5">
                  {activeUnit.studyMaterial.keyPoints.map((kp) => (
                    <li
                      key={kp}
                      className="flex items-start gap-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg p-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="print:hidden pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('mcqs')}
                  className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Practice {activeUnit.title} MCQs
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'mcqs' && (
        <div className="space-y-5">
          {/* Unit Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {currentPost.units.map((unit, idx) => (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => handleUnitChange(idx)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    safeUnitIdx === idx
                      ? 'bg-[#0A192F] text-white border-[#0A192F]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Unit {idx + 1}: {unit.title}
                </button>
              ))}
            </div>

            {quizSubmitted && (
              <div className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                Score: {unitScore}/{unitMcqs.length} ({Math.round((unitScore / unitMcqs.length) * 100)}%)
              </div>
            )}
          </div>

          {/* 100-MCQ Test Control Strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Shuffle className="w-3.5 h-3.5" />
                <span>
                  {unitMcqs.length} Topic MCQs · Attempt #{unitAttemptNumber} (Questions & Options Shuffled)
                </span>
              </div>
              <div className="text-xs sm:text-sm text-slate-600 tabular-nums">
                Answered: <strong className="text-[#08182e]">{Object.keys(answers).length}</strong> / {unitMcqs.length}
                {quizSubmitted && (
                  <span className="ml-3 font-semibold text-emerald-700">
                    · Result: {unitScore}/{unitMcqs.length} ({Math.round((unitScore / unitMcqs.length) * 100)}%)
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                  <Lock className="w-3 h-3 text-amber-700" />
                  1-Click Option Lock (persists on refresh until submitted)
                </span>
                <span>
                  · Practice Only (0 Points) — MCQ Pack points apply only in{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('mcq_bank')}
                    className="font-semibold text-emerald-700 hover:underline cursor-pointer"
                  >
                    5000 MCQs Bank
                  </button>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAllMcqs((v) => !v)}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {showAllMcqs ? 'Page View (10 per page)' : 'Show All 100 Questions'}
              </button>

              <button
                type="button"
                disabled={hasLockedAnswersInProgress}
                onClick={startFreshShuffledUnitTest}
                title={
                  hasLockedAnswersInProgress
                    ? 'Submit current test first to unlock Next Test'
                    : 'Generate a new shuffled 100-MCQ test order'
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-45 disabled:cursor-not-allowed text-emerald-800 text-xs font-semibold cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {hasLockedAnswersInProgress ? 'Submit Test to Shuffle Next' : 'Next Test (New Order)'}
              </button>

              {quizSubmitted && Math.round((unitScore / unitMcqs.length) * 100) >= 80 && (
                <button
                  type="button"
                  onClick={() => setShowCertificate(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-[#08182e] text-xs font-semibold cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  View Certificate
                </button>
              )}
            </div>
          </div>

          {/* 10-Per-Page Range Navigator */}
          {!showAllMcqs && unitMcqs.length > 10 && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 border border-slate-200 rounded-xl p-2.5">
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: Math.ceil(unitMcqs.length / 10) }, (_, pageIdx) => {
                  const start = pageIdx * 10 + 1;
                  const end = Math.min((pageIdx + 1) * 10, unitMcqs.length);
                  const active = mcqPage === pageIdx;
                  const answeredInSlice = unitMcqs
                    .slice(pageIdx * 10, pageIdx * 10 + 10)
                    .filter((q) => answers[q.id] !== undefined).length;
                  return (
                    <button
                      key={pageIdx}
                      type="button"
                      onClick={() => setMcqPage(pageIdx)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#08182e] text-white'
                          : answeredInSlice === 10
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {start}–{end}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={mcqPage === 0}
                  onClick={() => setMcqPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev 10
                </button>
                <button
                  type="button"
                  disabled={(mcqPage + 1) * 10 >= unitMcqs.length}
                  onClick={() =>
                    setMcqPage((p) => Math.min(Math.ceil(unitMcqs.length / 10) - 1, p + 1))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Next 10
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Question List (Paginated 10 or All 100) */}
          <div className="space-y-4">
            {(showAllMcqs
              ? unitMcqs.map((q, idx) => ({ q, globalIdx: idx }))
              : unitMcqs
                  .slice(mcqPage * 10, mcqPage * 10 + 10)
                  .map((q, idx) => ({ q, globalIdx: mcqPage * 10 + idx }))
            ).map(({ q, globalIdx }) => {
              const selected = answers[q.id];
              const bookmarked = isBookmarked(q.id);
              return (
                <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm font-semibold text-[#0A192F]">
                      <span className="font-mono text-slate-500 mr-2 tabular-nums">
                        Q{globalIdx + 1}.
                      </span>
                      {q.question}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(q, `${currentPost.title} · ${activeUnit.title}`)}
                      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
                      className={`p-2 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                        bookmarked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'border-slate-200 text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => {
                      const isLockedQuestion = selected !== undefined;
                      const isChosen = selected === oIdx;
                      const isCorrect = q.correctIndex === oIdx;
                      let optionStyle =
                        'border-slate-200 bg-white text-slate-800 hover:border-slate-400 cursor-pointer';

                      if (quizSubmitted) {
                        if (isCorrect) {
                          optionStyle =
                            'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold cursor-default';
                        } else if (isChosen && !isCorrect) {
                          optionStyle = 'border-red-500 bg-red-50 text-red-900 cursor-default';
                        } else {
                          optionStyle = 'border-slate-200 bg-white text-slate-500 cursor-default';
                        }
                      } else if (isChosen) {
                        optionStyle =
                          'border-[#0A192F] bg-slate-100 text-[#0A192F] font-semibold cursor-not-allowed';
                      } else if (isLockedQuestion) {
                        optionStyle =
                          'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-70';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={quizSubmitted || isLockedQuestion}
                          onClick={() =>
                            setAnswers((prev) => {
                              if (prev[q.id] !== undefined) return prev;
                              return { ...prev, [q.id]: oIdx };
                            })
                          }
                          className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors flex items-center justify-between gap-2 ${optionStyle}`}
                        >
                          <span>
                            <span className="font-mono text-xs mr-2 opacity-70">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            {opt}
                          </span>
                          {!quizSubmitted && isChosen && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 shrink-0">
                              <Lock className="w-3.5 h-3.5" />
                              Locked
                            </span>
                          )}
                          {quizSubmitted && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          )}
                          {quizSubmitted && isChosen && !isCorrect && (
                            <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      <strong className="text-[#0A192F]">Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              {!quizSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitUnitQuiz}
                  className="px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Submit All {unitMcqs.length} & Check Explanations
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startFreshShuffledUnitTest}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#0A192F] hover:bg-[#112645] text-white text-sm font-semibold cursor-pointer"
                >
                  <Shuffle className="w-4 h-4 text-emerald-400" />
                  Next Test (100 MCQs · Changed Order)
                </button>
              )}
            </div>

            {!showAllMcqs && unitMcqs.length > 10 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={mcqPage === 0}
                  onClick={() => {
                    setMcqPage((p) => Math.max(0, p - 1));
                    window.scrollTo({ top: 320, behavior: 'smooth' });
                  }}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white disabled:opacity-40 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  ← Previous 10
                </button>
                <button
                  type="button"
                  disabled={(mcqPage + 1) * 10 >= unitMcqs.length}
                  onClick={() => {
                    setMcqPage((p) => Math.min(Math.ceil(unitMcqs.length / 10) - 1, p + 1));
                    window.scrollTo({ top: 320, behavior: 'smooth' });
                  }}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white disabled:opacity-40 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Next 10 →
                </button>
              </div>
            )}
          </div>

          <CertificateModal
            certificate={
              showCertificate && quizSubmitted
                ? {
                    studentName: profile.displayName,
                    testTitle: `${currentPost.title} — ${activeUnit.title}`,
                    category: currentPost.orgName,
                    score: unitScore,
                    totalMarks: unitMcqs.length,
                    percentage: Math.round((unitScore / unitMcqs.length) * 100),
                    dateLabel: new Date().toLocaleDateString('en-PK', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    }),
                    certificateId: `MP-UNIT-${unitAttemptNumber}`,
                  }
                : null
            }
            onClose={() => setShowCertificate(false)}
          />
        </div>
      )}

      {activeTab === 'videos' && (
        <div className="space-y-5">
          {matchingVideos.length === 0 ? (
            <div className="merit-card rounded-2xl p-8 text-center space-y-2">
              <Video className="w-8 h-8 text-emerald-700 mx-auto" />
              <h3 className="font-display text-base font-bold text-[#08182e]">
                No Study Videos Added for {org.shortName} Yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                Admin can paste YouTube or Facebook study lecture links from the Admin Panel under the Study Videos tab, and they will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {matchingVideos.map((v) => (
                <StudyVideoCard key={v.id} video={v} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
