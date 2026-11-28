import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bookmark,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  RotateCcw,
  Unlock,
  User,
  XCircle,
} from 'lucide-react';
import {
  getSetQuestions,
  QUESTIONS_PER_SET,
  TOTAL_MCQ_SETS,
} from '../data/mcqBank5000';
import { useAuth } from '../context/AuthContext';
import { MCQ, PageView } from '../types/exam';
import { CertificateModal } from '../components/CertificateModal';

interface McqBank5000PageProps {
  onNavigate?: (page: PageView) => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface PersistedMcqSetSession {
  setNumber: number;
  answers: Record<string, number>;
  currentIdx: number;
  secondsLeft: number;
  savedAtMs: number;
}

function getMcqSetStorageKey(uid: string): string {
  return `meritpath_active_mcqset_v1_${uid}`;
}

export const McqBank5000Page: React.FC<McqBank5000PageProps> = ({ onNavigate }) => {
  const {
    profile,
    setProgress,
    recordMcqSetAttempt,
    toggleBookmark,
    isBookmarked,
    firebaseUser,
    setAuthModalOpen,
  } = useAuth();

  const [activeSetNum, setActiveSetNum] = useState<number | null>(null);
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(90 * 60);
  const [submitting, setSubmitting] = useState(false);
  const [lockedNoticePack, setLockedNoticePack] = useState<number | null>(null);
  const [result, setResult] = useState<{
    setNumber: number;
    attemptedCount: number;
    correctCount: number;
    wrongCount: number;
    passed: boolean;
    newlyUnlockedSet: number | null;
    durationUsed: number;
  } | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);

  const highestUnlocked = profile.highestUnlockedSet || 1;
  const storageKey = getMcqSetStorageKey(profile.uid);

  const clearSavedSetSession = () => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore storage failure
    }
  };

  // Restore any in-progress pack after browser refresh so locked answers stay locked
  useEffect(() => {
    if (activeSetNum !== null || result) return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as PersistedMcqSetSession;
      if (
        typeof saved.setNumber === 'number' &&
        saved.setNumber >= 1 &&
        saved.setNumber <= highestUnlocked
      ) {
        const elapsed = Math.max(0, Math.floor((Date.now() - (saved.savedAtMs || Date.now())) / 1000));
        const restoredSeconds = Math.max(0, (saved.secondsLeft ?? 90 * 60) - elapsed);
        setQuestions(getSetQuestions(saved.setNumber));
        setActiveSetNum(saved.setNumber);
        setAnswers(saved.answers && typeof saved.answers === 'object' ? saved.answers : {});
        setCurrentIdx(
          typeof saved.currentIdx === 'number'
            ? Math.max(0, Math.min(QUESTIONS_PER_SET - 1, saved.currentIdx))
            : 0
        );
        setSecondsLeft(restoredSeconds);
      }
    } catch {
      // ignore corrupted storage
    }
  }, [storageKey, highestUnlocked, activeSetNum, result]);

  // Persist active pack state whenever answers or question index change
  useEffect(() => {
    if (activeSetNum === null || result) return;
    const saveSnapshot = () => {
      try {
        const payload: PersistedMcqSetSession = {
          setNumber: activeSetNum,
          answers,
          currentIdx,
          secondsLeft,
          savedAtMs: Date.now(),
        };
        window.localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch {
        // ignore storage quota errors
      }
    };
    saveSnapshot();
    window.addEventListener('beforeunload', saveSnapshot);
    return () => window.removeEventListener('beforeunload', saveSnapshot);
  }, [storageKey, activeSetNum, result, answers, currentIdx, secondsLeft]);

  useEffect(() => {
    if (activeSetNum === null || result) return;
    if (secondsLeft <= 0) {
      handleSubmitSet();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSetNum, result, secondsLeft]);

  const handleStartPack = (packNumber: number) => {
    if (packNumber > highestUnlocked) {
      setLockedNoticePack(packNumber);
      return;
    }
    if (activeSetNum !== null && !result) return;
    setLockedNoticePack(null);
    const qs = getSetQuestions(packNumber);
    setQuestions(qs);
    setActiveSetNum(packNumber);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(90 * 60);
    setResult(null);
    setShowCertificate(false);
  };

  const handleSubmitSet = async () => {
    if (activeSetNum === null || result || submitting) return;
    setSubmitting(true);
    try {
      let correct = 0;
      let attempted = 0;
      questions.forEach((q) => {
        if (answers[q.id] !== undefined) {
          attempted += 1;
          if (answers[q.id] === q.correctIndex) correct += 1;
        }
      });
      const durationUsed = Math.max(1, 90 * 60 - secondsLeft);
      const outcome = await recordMcqSetAttempt(activeSetNum, attempted, correct, durationUsed);
      clearSavedSetSession();
      setResult({
        setNumber: activeSetNum,
        attemptedCount: outcome.attemptedCount,
        correctCount: outcome.correctCount,
        wrongCount: outcome.wrongCount,
        passed: outcome.passed,
        newlyUnlockedSet: outcome.newlyUnlockedSet,
        durationUsed,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  // Active Single-Pack Attempt View
  if (activeSetNum !== null) {
    const currentQ = questions[currentIdx];
    const bookmarked = currentQ ? isBookmarked(currentQ.id) : false;

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-20">
        {/* Top Control Bar */}
        <div className="bg-[#0A192F] text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-emerald-400 font-medium">
              5000 MCQs Bank · Complete 100% ({QUESTIONS_PER_SET}/{QUESTIONS_PER_SET} MCQs) to unlock next pack
            </div>
            <h1 className="font-display text-xl font-bold">
              Pack {activeSetNum} of {TOTAL_MCQ_SETS} — {QUESTIONS_PER_SET} Non-Repeated Questions
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#112645] border border-slate-700 font-mono text-sm font-bold tabular-nums">
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            {!result ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitSet}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Grading...' : 'Submit Pack'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveSetNum(null);
                  setResult(null);
                }}
                className="px-4 py-2 rounded-lg bg-white text-[#0A192F] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Back to All 50 Packs
              </button>
            )}
          </div>
        </div>

        {/* Result Screen — No public points display; links privately to Profile */}
        {result ? (
          <div className="space-y-6">
            <div
              className={`border rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                result.passed
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  {result.passed ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-800">
                      <CheckCircle2 className="w-5 h-5" />
                      100% COMPLETED — Pack {result.setNumber} Finished
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-red-800">
                      <XCircle className="w-5 h-5" />
                      INCOMPLETE ({result.attemptedCount}%) — Pack {result.setNumber + 1} Remains Locked
                    </span>
                  )}
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
                  {result.passed
                    ? `100% Completed · Score: ${result.correctCount} / 100`
                    : `${result.attemptedCount} / 100 MCQs Completed — Complete 100% to Unlock`}
                </h2>

                <p className="text-sm text-slate-700">
                  {result.passed
                    ? result.newlyUnlockedSet
                      ? `Pack ${result.newlyUnlockedSet} is now unlocked for your next attempt! Your MCQ Pack points (${result.correctCount} correct) are saved privately inside your Profile.`
                      : 'Pack completed 100%. Check your private Profile for pack-wise points and accuracy.'
                    : `You attempted ${result.attemptedCount} out of 100 MCQs (${result.correctCount} correct). Complete 100% of Pack ${result.setNumber} (all 100 MCQs) to unlock Pack ${result.setNumber + 1}.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-center">
                  <div className="text-[11px] text-slate-500">Attempted</div>
                  <div className="font-mono text-xl font-bold text-[#0A192F] tabular-nums">
                    {result.attemptedCount}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-center">
                  <div className="text-[11px] text-slate-500">Correct</div>
                  <div className="font-mono text-xl font-bold text-emerald-700 tabular-nums">
                    {result.correctCount}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-center">
                  <div className="text-[11px] text-slate-500">Wrong</div>
                  <div className="font-mono text-xl font-bold text-red-700 tabular-nums">
                    {result.wrongCount}
                  </div>
                </div>

                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-slate-300 bg-white hover:border-emerald-700 text-[#08182e] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    <User className="w-4 h-4 text-emerald-700" />
                    View Private Profile
                  </button>
                )}

                {result.passed && (
                  <button
                    type="button"
                    onClick={() => setShowCertificate(true)}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 text-[#08182e] text-sm font-semibold cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-amber-600" />
                    Certificate
                  </button>
                )}

                {result.passed && result.setNumber < TOTAL_MCQ_SETS ? (
                  <button
                    type="button"
                    onClick={() => {
                      const next = result.setNumber + 1;
                      setShowCertificate(false);
                      setActiveSetNum(null);
                      setResult(null);
                      window.setTimeout(() => handleStartPack(next), 0);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Unlock className="w-4 h-4" />
                    Attempt Pack {result.setNumber + 1}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCertificate(false);
                      setAnswers({});
                      setCurrentIdx(0);
                      setSecondsLeft(90 * 60);
                      setResult(null);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0A192F] hover:bg-[#112645] text-white text-sm font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Retry Pack {result.setNumber}
                  </button>
                )}
              </div>
            </div>

            <CertificateModal
              certificate={
                showCertificate
                  ? {
                      studentName: profile.displayName,
                      testTitle: `5000 MCQs Bank — Pack ${result.setNumber}`,
                      category: '5000 MCQs Mastery Bank',
                      score: result.correctCount,
                      totalMarks: 100,
                      percentage: result.correctCount,
                      dateLabel: new Date().toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      }),
                      certificateId: `MP-PACK${result.setNumber}`,
                    }
                  : null
              }
              onClose={() => setShowCertificate(false)}
            />

            {/* Complete Answer Review */}
            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-[#0A192F]">
                Answer Review & Explanations (Pack {result.setNumber})
              </h3>
              {questions.map((q, idx) => {
                const chosen = answers[q.id];
                const correct = chosen === q.correctIndex;
                const bm = isBookmarked(q.id);
                return (
                  <div
                    key={q.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-semibold text-[#0A192F]">
                        <span className="font-mono text-slate-500 mr-2 tabular-nums">
                          Q{idx + 1}.
                        </span>
                        {q.question}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-xs font-semibold ${
                            correct ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {correct ? 'Correct' : chosen === undefined ? 'Skipped' : 'Incorrect'}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(q, `5000 MCQs Pack ${result.setNumber}`)}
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
                      <strong className="text-emerald-700">
                        Answer: {String.fromCharCode(65 + q.correctIndex)}.{' '}
                        {q.options[q.correctIndex]}
                      </strong>
                      {chosen !== undefined && chosen !== q.correctIndex && (
                        <span className="ml-3 text-red-700">
                          Selected: {String.fromCharCode(65 + chosen)}. {q.options[chosen]}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Active 100-Question Interface */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              {currentQ && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 mb-1">
                        Question <span className="font-mono tabular-nums">{currentIdx + 1}</span> of{' '}
                        <span className="font-mono tabular-nums">{QUESTIONS_PER_SET}</span> ·{' '}
                        {currentQ.subject}
                      </div>
                      <h2 className="text-base sm:text-lg font-semibold text-[#0A192F]">
                        {currentQ.question}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(currentQ, `5000 MCQs Pack ${activeSetNum}`)}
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
                        Answer Locked — 1 selection allowed per question until pack submission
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
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    {currentIdx < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                        }
                        className="px-5 py-2 rounded-lg bg-[#0A192F] text-white text-sm font-semibold cursor-pointer"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleSubmitSet}
                        className="px-5 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
                      >
                        Submit Pack {activeSetNum}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0A192F]">Pack {activeSetNum} Completion</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {answeredCount}/100 ({answeredCount}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all"
                    style={{ width: `${answeredCount}%` }}
                  />
                </div>
                {activeSetNum < TOTAL_MCQ_SETS && answeredCount < QUESTIONS_PER_SET && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
                    Complete all 100 MCQs (100%) before submitting to unlock Pack {activeSetNum + 1}.
                  </p>
                )}
                <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-80 overflow-y-auto pr-1">
                  {questions.map((q, idx) => {
                    const isCurrent = idx === currentIdx;
                    const isAns = answers[q.id] !== undefined;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-8 rounded text-xs font-mono font-semibold tabular-nums cursor-pointer ${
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
      {/* Header Banner */}
      <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-8 space-y-6 border border-slate-700/60">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-emerald-400 mb-2">
              5,000+ Non-Repeated Questions · Pack 1 Free · Complete Each Pack 100% to Unlock Next
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
              5000 MCQs Bank (Packs 1 to 50)
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
              Pack 1 is completely free for everyone. All remaining packs (Pack 2 to Pack 50) are locked by default—complete Pack 1 100% (solve all 100 MCQs) to unlock Pack 2, and keep unlocking sequentially through Pack 50. Points are saved privately inside your Profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!firebaseUser ? (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Sign In to Save Pack Progress
              </button>
            ) : (
              onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-600 hover:border-emerald-400 text-white text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
                >
                  <User className="w-4 h-4 text-emerald-400" />
                  Open Private Profile
                </button>
              )
            )}
          </div>
        </div>

        {/* Clean Pack Rules Metrics (No points shown outside Profile) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5 border-t border-slate-800">
          <div>
            <div className="text-xs text-slate-400">Total Question Bank</div>
            <div className="font-mono text-lg font-bold text-white tabular-nums mt-0.5">
              50 Packs · 5,000 MCQs
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Free Access</div>
            <div className="font-mono text-lg font-bold text-emerald-400 tabular-nums mt-0.5">
              Pack 1 Free
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Unlock Next Pack</div>
            <div className="font-mono text-lg font-bold text-white tabular-nums mt-0.5">
              100% Completed (100/100)
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Packs Completed</div>
            <div className="font-mono text-lg font-bold text-emerald-400 tabular-nums mt-0.5">
              {profile.completedSetsCount} / 50 Completed
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-6">

          {lockedNoticePack !== null && (
            <div
              role="alert"
              className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#08182e]">
                    This pack is locked. Unlock to attempt.
                  </div>
                  <p className="text-xs text-slate-700 mt-0.5">
                    Complete Pack {lockedNoticePack - 1} 100% (all 100 MCQs) first to unlock Pack {lockedNoticePack}. Start with Pack {highestUnlocked} to progress.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleStartPack(highestUnlocked)}
                className="px-4 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Attempt Pack {highestUnlocked}
              </button>
            </div>
          )}

          {/* Packs 1 to 50 Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: TOTAL_MCQ_SETS }, (_, i) => i + 1).map((packNum) => {
              const rec = setProgress[packNum];
              const isCompleted = rec?.status === 'passed';
              const isFailedBefore = rec?.status === 'failed';
              const isUnlocked = packNum <= highestUnlocked;
              const isLocked = !isUnlocked;

              return (
                <div
                  key={packNum}
                  className={`rounded-xl border p-4 flex flex-col justify-between transition-colors ${
                    isCompleted
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : isUnlocked
                      ? 'bg-white border-slate-300'
                      : 'bg-slate-100/90 border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs font-bold text-[#0A192F] tabular-nums">
                        PACK {String(packNum).padStart(2, '0')}
                        {packNum === 1 ? ' · FREE' : ''}
                      </span>
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      ) : isUnlocked ? (
                        <Unlock className="w-4 h-4 text-[#0A192F]" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-500" />
                      )}
                    </div>

                    <div className="text-xs text-slate-600">100 Non-Repeated MCQs</div>

                    {isCompleted && rec && (
                      <div className="mt-2.5 text-xs font-semibold text-emerald-800 font-mono tabular-nums">
                        100% Completed · Best {rec.bestScore}/100
                      </div>
                    )}

                    {!isCompleted && isFailedBefore && rec && (
                      <div className="mt-2.5 text-xs font-semibold text-amber-800 font-mono tabular-nums">
                        {rec.attemptedCount ?? 0}% Done (Complete 100%)
                      </div>
                    )}

                    {!isCompleted && !isFailedBefore && isUnlocked && (
                      <div className="mt-2.5 text-xs font-semibold text-emerald-700">
                        {packNum === 1 ? 'Free · Ready to Attempt' : 'Unlocked & Ready'}
                      </div>
                    )}

                    {isLocked && (
                      <div className="mt-2.5 text-xs text-slate-500">
                        Locked · Complete Pack {packNum - 1} (100%)
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    {isLocked ? (
                      <button
                        type="button"
                        onClick={() => setLockedNoticePack(packNum)}
                        className="w-full py-2 px-3 rounded-lg bg-slate-200 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Locked
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStartPack(packNum)}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          isCompleted
                            ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                            : isFailedBefore
                            ? 'bg-red-700 hover:bg-red-800 text-white'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <Award className="w-3.5 h-3.5" />
                            Practice Again
                          </>
                        ) : isFailedBefore ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            Retry Pack {packNum}
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            Attempt Pack {packNum}
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop Sidebar with Internal Preparation Links */}
        <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-20">
          <div className="merit-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[#08182e]">
              Study Track Navigation
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Follow the structured Pakistan & AJK exam roadmap: check job syllabi, practice mock papers, and review your MCQ Pack stats privately inside your Profile.
            </p>
            <div className="space-y-2 pt-1">
              {onNavigate && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-emerald-700 text-xs font-semibold text-[#08182e] cursor-pointer"
                  >
                    1. Browse Jobs & Departments →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('practice_tests')}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-emerald-700 text-xs font-semibold text-[#08182e] cursor-pointer"
                  >
                    2. Timed Mock & Unit Tests →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="w-full text-left px-3 py-2 rounded-lg border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 cursor-pointer"
                  >
                    3. Private Profile & Pack Stats →
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
