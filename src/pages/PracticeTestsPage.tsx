import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { PARAGRAPH_LESSONS } from '../data/examsData';
import {
  getPracticeQuestionsBySubjects,
  PRACTICE_SUBJECTS,
  PracticeSubject,
  shuffleQuestionsAndOptions,
} from '../data/mcqBank5000';
import { useAuth } from '../context/AuthContext';
import { LiveOfficialJob, MCQ, TestAttemptRecord } from '../types/exam';
import { CertificateModal } from '../components/CertificateModal';
import { buildAutoTestForJob } from '../utils/autoJobPrep';

type PracticeMode = 'paragraph_study' | 'paragraph_test' | 'two_unit' | 'full_mock';

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface PersistedPracticeSession {
  activeTest: {
    testType: TestAttemptRecord['testType'];
    title: string;
    category: string;
    questions: MCQ[];
    totalSeconds: number;
    passage?: string;
  };
  answers: Record<string, number>;
  currentIndex: number;
  secondsLeft: number;
  savedAtMs: number;
}

function getPracticeStorageKey(uid: string): string {
  return `meritpath_practice_session_v1_${uid}`;
}

interface PracticeTestsPageProps {
  pendingJobTest?: LiveOfficialJob | null;
  onClearPendingJobTest?: () => void;
}

export const PracticeTestsPage: React.FC<PracticeTestsPageProps> = ({
  pendingJobTest,
  onClearPendingJobTest,
}) => {
  const { profile, recordPracticeAttempt, toggleBookmark, isBookmarked } = useAuth();
  const [showCertificate, setShowCertificate] = useState(false);

  const [mode, setMode] = useState<PracticeMode>('paragraph_study');
  const [selectedParagraphIdx, setSelectedParagraphIdx] = useState(0);

  // Two-unit selector
  const [unitOne, setUnitOne] = useState<PracticeSubject>('Pakistan Studies');
  const [unitTwo, setUnitTwo] = useState<PracticeSubject>('English');

  // Active test state
  const [activeTest, setActiveTest] = useState<{
    testType: TestAttemptRecord['testType'];
    title: string;
    category: string;
    questions: MCQ[];
    totalSeconds: number;
    passage?: string;
  } | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
    durationUsed: number;
  } | null>(null);
  const [showExplanations, setShowExplanations] = useState(true);

  const activeLesson = PARAGRAPH_LESSONS[selectedParagraphIdx] || PARAGRAPH_LESSONS[0];
  const practiceStorageKey = getPracticeStorageKey(profile.uid);

  const clearSavedPracticeSession = () => {
    try {
      window.localStorage.removeItem(practiceStorageKey);
    } catch {
      // ignore storage errors
    }
  };

  // Auto-launch 100-MCQ mock test when triggered from a newly announced live job
  useEffect(() => {
    if (!pendingJobTest) return;
    const generated = buildAutoTestForJob(pendingJobTest);
    clearSavedPracticeSession();
    const totalSecs = generated.durationMinutes * 60;
    setActiveTest({
      testType: 'full_mock',
      title: generated.title,
      category: generated.category,
      questions: generated.questions,
      totalSeconds: totalSecs,
    });
    setCurrentIndex(0);
    setAnswers({});
    setSecondsLeft(totalSecs);
    setSubmittedResult(null);
    onClearPendingJobTest?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingJobTest]);

  // Restore any in-progress test across page reloads so ticked answers remain locked
  useEffect(() => {
    if (pendingJobTest || activeTest || submittedResult) return;
    try {
      const raw = window.localStorage.getItem(practiceStorageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as PersistedPracticeSession;
      if (saved.activeTest && Array.isArray(saved.activeTest.questions) && saved.activeTest.questions.length > 0) {
        const elapsed = Math.max(0, Math.floor((Date.now() - (saved.savedAtMs || Date.now())) / 1000));
        const restoredSeconds = Math.max(0, (saved.secondsLeft ?? saved.activeTest.totalSeconds) - elapsed);
        setActiveTest(saved.activeTest);
        setAnswers(saved.answers && typeof saved.answers === 'object' ? saved.answers : {});
        setCurrentIndex(
          typeof saved.currentIndex === 'number'
            ? Math.max(0, Math.min(saved.activeTest.questions.length - 1, saved.currentIndex))
            : 0
        );
        setSecondsLeft(restoredSeconds);
      }
    } catch {
      // ignore corrupted storage
    }
  }, [practiceStorageKey, activeTest, submittedResult]);

  // Persist active test session until submitted
  useEffect(() => {
    if (!activeTest || submittedResult) return;
    const saveSnapshot = () => {
      try {
        const payload: PersistedPracticeSession = {
          activeTest,
          answers,
          currentIndex,
          secondsLeft,
          savedAtMs: Date.now(),
        };
        window.localStorage.setItem(practiceStorageKey, JSON.stringify(payload));
      } catch {
        // ignore quota errors
      }
    };
    saveSnapshot();
    window.addEventListener('beforeunload', saveSnapshot);
    return () => window.removeEventListener('beforeunload', saveSnapshot);
  }, [practiceStorageKey, activeTest, submittedResult, answers, currentIndex, secondsLeft]);

  useEffect(() => {
    if (!activeTest || submittedResult) return;
    if (secondsLeft <= 0) {
      handleFinishTest();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTest, submittedResult, secondsLeft]);

  const startTest = (params: {
    testType: TestAttemptRecord['testType'];
    title: string;
    category: string;
    questions: MCQ[];
    durationMinutes: number;
    passage?: string;
  }) => {
    const totalSecs = params.durationMinutes * 60;
    setActiveTest({
      testType: params.testType,
      title: params.title,
      category: params.category,
      questions: params.questions,
      totalSeconds: totalSecs,
      passage: params.passage,
    });
    setCurrentIndex(0);
    setAnswers({});
    setSecondsLeft(totalSecs);
    setSubmittedResult(null);
  };

  const handleStartParagraphTest = (lessonIdx: number) => {
    const lesson = PARAGRAPH_LESSONS[lessonIdx];
    const freshSeed = Date.now() + Math.floor(Math.random() * 50000);
    startTest({
      testType: 'paragraph_test',
      title: `Paragraph Test: ${lesson.title}`,
      category: lesson.subject,
      questions: shuffleQuestionsAndOptions(lesson.questions, freshSeed),
      durationMinutes: 10,
      passage: lesson.passage,
    });
  };

  const handleStartTwoUnitTest = () => {
    const chosen = unitOne === unitTwo ? [unitOne] : [unitOne, unitTwo];
    const freshSeed = Date.now() + Math.floor(Math.random() * 50000);
    const questions = getPracticeQuestionsBySubjects(chosen, 100, freshSeed);
    startTest({
      testType: 'two_unit_test',
      title: `Two-Unit Combined Test: ${unitOne} + ${unitTwo}`,
      category: `${unitOne} & ${unitTwo}`,
      questions,
      durationMinutes: 90,
    });
  };

  const handleStartFullMock = () => {
    const freshSeed = Date.now() + Math.floor(Math.random() * 50000);
    const questions = getPracticeQuestionsBySubjects([], 100, freshSeed);
    startTest({
      testType: 'full_mock',
      title: 'Pakistan & AJK Full Mock Test (100 Marks)',
      category: 'Full Mock Simulation',
      questions,
      durationMinutes: 90,
    });
  };

  const handleStartAsfMock = () => {
    const freshSeed = Date.now() + Math.floor(Math.random() * 50000);
    const questions = getPracticeQuestionsBySubjects(
      ['General Knowledge', 'English', 'Pakistan Studies', 'Islamiat', 'Mathematics & IQ'],
      100,
      freshSeed
    );
    startTest({
      testType: 'full_mock',
      title: 'ASF Corporal / ASI Full Screening Mock (100 Marks)',
      category: 'Airports Security Force (ASF)',
      questions,
      durationMinutes: 90,
    });
  };

  const handleFinishTest = async () => {
    if (!activeTest || submittedResult) return;
    clearSavedPracticeSession();
    let score = 0;
    activeTest.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) score += 1;
    });
    const total = activeTest.questions.length;
    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= 50;
    const durationUsed = Math.max(1, activeTest.totalSeconds - secondsLeft);

    setSubmittedResult({ score, total, percentage, passed, durationUsed });
    await recordPracticeAttempt({
      testType: activeTest.testType,
      title: activeTest.title,
      category: activeTest.category,
      score,
      totalMarks: total,
      durationSeconds: durationUsed,
    });
  };

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  // Active Test Runner UI
  if (activeTest) {
    const currentQ = activeTest.questions[currentIndex];
    const bookmarked = currentQ ? isBookmarked(currentQ.id) : false;

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-20">
        {/* Top Test Bar */}
        <div className="bg-[#0A192F] text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-emerald-400 font-medium">{activeTest.category}</div>
            <h1 className="font-display text-lg sm:text-xl font-bold">{activeTest.title}</h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#112645] border border-slate-700 font-mono text-sm font-bold tabular-nums">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            {!submittedResult ? (
              <button
                type="button"
                onClick={handleFinishTest}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Submit Test
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveTest(null);
                  setSubmittedResult(null);
                }}
                className="px-4 py-2 rounded-lg bg-white text-[#0A192F] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Exit to Practice Modes
              </button>
            )}
          </div>
        </div>

        {/* Result Summary + Answer Explanations */}
        {submittedResult ? (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="text-xs font-semibold text-emerald-700 mb-1">
                  Test Result & Evaluation
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
                  {submittedResult.passed ? 'Passed Practice Assessment' : 'Needs Further Revision'}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Completed in {formatTimer(submittedResult.durationUsed)} · Reviewed answers saved to your Test History.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <div className="text-xs text-slate-500">Marks Scored</div>
                  <div className="font-mono text-2xl font-bold text-[#0A192F] tabular-nums">
                    {submittedResult.score} / {submittedResult.total}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Percentage</div>
                  <div
                    className={`font-mono text-2xl font-bold tabular-nums ${
                      submittedResult.passed ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {submittedResult.percentage}%
                  </div>
                </div>
                {submittedResult.passed && (
                  <button
                    type="button"
                    onClick={() => setShowCertificate(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-[#08182e] text-sm font-semibold cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-amber-600" />
                    View Certificate
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const freshSeed = Date.now() + Math.floor(Math.random() * 50000);
                    setActiveTest((prev) =>
                      prev
                        ? {
                            ...prev,
                            questions: shuffleQuestionsAndOptions(prev.questions, freshSeed),
                          }
                        : null
                    );
                    setAnswers({});
                    setCurrentIndex(0);
                    setSecondsLeft(activeTest.totalSeconds);
                    setSubmittedResult(null);
                    setShowCertificate(false);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0A192F] text-white text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Next Test (New Order)
                </button>
              </div>
            </div>

            <CertificateModal
              certificate={
                showCertificate
                  ? {
                      studentName: profile.displayName,
                      testTitle: activeTest.title,
                      category: activeTest.category,
                      score: submittedResult.score,
                      totalMarks: submittedResult.total,
                      percentage: submittedResult.percentage,
                      dateLabel: new Date().toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      }),
                      certificateId: `MP-${activeTest.testType.toUpperCase()}`,
                    }
                  : null
              }
              onClose={() => setShowCertificate(false)}
            />

            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0A192F]">
                Complete Answer Explanations ({activeTest.questions.length} Questions)
              </h3>
              <button
                type="button"
                onClick={() => setShowExplanations((p) => !p)}
                className="text-xs font-semibold text-emerald-700 cursor-pointer"
              >
                {showExplanations ? 'Collapse Explanations' : 'Show Explanations'}
              </button>
            </div>

            {showExplanations && (
              <div className="space-y-3">
                {activeTest.questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const correct = chosen === q.correctIndex;
                  const bm = isBookmarked(q.id);
                  return (
                    <div
                      key={q.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-sm font-semibold text-[#0A192F]">
                          <span className="font-mono text-slate-500 mr-2 tabular-nums">
                            Q{idx + 1}.
                          </span>
                          {q.question}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {correct ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              Correct
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                              <XCircle className="w-4 h-4" />
                              {chosen === undefined ? 'Unanswered' : 'Incorrect'}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleBookmark(q, activeTest.title)}
                            className={`p-1.5 rounded border cursor-pointer ${
                              bm
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'border-slate-200 text-slate-400 hover:text-slate-700'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${bm ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <div className="text-xs text-slate-700">
                        <span className="font-semibold text-emerald-700">
                          Correct Answer: {String.fromCharCode(65 + q.correctIndex)}.{' '}
                          {q.options[q.correctIndex]}
                        </span>
                        {chosen !== undefined && chosen !== q.correctIndex && (
                          <span className="ml-3 text-red-700">
                            Your Choice: {String.fromCharCode(65 + chosen)}. {q.options[chosen]}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <strong className="text-[#0A192F]">Explanation:</strong> {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Active Question View */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-5">
              {activeTest.passage && (
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-semibold text-emerald-700 mb-2">
                    Reference Paragraph
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{activeTest.passage}</p>
                </div>
              )}

              {currentQ && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">
                        Question <span className="font-mono tabular-nums">{currentIndex + 1}</span> of{' '}
                        <span className="font-mono tabular-nums">{activeTest.questions.length}</span> ·{' '}
                        {currentQ.subject}
                      </div>
                      <h2 className="text-base sm:text-lg font-semibold text-[#0A192F]">
                        {currentQ.question}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(currentQ, activeTest.title)}
                      aria-label="Bookmark question"
                      className={`p-2 rounded-lg border shrink-0 cursor-pointer ${
                        bookmarked
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'border-slate-200 text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {answers[currentQ.id] !== undefined && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1">
                        <Lock className="w-3.5 h-3.5 text-amber-700" />
                        Answer Locked — 1 selection allowed per question until test completion
                      </div>
                    )}
                    {currentQ.options.map((opt, oIdx) => {
                      const isLockedQuestion = answers[currentQ.id] !== undefined;
                      const chosen = answers[currentQ.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={isLockedQuestion}
                          onClick={() =>
                            setAnswers((prev) => {
                              if (prev[currentQ.id] !== undefined) return prev;
                              return { ...prev, [currentQ.id]: oIdx };
                            })
                          }
                          className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center justify-between gap-2 min-h-[44px] ${
                            chosen
                              ? 'border-emerald-700 bg-emerald-50 text-[#0A192F] font-semibold cursor-not-allowed'
                              : isLockedQuestion
                              ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-70'
                              : 'border-slate-200 hover:border-slate-400 text-slate-800 cursor-pointer'
                          }`}
                        >
                          <span>
                            <span className="font-mono text-xs mr-2.5 text-slate-500">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            {opt}
                          </span>
                          {chosen && <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    {currentIndex < activeTest.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIndex((i) =>
                            Math.min(activeTest.questions.length - 1, i + 1)
                          )
                        }
                        className="px-5 py-2 rounded-lg bg-[#0A192F] text-white text-sm font-semibold cursor-pointer"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleFinishTest}
                        className="px-5 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                      >
                        Finish & View Result
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Navigator Sidebar */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0A192F]">Question Navigator</span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {answeredCount}/{activeTest.questions.length} Answered
                  </span>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-72 overflow-y-auto pr-1">
                  {activeTest.questions.map((q, idx) => {
                    const isCurrent = idx === currentIndex;
                    const isAns = answers[q.id] !== undefined;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-8 rounded text-xs font-mono font-semibold tabular-nums cursor-pointer transition-colors ${
                          isCurrent
                            ? 'bg-[#0A192F] text-white'
                            : isAns
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 pb-20">
      {/* Header */}
      <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-8 border border-slate-700/60">
        <p className="text-xs font-medium text-emerald-400 mb-2">
          Interactive Assessment Studio · 1-Click Option Lock · Practice Only (0 Points)
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
          Practice & Timed Mock Tests
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
          Master comprehension with Paragraph Study and Paragraph Tests, combine any two syllabus units for a 100-Mark challenge, or sit a Full 100-Mark Mock Examination. Note: Practice tests award 0 Points — MCQ Pack points are tracked privately inside your Profile via the 5000 MCQs Bank.
        </p>
      </div>

      {/* 4 Mode Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            id: 'paragraph_study' as const,
            title: 'Paragraph Study',
            sub: 'Guided passages & vocabulary',
            icon: BookOpen,
          },
          {
            id: 'paragraph_test' as const,
            title: 'Paragraph Test',
            sub: 'Timed reading comprehension',
            icon: FileText,
          },
          {
            id: 'two_unit' as const,
            title: 'Two Unit Combined (100 Marks)',
            sub: 'Pick 2 units · 100 MCQs',
            icon: Layers,
          },
          {
            id: 'full_mock' as const,
            title: 'Full Mock Test (100 Marks)',
            sub: 'Complete timed simulation',
            icon: Trophy,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0A192F] text-white border-[#0A192F]'
                  : 'bg-white text-[#0A192F] border-slate-200 hover:border-emerald-700/60'
              }`}
            >
              <Icon
                className={`w-5 h-5 mb-2.5 ${
                  active ? 'text-emerald-400' : 'text-emerald-700'
                }`}
              />
              <div className="font-display text-sm font-bold">{item.title}</div>
              <div className={`text-xs mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {item.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mode 1: Paragraph Study */}
      {mode === 'paragraph_study' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {PARAGRAPH_LESSONS.map((lesson, idx) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setSelectedParagraphIdx(idx)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border cursor-pointer ${
                  selectedParagraphIdx === idx
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {lesson.subject}: {lesson.title}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="text-xs text-slate-500">
                {activeLesson.subject} · {activeLesson.readingTime}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A192F] mt-1">
                {activeLesson.title}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                {activeLesson.passage}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-200">
              <div>
                <h3 className="font-display text-sm font-bold text-[#0A192F] mb-3">
                  Key Exam Takeaways
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {activeLesson.keyTakeaways.map((kt) => (
                    <li key={kt} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{kt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-display text-sm font-bold text-[#0A192F] mb-3">
                  Key Vocabulary
                </h3>
                <dl className="space-y-2.5 text-sm">
                  {activeLesson.vocabulary.map((v) => (
                    <div key={v.term} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                      <dt className="font-semibold text-[#0A192F]">{v.term}</dt>
                      <dd className="text-xs text-slate-600 mt-0.5">{v.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleStartParagraphTest(selectedParagraphIdx)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Start Timed Paragraph Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Paragraph Test Launcher */}
      {mode === 'paragraph_test' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PARAGRAPH_LESSONS.map((lesson, idx) => (
            <div
              key={lesson.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-medium text-emerald-700 mb-1.5">
                  {lesson.subject} · {lesson.questions.length} MCQs · 10 Mins
                </div>
                <h3 className="font-display text-lg font-bold text-[#0A192F]">
                  {lesson.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 line-clamp-3">{lesson.passage}</p>
              </div>
              <button
                type="button"
                onClick={() => handleStartParagraphTest(idx)}
                className="mt-5 w-full py-2.5 px-4 rounded-lg bg-[#0A192F] hover:bg-[#112645] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Launch Paragraph Test
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Mode 3: Two Unit Combined Test 100 Marks */}
      {mode === 'two_unit' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0A192F]">
              Configure Two-Unit Combined Test (100 Marks)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select two syllabus units below to generate a 100-question timed assessment (90 minutes) with complete answer explanations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                First Syllabus Unit
              </label>
              <select
                value={unitOne}
                onChange={(e) => setUnitOne(e.target.value as PracticeSubject)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {PRACTICE_SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Second Syllabus Unit
              </label>
              <select
                value={unitTwo}
                onChange={(e) => setUnitTwo(e.target.value as PracticeSubject)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {PRACTICE_SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              Format: 100 Questions · 100 Marks · 90 Minutes
            </div>
            <button
              type="button"
              onClick={handleStartTwoUnitTest}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Start 100-Mark Two-Unit Test
            </button>
          </div>
        </div>
      )}

      {/* Mode 4: Full Mock Test 100 Marks */}
      {mode === 'full_mock' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-emerald-700">
              Complete Examination Simulation
            </div>
            <h2 className="font-display text-2xl font-bold text-[#0A192F]">
              Full Competitive Mock Test (100 Marks)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Simulates official FPSC, AJKPSC, Police ASI, Army Officer, and NTS screening papers across Pakistan Studies, AJK Studies, Islamiat, English, General Knowledge, Everyday Science, Computer Science, and Mathematics.
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-xs font-mono text-slate-700 tabular-nums">
              <span>100 Questions</span>
              <span>100 Total Marks</span>
              <span>90 Minutes Countdown</span>
              <span>Full Explanations Included</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={handleStartFullMock}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <Play className="w-4 h-4" />
              Begin 100-Mark Full Mock
            </button>
            <button
              type="button"
              onClick={handleStartAsfMock}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0A192F] hover:bg-[#112645] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <Play className="w-4 h-4 text-emerald-400" />
              ASF Corporal / ASI Mock (100 Marks)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
