import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Bookmark,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  HeartPulse,
  HelpCircle,
  Lock,
  MessageSquare,
  Printer,
  RotateCw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  CURRENT_AFFAIRS_ITEMS,
  INTERVIEW_QUESTIONS,
  MEDICAL_CHECKLIST,
  PAST_PAPERS_ARCHIVE,
  PastPaperArchiveItem,
  PHYSICAL_STANDARDS,
  VOCAB_FLASHCARDS,
} from '../data/prepHubData';
import { getPracticeQuestionsBySubjects } from '../data/mcqBank5000';
import { useAuth } from '../context/AuthContext';
import { MCQ, PageView } from '../types/exam';

interface PrepHubPageProps {
  onNavigate: (page: PageView) => void;
}

type PrepTab = 'daily_challenge' | 'current_vocab' | 'physical_issb' | 'past_papers';

function getTodaySeed(): number {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

function getTodayLabel(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface PersistedDailySession {
  dateLabel: string;
  dailyStarted: boolean;
  dailyAnswers: Record<string, number>;
  dailyStartMs: number;
}

interface PersistedPastPaperSession {
  paper: PastPaperArchiveItem;
  questions: MCQ[];
  ppAnswers: Record<string, number>;
}

const PREP_TAB_KEY = 'meritpath_prephub_tab_v1';

function getDailySessionKey(uid: string): string {
  return `meritpath_daily_session_v1_${uid}`;
}

function getPastPaperSessionKey(uid: string): string {
  return `meritpath_pastpaper_session_v1_${uid}`;
}

export const PrepHubPage: React.FC<PrepHubPageProps> = ({ onNavigate }) => {
  const {
    profile,
    completeDailyChallenge,
    recordPracticeAttempt,
    toggleBookmark,
    isBookmarked,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<PrepTab>(() => {
    try {
      const saved = window.localStorage.getItem(PREP_TAB_KEY) as PrepTab | null;
      if (
        saved &&
        (['daily_challenge', 'current_vocab', 'physical_issb', 'past_papers'] as PrepTab[]).includes(
          saved
        )
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'daily_challenge';
  });

  // 1. Daily Challenge state
  const todayLabel = getTodayLabel();
  const alreadyCompletedToday = profile.lastDailyChallengeDate === todayLabel;
  const dailyQuestions: MCQ[] = useMemo(() => {
    const seed = getTodaySeed() % 4500;
    return getPracticeQuestionsBySubjects(
      ['Pakistan Studies', 'General Knowledge', 'Islamiat', 'English', 'Mathematics & IQ'],
      10,
      seed
    );
  }, []);
  const [dailyStarted, setDailyStarted] = useState(false);
  const [dailyAnswers, setDailyAnswers] = useState<Record<string, number>>({});
  const [dailyResult, setDailyResult] = useState<{
    score: number;
    total: number;
  } | null>(null);
  const [dailyStartMs, setDailyStartMs] = useState(Date.now());

  // 2. Current Affairs & Vocab Flashcards state
  const [caScope, setCaScope] = useState<'All' | 'Pakistan' | 'AJK' | 'World'>('All');
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);

  // 3. Physical & ISSB Interview filter
  const [interviewCat, setInterviewCat] = useState<
    'All' | 'ISSB / Forces' | 'PSC / Civil Service' | 'Police'
  >('All');

  // 4. Past Papers Archive & Practice Mode
  const [ppRegion, setPpRegion] = useState<'All' | 'Pakistan' | 'AJK'>('All');
  const [activePastPaper, setActivePastPaper] = useState<{
    paper: PastPaperArchiveItem;
    questions: MCQ[];
  } | null>(null);
  const [ppAnswers, setPpAnswers] = useState<Record<string, number>>({});
  const [ppSubmitted, setPpSubmitted] = useState(false);

  // Persist active tab
  useEffect(() => {
    try {
      window.localStorage.setItem(PREP_TAB_KEY, activeTab);
    } catch {
      // ignore storage errors
    }
  }, [activeTab]);

  // Restore in-progress Daily Challenge and Past Paper sessions on load/uid switch
  useEffect(() => {
    if (!dailyResult) {
      try {
        const raw = window.localStorage.getItem(getDailySessionKey(profile.uid));
        if (raw) {
          const saved = JSON.parse(raw) as PersistedDailySession;
          if (saved.dateLabel === todayLabel && saved.dailyStarted) {
            setDailyStarted(true);
            setDailyAnswers(saved.dailyAnswers || {});
            setDailyStartMs(saved.dailyStartMs || Date.now());
          }
        }
      } catch {
        // ignore storage errors
      }
    }
    if (!activePastPaper && !ppSubmitted) {
      try {
        const raw = window.localStorage.getItem(getPastPaperSessionKey(profile.uid));
        if (raw) {
          const saved = JSON.parse(raw) as PersistedPastPaperSession;
          if (saved.paper && Array.isArray(saved.questions) && saved.questions.length > 0) {
            setActivePastPaper({ paper: saved.paper, questions: saved.questions });
            setPpAnswers(saved.ppAnswers || {});
          }
        }
      } catch {
        // ignore storage errors
      }
    }
  }, [profile.uid, todayLabel, dailyResult, activePastPaper, ppSubmitted]);

  // Persist in-progress Daily Challenge until submitted
  useEffect(() => {
    if (!dailyStarted || dailyResult) return;
    try {
      const payload: PersistedDailySession = {
        dateLabel: todayLabel,
        dailyStarted: true,
        dailyAnswers,
        dailyStartMs,
      };
      window.localStorage.setItem(getDailySessionKey(profile.uid), JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [profile.uid, todayLabel, dailyStarted, dailyResult, dailyAnswers, dailyStartMs]);

  // Persist in-progress Past Paper quiz until submitted
  useEffect(() => {
    if (!activePastPaper || ppSubmitted) return;
    try {
      const payload: PersistedPastPaperSession = {
        paper: activePastPaper.paper,
        questions: activePastPaper.questions,
        ppAnswers,
      };
      window.localStorage.setItem(getPastPaperSessionKey(profile.uid), JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [profile.uid, activePastPaper, ppSubmitted, ppAnswers]);

  const filteredCurrentAffairs = CURRENT_AFFAIRS_ITEMS.filter(
    (item) => caScope === 'All' || item.scope === caScope
  );
  const currentCard = VOCAB_FLASHCARDS[cardIdx % VOCAB_FLASHCARDS.length];

  const filteredInterviews = INTERVIEW_QUESTIONS.filter(
    (q) => interviewCat === 'All' || q.category === interviewCat
  );

  const filteredPastPapers = PAST_PAPERS_ARCHIVE.filter(
    (p) => ppRegion === 'All' || p.region === ppRegion
  );

  const handleStartDailyChallenge = () => {
    setDailyAnswers({});
    setDailyResult(null);
    setDailyStartMs(Date.now());
    setDailyStarted(true);
  };

  const handleSubmitDailyChallenge = async () => {
    try {
      window.localStorage.removeItem(getDailySessionKey(profile.uid));
    } catch {
      // ignore
    }
    let correct = 0;
    dailyQuestions.forEach((q) => {
      if (dailyAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const durationSec = Math.max(10, Math.round((Date.now() - dailyStartMs) / 1000));
    await completeDailyChallenge({
      score: correct,
      totalMarks: dailyQuestions.length,
      durationSeconds: durationSec,
    });
    setDailyResult({
      score: correct,
      total: dailyQuestions.length,
    });
  };

  const handleStartPastPaperQuiz = (paper: PastPaperArchiveItem) => {
    const seed = paper.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const questions = getPracticeQuestionsBySubjects(paper.subjects, 20, seed);
    setActivePastPaper({ paper, questions });
    setPpAnswers({});
    setPpSubmitted(false);
  };

  const handleSubmitPastPaperQuiz = async () => {
    if (!activePastPaper) return;
    setPpSubmitted(true);
    try {
      window.localStorage.removeItem(getPastPaperSessionKey(profile.uid));
    } catch {
      // ignore
    }
    let correct = 0;
    activePastPaper.questions.forEach((q) => {
      if (ppAnswers[q.id] === q.correctIndex) correct += 1;
    });
    await recordPracticeAttempt({
      testType: 'unit_practice',
      title: `Past Paper: ${activePastPaper.paper.title}`,
      category: activePastPaper.paper.department,
      score: correct,
      totalMarks: activePastPaper.questions.length,
      durationSeconds: 300,
    });
  };

  const toggleMasteredCard = (id: string) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-[#f3f6fa] pb-24">
      {/* Prep Hub Hero Header */}
      <section className="bg-merit-hero text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-emerald-400 mb-1.5">
              Daily Study & Selection Readiness
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              MeritPath Prep Hub
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Daily 10-MCQ Practice Quiz, Current Affairs & English Vocab Flashcards, Physical/Medical/ISSB Interview Guides, and Solved Past Papers Archive.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ai_tutor')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            Open AI Study Tutor
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Segmented Tab Bar */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-white border border-slate-200 rounded-xl shadow-2xs">
          {(
            [
              { id: 'daily_challenge', label: 'Daily Challenge', icon: Sparkles },
              { id: 'current_vocab', label: 'Current Affairs & Vocab', icon: BookOpen },
              { id: 'physical_issb', label: 'Physical, Medical & ISSB', icon: Activity },
              { id: 'past_papers', label: 'Past Papers Archive', icon: FileText },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#08182e] text-white'
                    : 'text-slate-600 hover:text-[#08182e] hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : 'text-emerald-700'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: DAILY CHALLENGE (Practice Only) */}
        {activeTab === 'daily_challenge' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Daily Challenge */}
            <div className="lg:col-span-8 merit-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-1">
                    <Flame className="w-4 h-4 text-amber-500" />
                    Study Consistency Streak: <span className="font-mono tabular-nums">{profile.streakCount} Days</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#08182e]">
                    Today’s 10-MCQ Daily Practice ({todayLabel})
                  </h2>
                </div>
                <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-md">
                  Practice Only (0 Points)
                </span>
              </div>

              {!dailyStarted ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-6 space-y-4">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Solve 10 fresh cross-subject MCQs selected for today ({todayLabel}) across Pakistan Studies, GK, Islamiat, English, and IQ to keep your daily preparation streak active. (Note: MCQ Pack points are earned exclusively in the 5000 MCQs Bank.)
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs font-medium text-slate-500">
                      {alreadyCompletedToday
                        ? 'Today’s daily practice completed — you can replay anytime!'
                        : 'Ready for today’s 10-MCQ warmup.'}
                    </span>
                    <button
                      type="button"
                      onClick={handleStartDailyChallenge}
                      className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                    >
                      {alreadyCompletedToday ? 'Replay Daily Quiz' : 'Start Daily Practice'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {dailyResult && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-display text-base font-bold text-[#08182e]">
                          Score: {dailyResult.score} / {dailyResult.total} (
                          {Math.round((dailyResult.score / dailyResult.total) * 100)}%)
                        </div>
                        <div className="text-xs text-emerald-800 mt-0.5">
                          Daily practice saved to your personal Test History.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleStartDailyChallenge}
                        className="px-3.5 py-2 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-800 cursor-pointer shrink-0"
                      >
                        Try Again
                      </button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {dailyQuestions.map((q, idx) => {
                      const picked = dailyAnswers[q.id];
                      const submitted = dailyResult !== null;
                      const bookmarked = isBookmarked(q.id);
                      return (
                        <div
                          key={q.id}
                          className="border border-slate-200 rounded-xl p-4 space-y-3 bg-white"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-sm font-semibold text-[#08182e]">
                              <span className="font-mono text-emerald-700 mr-1.5">
                                {idx + 1}.
                              </span>
                              {q.question}
                            </div>
                            <button
                              type="button"
                              aria-label="Bookmark question"
                              onClick={() => toggleBookmark(q, 'Daily Challenge')}
                              className={`p-1.5 rounded border shrink-0 cursor-pointer ${
                                bookmarked
                                  ? 'bg-amber-50 border-amber-300 text-amber-700'
                                  : 'border-slate-200 text-slate-400 hover:text-slate-700'
                              }`}
                            >
                              <Bookmark
                                className={`w-3.5 h-3.5 ${bookmarked ? 'fill-amber-500' : ''}`}
                              />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, oIdx) => {
                              const isLocked = picked !== undefined;
                              const isPicked = picked === oIdx;
                              const isRight = q.correctIndex === oIdx;
                              let cls =
                                'border-slate-200 bg-slate-50/70 hover:border-emerald-600 text-slate-800 cursor-pointer';
                              if (!submitted && isPicked) {
                                cls = 'border-[#08182e] bg-[#08182e] text-white cursor-not-allowed';
                              } else if (!submitted && isLocked) {
                                cls =
                                  'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-70';
                              } else if (submitted) {
                                if (isRight) {
                                  cls =
                                    'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold cursor-default';
                                } else if (isPicked) {
                                  cls = 'border-rose-500 bg-rose-50 text-rose-900 cursor-default';
                                } else {
                                  cls = 'border-slate-200 bg-white text-slate-500 cursor-default';
                                }
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  disabled={submitted || isLocked}
                                  onClick={() =>
                                    setDailyAnswers((prev) => {
                                      if (prev[q.id] !== undefined) return prev;
                                      return { ...prev, [q.id]: oIdx };
                                    })
                                  }
                                  className={`text-left px-3 py-2 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 ${cls}`}
                                >
                                  <span>
                                    <span className="font-mono font-semibold mr-1.5">
                                      {String.fromCharCode(65 + oIdx)}.
                                    </span>
                                    {opt}
                                  </span>
                                  {!submitted && isPicked && (
                                    <Lock className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                                  )}
                                  {submitted && isRight && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                  )}
                                  {submitted && isPicked && !isRight && (
                                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {submitted && (
                            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-start gap-2">
                              <HelpCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                              <span>{q.explanation}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!dailyResult && (
                    <button
                      type="button"
                      onClick={handleSubmitDailyChallenge}
                      className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                    >
                      Submit Daily Practice ({Object.keys(dailyAnswers).length}/{dailyQuestions.length} Answered)
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Right Sidebar: Internal Navigation Links */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="merit-card rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-[#08182e]">
                  Recommended Next Steps
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Move smoothly from daily warmup questions into full department syllabi, mock tests, and the 5,000+ MCQ Packs bank.
                </p>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('mcq_bank')}
                    className="w-full text-left px-4 py-2.5 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Open 5000 MCQs Bank (Pack 1 Free) →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="w-full text-left px-4 py-2.5 rounded-lg border border-slate-200 hover:border-emerald-700 text-[#08182e] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Explore Jobs & Post Syllabi →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('practice_tests')}
                    className="w-full text-left px-4 py-2.5 rounded-lg border border-slate-200 hover:border-emerald-700 text-[#08182e] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Timed 100-Mark Mock Tests →
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 2: CURRENT AFFAIRS & ENGLISH VOCABULARY FLASHCARDS */}
        {activeTab === 'current_vocab' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Current Affairs Feed */}
            <div className="lg:col-span-7 merit-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#08182e]">
                    Current Affairs Bulletins
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    High-yield Pakistan, AJK & World developments for FPSC, PPSC, AJKPSC & NTS.
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['All', 'Pakistan', 'AJK', 'World'] as const).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setCaScope(sc)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                        caScope === sc
                          ? 'bg-white text-[#08182e] shadow-xs'
                          : 'text-slate-600 hover:text-[#08182e]'
                      }`}
                    >
                      {sc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {filteredCurrentAffairs.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-4 space-y-1.5 bg-slate-50/40"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-emerald-700">{item.scope}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.dateLabel}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#08182e]">
                      {item.headline}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{item.keyFact}</p>
                    <div className="text-[11px] text-slate-500 pt-1">
                      Relevance: {item.examRelevance}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Interactive English Vocabulary Flashcards */}
            <div className="lg:col-span-5 merit-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#08182e]">
                    English Vocab Flashcards
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tap card to reveal Urdu meaning, synonyms & idioms
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                  {masteredIds.length}/{VOCAB_FLASHCARDS.length} Mastered
                </span>
              </div>

              <button
                type="button"
                onClick={() => setCardFlipped((prev) => !prev)}
                className="w-full text-left rounded-2xl border-2 border-[#08182e]/15 bg-gradient-to-br from-[#08182e] to-[#0f2747] text-white p-6 min-h-[250px] flex flex-col justify-between cursor-pointer transition-transform active:scale-[0.99]"
              >
                <div className="flex items-center justify-between text-xs text-emerald-300">
                  <span>{currentCard.partOfSpeech}</span>
                  <span className="inline-flex items-center gap-1">
                    <RotateCw className="w-3.5 h-3.5" />
                    Tap to Flip ({cardIdx + 1}/{VOCAB_FLASHCARDS.length})
                  </span>
                </div>

                {!cardFlipped ? (
                  <div className="py-6 text-center space-y-2">
                    <div className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {currentCard.word}
                    </div>
                    <div className="text-xs text-slate-300">
                      Click card to check meaning, Urdu translation & antonyms
                    </div>
                  </div>
                ) : (
                  <div className="py-2 space-y-2.5 text-sm">
                    <div className="font-bold text-amber-300 text-base">
                      {currentCard.word} — {currentCard.urduMeaning}
                    </div>
                    <p className="text-slate-100 leading-relaxed">{currentCard.meaning}</p>
                    <div className="text-xs text-emerald-300">
                      <strong>Synonym:</strong> {currentCard.synonym} ·{' '}
                      <strong>Antonym:</strong> {currentCard.antonym}
                    </div>
                    <div className="text-xs text-slate-300 italic">“{currentCard.example}”</div>
                  </div>
                )}

                <div className="text-[11px] text-slate-400">
                  {masteredIds.includes(currentCard.id)
                    ? 'Marked as Mastered'
                    : 'Not yet mastered'}
                </div>
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx((prev) =>
                      prev === 0 ? VOCAB_FLASHCARDS.length - 1 : prev - 1
                    );
                  }}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => toggleMasteredCard(currentCard.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    masteredIds.includes(currentCard.id)
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-emerald-700 text-white hover:bg-emerald-800'
                  }`}
                >
                  {masteredIds.includes(currentCard.id) ? 'Mastered ✓' : 'Mark Mastered'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx((prev) => (prev + 1) % VOCAB_FLASHCARDS.length);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#08182e] text-white text-xs font-semibold hover:bg-[#0f2747] cursor-pointer"
                >
                  Next Card
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PHYSICAL, MEDICAL & ISSB / INTERVIEW GUIDE */}
        {activeTab === 'physical_issb' && (
          <div className="space-y-6">
            {/* Physical Standards Table */}
            <div className="merit-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-700" />
                <h2 className="font-display text-xl font-bold text-[#08182e]">
                  Physical & Running Standards (Forces & Police)
                </h2>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <th className="py-3 px-4 font-semibold">Department</th>
                      <th className="py-3 px-4 font-semibold">Cadre / Post</th>
                      <th className="py-3 px-4 font-semibold">Height & Chest</th>
                      <th className="py-3 px-4 font-semibold">Running Target</th>
                      <th className="py-3 px-4 font-semibold">Strength Drills</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {PHYSICAL_STANDARDS.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-bold text-[#08182e]">{row.force}</td>
                        <td className="py-3.5 px-4 text-slate-700">{row.cadre}</td>
                        <td className="py-3.5 px-4 text-slate-700">
                          <div>{row.height}</div>
                          <div className="text-xs text-slate-500">{row.chest}</div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-emerald-700">
                          {row.running}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{row.strengthTests}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Medical Checklist */}
              <div className="lg:col-span-5 merit-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-5 h-5 text-emerald-700" />
                  <h2 className="font-display text-lg font-bold text-[#08182e]">
                    Initial Medical Clearance Checklist
                  </h2>
                </div>
                <ul className="space-y-3">
                  {MEDICAL_CHECKLIST.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ISSB & Commission Interview Questions */}
              <div className="lg:col-span-7 merit-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-emerald-700" />
                    <h2 className="font-display text-lg font-bold text-[#08182e]">
                      ISSB, Police & PSC Interview Guide
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
                    {(['All', 'ISSB / Forces', 'PSC / Civil Service', 'Police'] as const).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setInterviewCat(cat)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                            interviewCat === cat
                              ? 'bg-white text-[#08182e] shadow-xs'
                              : 'text-slate-600 hover:text-[#08182e]'
                          }`}
                        >
                          {cat}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredInterviews.map((iq) => (
                    <div
                      key={iq.id}
                      className="border border-slate-200 rounded-xl p-4 space-y-1.5 bg-slate-50/40"
                    >
                      <div className="text-[11px] font-semibold text-emerald-700">
                        {iq.category}
                      </div>
                      <div className="text-sm font-bold text-[#08182e]">{iq.question}</div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {iq.guidance}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PAST PAPERS ARCHIVE */}
        {activeTab === 'past_papers' && (
          <div className="space-y-6">
            {activePastPaper ? (
              <div className="merit-card rounded-2xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-semibold text-emerald-700">
                      {activePastPaper.paper.department} · {activePastPaper.paper.year}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#08182e]">
                      {activePastPaper.paper.title} (20-MCQ Practice Extract)
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Paper
                    </button>
                    <button
                      type="button"
                      disabled={!ppSubmitted && Object.keys(ppAnswers).length > 0}
                      onClick={() => {
                        try {
                          window.localStorage.removeItem(getPastPaperSessionKey(profile.uid));
                        } catch {
                          // ignore
                        }
                        setActivePastPaper(null);
                      }}
                      title={
                        !ppSubmitted && Object.keys(ppAnswers).length > 0
                          ? 'Submit current past paper test first'
                          : 'Back to Archive'
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#08182e] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                    >
                      {!ppSubmitted && Object.keys(ppAnswers).length > 0
                        ? 'Submit to Exit'
                        : 'Back to Archive'}
                    </button>
                  </div>
                </div>

                {ppSubmitted && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
                    <div className="font-display text-base font-bold text-[#08182e]">
                      Score:{' '}
                      {
                        activePastPaper.questions.filter(
                          (q) => ppAnswers[q.id] === q.correctIndex
                        ).length
                      }{' '}
                      / {activePastPaper.questions.length}
                    </div>
                    <span className="text-xs font-semibold text-emerald-800">
                      Logged to your Dashboard Test History
                    </span>
                  </div>
                )}

                <div className="space-y-4">
                  {activePastPaper.questions.map((q, idx) => {
                    const picked = ppAnswers[q.id];
                    const bookmarked = isBookmarked(q.id);
                    return (
                      <div
                        key={q.id}
                        className="border border-slate-200 rounded-xl p-4 space-y-3 bg-white"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-sm font-semibold text-[#08182e]">
                            <span className="font-mono text-emerald-700 mr-1.5">
                              Q{idx + 1}.
                            </span>
                            {q.question}
                          </div>
                          <button
                            type="button"
                            aria-label="Bookmark question"
                            onClick={() =>
                              toggleBookmark(q, `Past Paper: ${activePastPaper.paper.department}`)
                            }
                            className={`p-1.5 rounded border shrink-0 cursor-pointer ${
                              bookmarked
                                ? 'bg-amber-50 border-amber-300 text-amber-700'
                                : 'border-slate-200 text-slate-400 hover:text-slate-700'
                            }`}
                          >
                            <Bookmark
                              className={`w-3.5 h-3.5 ${bookmarked ? 'fill-amber-500' : ''}`}
                            />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const isLocked = picked !== undefined;
                            const isPicked = picked === oIdx;
                            const isRight = q.correctIndex === oIdx;
                            let cls =
                              'border-slate-200 bg-slate-50/70 hover:border-emerald-600 text-slate-800 cursor-pointer';
                            if (!ppSubmitted && isPicked) {
                              cls = 'border-[#08182e] bg-[#08182e] text-white cursor-not-allowed';
                            } else if (!ppSubmitted && isLocked) {
                              cls =
                                'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-70';
                            } else if (ppSubmitted) {
                              if (isRight) {
                                cls =
                                  'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold cursor-default';
                              } else if (isPicked) {
                                cls = 'border-rose-500 bg-rose-50 text-rose-900 cursor-default';
                              } else {
                                cls = 'border-slate-200 bg-white text-slate-500 cursor-default';
                              }
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={ppSubmitted || isLocked}
                                onClick={() =>
                                  setPpAnswers((prev) => {
                                    if (prev[q.id] !== undefined) return prev;
                                    return { ...prev, [q.id]: oIdx };
                                  })
                                }
                                className={`text-left px-3 py-2 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 ${cls}`}
                              >
                                <span>
                                  <span className="font-mono font-semibold mr-1.5">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  {opt}
                                </span>
                                {!ppSubmitted && isPicked && (
                                  <Lock className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                                )}
                                {ppSubmitted && isRight && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                )}
                                {ppSubmitted && isPicked && !isRight && (
                                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {ppSubmitted && (
                          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!ppSubmitted && (
                  <button
                    type="button"
                    onClick={handleSubmitPastPaperQuiz}
                    className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Past Paper Practice
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#08182e]">
                      Pakistan & AJK Solved Past Papers Archive
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Review repeated paper blueprints and practice 20-MCQ extracts modeled on FPSC, PPSC, AJKPSC, NTS & Army past exams.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
                    {(['All', 'Pakistan', 'AJK'] as const).map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setPpRegion(reg)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                          ppRegion === reg
                            ? 'bg-[#08182e] text-white'
                            : 'text-slate-600 hover:text-[#08182e]'
                        }`}
                      >
                        {reg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredPastPapers.map((paper) => (
                    <div key={paper.id} className="merit-card rounded-2xl p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-emerald-700">{paper.region}</span>
                          <span aria-hidden="true">·</span>
                          <span>{paper.year}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Clock className="w-3 h-3" />
                            {paper.totalMarks} Marks / {paper.durationMinutes}m
                          </span>
                        </div>

                        <h3 className="font-display text-lg font-bold text-[#08182e]">
                          {paper.title}
                        </h3>
                        <div className="text-xs font-medium text-slate-600">
                          {paper.department}
                        </div>

                        <ul className="space-y-1.5 pt-1">
                          {paper.repeatedTopics.map((tp, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                              <Award className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                              <span>{tp}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                          {paper.notes}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200">
                        <span className="text-[11px] text-slate-500 truncate">
                          {paper.subjects.join(' · ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStartPastPaperQuiz(paper)}
                          className="px-4 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Practice Paper MCQs
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
