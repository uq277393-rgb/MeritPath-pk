import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, Clock, Send, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EXAM_GOAL_OPTIONS, PageView } from '../types/exam';
import {
  enableStudyNotifications,
  getNotificationPermissionState,
  getSavedGoalExam,
  getSavedReminderTime,
  sendGoalTestReminder,
  updateGoalReminderOnServer,
} from '../utils/studyNotifications';

interface StudyNotificationCenterProps {
  onNavigate: (page: PageView) => void;
  compact?: boolean;
}

export const StudyNotificationCenter: React.FC<StudyNotificationCenterProps> = ({
  onNavigate,
  compact = false,
}) => {
  const { firebaseUser, isCloudSynced, profile, updateStudentGoal } = useAuth();
  const [selectedGoal, setSelectedGoal] = useState<string>(
    profile.goalExam || getSavedGoalExam()
  );
  const [reminderTime, setReminderTime] = useState<string>(() => getSavedReminderTime());
  const [permState, setPermState] = useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermissionState()
  );
  const [busy, setBusy] = useState(false);
  const [testingReminder, setTestingReminder] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile.goalExam) {
      setSelectedGoal(profile.goalExam);
    }
  }, [profile.goalExam]);

  const handleGoalChange = async (newGoal: string) => {
    setSelectedGoal(newGoal);
    setStatusMsg(null);
    const idToken = firebaseUser ? await firebaseUser.getIdToken().catch(() => null) : null;
    if (isCloudSynced && firebaseUser) {
      await updateStudentGoal({
        displayName: profile.displayName,
        goalExam: newGoal,
        studentClass: profile.studentClass,
        goalTargetDate: profile.goalTargetDate,
        dailyTargetMcqs: profile.dailyTargetMcqs,
      });
    } else {
      await updateGoalReminderOnServer({
        goalExam: newGoal,
        reminderTime,
        dailyTargetMcqs: profile.dailyTargetMcqs,
        studentClass: profile.studentClass,
        idToken,
        notifyIfGranted: true,
      });
    }
    setStatusMsg(
      permState === 'granted'
        ? `Goal updated to "${newGoal}". Test preparation reminder active for ${reminderTime} daily.`
        : `Goal saved: "${newGoal}". Click "Allow Study Notifications" to get prep reminders.`
    );
  };

  const handleTimeChange = async (newTime: string) => {
    setReminderTime(newTime);
    const idToken = firebaseUser ? await firebaseUser.getIdToken().catch(() => null) : null;
    await updateGoalReminderOnServer({
      goalExam: selectedGoal,
      reminderTime: newTime,
      dailyTargetMcqs: profile.dailyTargetMcqs,
      studentClass: profile.studentClass,
      idToken,
      notifyIfGranted: false,
    });
    if (permState === 'granted') {
      setStatusMsg(`Daily preparation reminder time updated to ${newTime}.`);
    }
  };

  const handleAllowClick = async () => {
    if (busy) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const idToken = firebaseUser ? await firebaseUser.getIdToken().catch(() => null) : null;
      const result = await enableStudyNotifications({
        goalExam: selectedGoal,
        reminderTime,
        dailyTargetMcqs: profile.dailyTargetMcqs,
        studentClass: profile.studentClass,
        idToken,
      });
      setPermState(result.permission);
      setStatusMsg(result.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSendTestReminder = async () => {
    if (testingReminder) return;
    setTestingReminder(true);
    try {
      await sendGoalTestReminder(selectedGoal);
      setStatusMsg(`Study preparation reminder sent for ${selectedGoal}!`);
    } finally {
      setTestingReminder(false);
    }
  };

  const goalChoices = EXAM_GOAL_OPTIONS.includes(selectedGoal as (typeof EXAM_GOAL_OPTIONS)[number])
    ? [...EXAM_GOAL_OPTIONS]
    : [selectedGoal, ...EXAM_GOAL_OPTIONS];

  return (
    <div className="merit-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <BellRing className="w-4 h-4" />
            Goal Preparation Alerts · Zero Ad Notifications
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#08182e]">
            Set Your Exam Goal &amp; Get Test Preparation Reminders
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Select your exam or board goal and daily study time. When your preparation time arrives, MeritPath PK notifies you to practice your test — plus alerts you when generated PDF notes are ready.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 max-w-[270px]">
            <Target className="w-4 h-4 text-emerald-700 shrink-0" />
            <label htmlFor="goal-reminder-select" className="sr-only">
              Select Exam Goal
            </label>
            <select
              id="goal-reminder-select"
              value={selectedGoal}
              onChange={(e) => handleGoalChange(e.target.value)}
              className="text-xs sm:text-sm font-semibold text-[#08182e] bg-transparent focus:outline-none cursor-pointer truncate w-full"
            >
              {goalChoices.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2">
            <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
            <label htmlFor="goal-reminder-time" className="sr-only">
              Daily Reminder Time
            </label>
            <input
              id="goal-reminder-time"
              type="time"
              value={reminderTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="text-xs sm:text-sm font-mono font-semibold text-[#08182e] bg-transparent focus:outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleAllowClick}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer min-h-[42px] ${
              permState === 'granted'
                ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                : 'bg-[#08182e] hover:bg-[#0f2747] text-white'
            }`}
          >
            {permState === 'granted' ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                {busy ? 'Syncing...' : 'Prep Reminders Active'}
              </>
            ) : (
              <>
                <Bell className="w-4 h-4 text-emerald-400" />
                {busy ? 'Enabling...' : 'Allow Study Notifications'}
              </>
            )}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm text-emerald-900 font-medium">
          {statusMsg}
        </div>
      )}

      {!compact || permState === 'granted' ? (
        <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            Active Preparation Target:{' '}
            <span className="font-semibold text-[#08182e]">{selectedGoal}</span>
            <span aria-hidden="true"> · </span>
            <span>Daily Reminder: {reminderTime}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {permState === 'granted' && (
              <button
                type="button"
                disabled={testingReminder}
                onClick={handleSendTestReminder}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:border-emerald-700 text-xs font-semibold text-[#08182e] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-emerald-700" />
                {testingReminder ? 'Sending...' : 'Send Prep Reminder Now'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('practice_tests')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white cursor-pointer"
            >
              Start Test Preparation
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
