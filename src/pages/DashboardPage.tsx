import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  CheckCircle2,
  Lock,
  LogOut,
  Save,
  Settings,
  ShieldCheck,
  Target,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  POINTS_PER_CORRECT_MCQ,
  QUESTIONS_PER_SET,
  TOTAL_MCQ_SETS,
} from '../data/mcqBank5000';
import {
  EXAM_GOAL_OPTIONS,
  PageView,
  STUDENT_CLASS_OPTIONS,
  StudentClassOption,
} from '../types/exam';
import { CertificateData, CertificateModal } from '../components/CertificateModal';
import { StudyNotificationCenter } from '../components/StudyNotificationCenter';
import { getSavedStudentClass } from '../utils/studyNotifications';

interface DashboardPageProps {
  onNavigate: (page: PageView) => void;
}

const GOAL_OPTIONS = [...EXAM_GOAL_OPTIONS];

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const {
    firebaseUser,
    isCloudSynced,
    isAdmin,
    needsEmailVerification,
    profile,
    setProgress,
    testHistory,
    bookmarks,
    setAuthModalOpen,
    logout,
    updateStudentGoal,
    toggleBookmark,
  } = useAuth();

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalName, setGoalName] = useState(profile.displayName);
  const [goalExam, setGoalExam] = useState(profile.goalExam);
  const [goalClass, setGoalClass] = useState<StudentClassOption>(
    profile.studentClass || getSavedStudentClass()
  );
  const [goalDate, setGoalDate] = useState(profile.goalTargetDate);
  const [dailyTarget, setDailyTarget] = useState(profile.dailyTargetMcqs);
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalSavedMsg, setGoalSavedMsg] = useState(false);
  const [bookmarkFilter, setBookmarkFilter] = useState('All');
  const [activeCertificate, setActiveCertificate] = useState<CertificateData | null>(null);

  useEffect(() => {
    setGoalName(profile.displayName);
    setGoalExam(profile.goalExam);
    setGoalClass(profile.studentClass || getSavedStudentClass());
    setGoalDate(profile.goalTargetDate);
    setDailyTarget(profile.dailyTargetMcqs);
  }, [
    profile.uid,
    profile.displayName,
    profile.goalExam,
    profile.studentClass,
    profile.goalTargetDate,
    profile.dailyTargetMcqs,
  ]);

  // Compute private MCQ Pack stats strictly from 5000 MCQs Pack progress (Sets 1..50)
  const packStats = useMemo(() => {
    const records = Object.values(setProgress).sort((a, b) => a.setNumber - b.setNumber);
    let totalPoints = 0;
    let totalAttempted = 0;
    let totalCorrect = 0;
    let totalWrong = 0;

    const perPack = records.map((rec) => {
      const correct = typeof rec.correctCount === 'number' ? rec.correctCount : rec.bestScore || 0;
      const attempted =
        typeof rec.attemptedCount === 'number'
          ? rec.attemptedCount
          : rec.attempts > 0
          ? QUESTIONS_PER_SET
          : 0;
      const wrong =
        typeof rec.wrongCount === 'number'
          ? rec.wrongCount
          : Math.max(0, attempted - correct);
      const pts =
        typeof rec.pointsAwarded === 'number' && rec.pointsAwarded > 0
          ? Math.min(QUESTIONS_PER_SET, rec.pointsAwarded)
          : correct * POINTS_PER_CORRECT_MCQ;

      totalPoints += pts;
      totalAttempted += attempted;
      totalCorrect += correct;
      totalWrong += wrong;

      return {
        setNumber: rec.setNumber,
        attempted,
        correct,
        wrong,
        pointsEarned: pts,
        bestScore: rec.bestScore,
        status: rec.status,
      };
    });

    const correctRatioPct =
      totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
    const wrongRatioPct = totalAttempted > 0 ? 100 - correctRatioPct : 0;
    const bankProgressPct = Math.round((profile.completedSetsCount / TOTAL_MCQ_SETS) * 100);

    return {
      perPack,
      totalPoints,
      totalAttempted,
      totalCorrect,
      totalWrong,
      correctRatioPct,
      wrongRatioPct,
      bankProgressPct,
    };
  }, [setProgress, profile.completedSetsCount]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (packStats.bankProgressPct / 100) * circumference;

  const chartData = useMemo(() => {
    return [...testHistory].slice(0, 8).reverse();
  }, [testHistory]);

  const subjectStats = useMemo(() => {
    const map: Record<string, { sumPct: number; count: number }> = {};
    testHistory.forEach((h) => {
      const cat = h.category || 'General';
      if (!map[cat]) map[cat] = { sumPct: 0, count: 0 };
      map[cat].sumPct += h.percentage;
      map[cat].count += 1;
    });
    return Object.entries(map)
      .map(([name, val]) => ({
        name,
        avg: Math.round(val.sumPct / val.count),
        attempts: val.count,
      }))
      .slice(0, 5);
  }, [testHistory]);

  const achievements = useMemo(
    () => [
      {
        id: 'ach-1',
        title: 'Pack 1 Conqueror',
        desc: 'Complete Pack 1 100% (all 100 MCQs)',
        unlocked: profile.completedSetsCount >= 1,
      },
      {
        id: 'ach-2',
        title: '500 MCQs Milestone',
        desc: 'Pass 5 packs in the 5000 MCQs Bank',
        unlocked: profile.completedSetsCount >= 5,
      },
      {
        id: 'ach-3',
        title: 'Practice Scholar',
        desc: 'Complete 3 or more timed practice tests',
        unlocked: testHistory.length >= 3,
      },
      {
        id: 'ach-4',
        title: 'Revision Curator',
        desc: 'Bookmark 3+ questions for revision',
        unlocked: bookmarks.length >= 3,
      },
      {
        id: 'ach-5',
        title: 'Halfway Mastery',
        desc: 'Pass 25 packs (2,500+ MCQs)',
        unlocked: profile.completedSetsCount >= 25,
      },
      {
        id: 'ach-6',
        title: 'Full 5,000 MCQs Master',
        desc: 'Complete all 50 packs in the bank',
        unlocked: profile.completedSetsCount >= 50,
      },
    ],
    [profile.completedSetsCount, testHistory.length, bookmarks.length]
  );

  const bookmarkSubjects = useMemo(() => {
    const set = new Set(bookmarks.map((b) => b.subject));
    return ['All', ...Array.from(set)];
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    if (bookmarkFilter === 'All') return bookmarks;
    return bookmarks.filter((b) => b.subject === bookmarkFilter);
  }, [bookmarks, bookmarkFilter]);

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGoal(true);
    try {
      await updateStudentGoal({
        displayName: goalName,
        goalExam,
        studentClass: goalClass,
        goalTargetDate: goalDate,
        dailyTargetMcqs: dailyTarget,
      });
      setEditingGoal(false);
      setGoalSavedMsg(true);
      window.setTimeout(() => setGoalSavedMsg(false), 3000);
    } finally {
      setSavingGoal(false);
    }
  };

  // STRICT PRIVACY GATE: Points & Pack Stats are private to the signed-in verified owner only
  if (!firebaseUser || !isCloudSynced) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 pb-24">
        <div className="merit-card rounded-2xl p-8 sm:p-10 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#08182e] text-emerald-400 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
              Private Student Profile
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#08182e]">
              {needsEmailVerification ? 'Verify Your Email to Unlock Profile' : 'Sign In to View Your Private Profile'}
            </h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              Your MCQ Pack points, attempted MCQs, correct/wrong accuracy ratio, and progress bar are strictly private to your own account. Sign in to view and sync your personal preparation stats.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              {needsEmailVerification ? 'Verify Email Now' : 'Sign In / Create Private Account'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mcq_bank')}
              className="px-5 py-3 rounded-lg border border-slate-300 hover:border-emerald-700 text-[#08182e] text-sm font-semibold cursor-pointer"
            >
              Try Pack 1 (Free)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 pb-20">
      {/* Top Private Profile Banner */}
      <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-slate-700/60">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            Private Profile · Visible Only to You
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            {profile.displayName} — Student Profile
          </h1>
          <p className="text-sm text-slate-300">
            Active Goal: <span className="text-white font-medium">{profile.goalExam}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              Open Admin Panel
            </button>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-600 hover:border-slate-400 text-slate-200 text-sm font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Study Notifications & Class Alerts */}
      <StudyNotificationCenter onNavigate={onNavigate} />

      {/* Row 1: Overall Progress Bar + MCQ Pack Points, Attempted MCQs & Correct/Wrong Ratio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-6">
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128" aria-label="Course completion progress">
              <circle cx="64" cy="64" r={radius} stroke="#e2e8f0" strokeWidth="10" fill="none" />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="#047857"
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-2xl font-bold text-[#0A192F] tabular-nums">
                {packStats.bankProgressPct}%
              </span>
              <span className="text-[11px] text-slate-500">5000 MCQs</span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">Mastery Progress</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 tabular-nums">
              {profile.completedSetsCount} of {TOTAL_MCQ_SETS} Packs Completed (100%)
            </p>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div
                className="h-full bg-emerald-700 transition-all"
                style={{ width: `${packStats.bankProgressPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mcq_bank')}
              className="mt-3 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              Continue Pack {profile.highestUnlockedSet} →
            </button>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0A192F]">
                MCQ Packs Points & Accuracy Summary
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Points are earned strictly from solving MCQs inside the 5,000 MCQs Packs (1 point per correct MCQ; 0 for wrong) to track mastery & pack unlocks—no cash value or withdrawal.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-700 shrink-0">
              Private View Only
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4">
              <div className="text-xs text-slate-600">Total Points</div>
              <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                {packStats.totalPoints}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">From MCQ Packs only</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-600">Attempted MCQs</div>
              <div className="font-mono text-2xl font-bold text-[#0A192F] tabular-nums mt-1">
                {packStats.totalAttempted}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Out of 5,000 bank MCQs</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-600">Correct / Wrong</div>
              <div className="font-mono text-xl font-bold text-[#0A192F] tabular-nums mt-1">
                <span className="text-emerald-700">{packStats.totalCorrect}</span>
                {' / '}
                <span className="text-red-700">{packStats.totalWrong}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Correct vs Wrong MCQs</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-600">Correct Ratio</div>
              <div className="font-mono text-2xl font-bold text-[#0A192F] tabular-nums mt-1">
                {packStats.correctRatioPct}%
              </div>
              <div className="w-full h-1.5 bg-red-200 rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full bg-emerald-600"
                  style={{ width: `${packStats.correctRatioPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Points per MCQ Pack Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0A192F]">
              Points per MCQ Pack Breakdown
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Detailed record of Attempted, Correct, Wrong, and Points Earned for each attempted MCQ Pack.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('mcq_bank')}
            className="px-4 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open 5000 MCQs Packs
          </button>
        </div>

        {packStats.perPack.length === 0 ? (
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-2">
            <p className="text-sm font-semibold text-[#08182e]">No MCQ Packs attempted yet</p>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Start with Pack 1 (free) in the 5000 MCQs Bank. Your Attempted, Correct, Wrong, and Points Earned per pack will appear here privately.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">MCQ Pack</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Attempted</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Correct</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Wrong</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Points Earned</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Best Score</th>
                  <th className="py-2.5 pl-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {packStats.perPack.map((pack) => (
                  <tr key={pack.setNumber} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-mono font-bold text-[#0A192F]">
                      Pack {String(pack.setNumber).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {pack.attempted}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      {pack.correct}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700">
                      {pack.wrong}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#0A192F]">
                      {pack.pointsEarned}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      {pack.bestScore}/100
                    </td>
                    <td className="py-3 pl-4 text-right text-xs font-semibold">
                      <span
                        className={
                          pack.status === 'passed' ? 'text-emerald-700' : 'text-amber-700'
                        }
                      >
                        {pack.status === 'passed' ? '100% Completed' : 'Incomplete'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Row 3: My Goal + Progress Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-700" />
              <h2 className="font-display text-lg font-bold text-[#0A192F]">My Study Goal</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setGoalName(profile.displayName);
                setGoalExam(profile.goalExam);
                setGoalDate(profile.goalTargetDate);
                setDailyTarget(profile.dailyTargetMcqs);
                setEditingGoal((prev) => !prev);
              }}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              {editingGoal ? 'Cancel' : 'Edit Goal'}
            </button>
          </div>

          {goalSavedMsg && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
              Goal preferences updated.
            </div>
          )}

          {editingGoal ? (
            <form onSubmit={handleSaveGoal} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Student Name
                </label>
                <input
                  type="text"
                  required
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Competitive Exam
                </label>
                <select
                  value={goalExam}
                  onChange={(e) => setGoalExam(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {GOAL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Student Class (For Study Notifications)
                </label>
                <select
                  value={goalClass}
                  onChange={(e) => setGoalClass(e.target.value as StudentClassOption)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {STUDENT_CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Exam Date
                  </label>
                  <input
                    type="date"
                    required
                    value={goalDate}
                    onChange={(e) => setGoalDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Daily MCQs Goal
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    required
                    value={dailyTarget}
                    onChange={(e) => setDailyTarget(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={savingGoal}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0A192F] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {savingGoal ? 'Saving...' : 'Save Goal'}
              </button>
            </form>
          ) : (
            <div className="space-y-3 pt-1">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">Target Examination</div>
                <div className="text-sm font-bold text-[#0A192F] mt-0.5">{profile.goalExam}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                  <div className="text-xs text-slate-500">Target Date</div>
                  <div className="font-mono text-sm font-bold text-[#0A192F] tabular-nums mt-0.5">
                    {profile.goalTargetDate}
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                  <div className="text-xs text-slate-500">Daily Pace</div>
                  <div className="font-mono text-sm font-bold text-emerald-700 tabular-nums mt-0.5">
                    {profile.dailyTargetMcqs} MCQs/day
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Progress Charts */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">
              Progress Charts & Score Trend
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {testHistory.length} Recorded Attempts
            </span>
          </div>

          {chartData.length === 0 ? (
            <div className="py-10 text-center bg-slate-50 border border-slate-200 rounded-lg">
              <p className="text-sm font-semibold text-slate-800">No test attempts recorded yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Complete any Practice Test or 5000 MCQs Pack to visualize your score progression.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('mcq_bank')}
                className="mt-3 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Attempt Pack 1
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-xs font-semibold text-slate-700 mb-3">
                  Recent Test Scores (%)
                </div>
                <div className="h-40 flex items-end gap-2 pt-4 border-b border-slate-200 px-1">
                  {chartData.map((item) => (
                    <div
                      key={item.id}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <span className="font-mono text-[10px] font-bold text-slate-700 tabular-nums">
                        {item.percentage}%
                      </span>
                      <div
                        className={`w-full max-w-[32px] rounded-t transition-all ${
                          item.percentage >= 80
                            ? 'bg-emerald-600'
                            : item.percentage >= 50
                            ? 'bg-[#0A192F]'
                            : 'bg-red-500'
                        }`}
                        style={{ height: `${Math.max(8, item.percentage)}%` }}
                        title={`${item.title}: ${item.percentage}%`}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1.5">
                  <span>Older</span>
                  <span>80% Mastery Target</span>
                  <span>Latest</span>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 mb-3">
                  Category Accuracy Average
                </div>
                <div className="space-y-3">
                  {subjectStats.map((st) => (
                    <div key={st.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-medium truncate pr-2">{st.name}</span>
                        <span className="font-mono font-bold text-[#0A192F] tabular-nums shrink-0">
                          {st.avg}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-700" style={{ width: `${st.avg}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Achievements */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display text-lg font-bold text-[#0A192F]">Study Milestones</h2>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {achievements.filter((a) => a.unlocked).length} / {achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`rounded-lg border p-4 flex items-start gap-3 ${
                ach.unlocked
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              {ach.unlocked ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-sm font-bold text-[#0A192F]">{ach.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{ach.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 5: Test History */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#0A192F]">Test History</h2>
        {testHistory.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Your completed Practice Tests, Mock Tests, and 5000 MCQs Pack scores will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Assessment Title</th>
                  <th className="py-2.5 px-4 font-semibold">Category</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Marks</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Percentage</th>
                  <th className="py-2.5 px-4 font-semibold">Outcome</th>
                  <th className="py-2.5 pl-4 font-semibold text-right">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {testHistory.slice(0, 20).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-medium text-[#0A192F]">{item.title}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">{item.category}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {item.score}/{item.totalMarks}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {item.percentage}%
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      <span className={item.passed ? 'text-emerald-700' : 'text-red-700'}>
                        {item.passed ? 'Passed' : 'Retry'}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right">
                      {item.passed ? (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveCertificate({
                              studentName: profile.displayName,
                              testTitle: item.title,
                              category: item.category,
                              score: item.score,
                              totalMarks: item.totalMarks,
                              percentage: item.percentage,
                              dateLabel: new Date(item.createdAtMs).toLocaleDateString('en-PK', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              }),
                              certificateId: item.id.slice(-8).toUpperCase(),
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#08182e] hover:text-emerald-700 cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          Certificate
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Row 6: Bookmarked Questions */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display text-lg font-bold text-[#0A192F]">
              Bookmarked Questions ({bookmarks.length})
            </h2>
          </div>

          {bookmarks.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {bookmarkSubjects.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setBookmarkFilter(subj)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    bookmarkFilter === subj
                      ? 'bg-[#0A192F] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          )}
        </div>

        {filteredBookmarks.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Tap the bookmark icon on any question inside Unit MCQs, Practice Tests, or the 5000 MCQs Bank to save it for quick revision.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredBookmarks.map((bm) => (
              <div
                key={bm.questionId}
                className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">
                      {bm.subject} · {bm.sourceLabel}
                    </div>
                    <div className="text-sm font-semibold text-[#0A192F]">{bm.questionText}</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove bookmark"
                    onClick={() =>
                      toggleBookmark(
                        {
                          id: bm.questionId,
                          question: bm.questionText,
                          options: bm.options,
                          correctIndex: bm.correctIndex,
                          explanation: bm.explanation,
                          subject: bm.subject,
                        },
                        bm.sourceLabel
                      )
                    }
                    className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-red-700 hover:border-red-200 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-xs font-semibold text-emerald-700">
                  Correct Answer: {String.fromCharCode(65 + bm.correctIndex)}.{' '}
                  {bm.options[bm.correctIndex]}
                </div>
                <div className="text-xs text-slate-600">{bm.explanation}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CertificateModal
        certificate={activeCertificate}
        onClose={() => setActiveCertificate(null)}
      />
    </div>
  );
};
