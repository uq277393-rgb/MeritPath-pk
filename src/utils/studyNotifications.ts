import { requestFcmToken } from '../firebase';
import {
  STUDENT_CLASS_OPTIONS,
  StudentClassOption,
} from '../types/exam';

const CLASS_STORAGE_KEY = 'meritpath_student_class_v1';
const GOAL_STORAGE_KEY = 'meritpath_goal_exam_v1';
const REMINDER_TIME_STORAGE_KEY = 'meritpath_reminder_time_v1';
const SUB_ID_STORAGE_KEY = 'meritpath_push_sub_id_v1';

export type AllowedStudyNoticeType = 'goal_reminder' | 'new_test' | 'notes_ready';

declare global {
  interface Window {
    __meritpathAllowStudyPrompt?: boolean;
    __meritpathAllowStudyNotification?: boolean;
    __meritpathNativeRequestPermission?: typeof Notification.requestPermission;
    __meritpathNativeNotification?: typeof Notification;
  }
}

export function installAdNotificationGuard(): void {
  if (typeof window === 'undefined') return;

  // 1. Block third-party ad scripts from requesting browser notification permission or spawning OS Notification() popups
  if ('Notification' in window && !window.__meritpathNativeRequestPermission) {
    const NativeNotification = window.Notification;
    const nativeReq = NativeNotification.requestPermission.bind(NativeNotification);
    window.__meritpathNativeRequestPermission = nativeReq;
    window.__meritpathNativeNotification = NativeNotification;

    try {
      const GuardedNotification = function (
        this: unknown,
        title: string,
        options?: NotificationOptions
      ) {
        if (!window.__meritpathAllowStudyNotification) {
          return {} as Notification;
        }
        return new NativeNotification(title, options);
      } as unknown as typeof Notification;

      Object.setPrototypeOf(GuardedNotification, NativeNotification);
      Object.defineProperty(GuardedNotification, 'permission', {
        get: () => NativeNotification.permission,
      });
      GuardedNotification.requestPermission = ((callback?: NotificationPermissionCallback) => {
        if (!window.__meritpathAllowStudyPrompt) {
          if (typeof callback === 'function') callback('denied');
          return Promise.resolve('denied' as NotificationPermission);
        }
        return nativeReq(callback);
      }) as typeof Notification.requestPermission;
      if ('maxActions' in NativeNotification) {
        Object.defineProperty(GuardedNotification, 'maxActions', {
          get: () => NativeNotification.maxActions,
        });
      }
      window.Notification = GuardedNotification;
    } catch {
      try {
        NativeNotification.requestPermission = ((callback?: NotificationPermissionCallback) => {
          if (!window.__meritpathAllowStudyPrompt) {
            if (typeof callback === 'function') callback('denied');
            return Promise.resolve('denied' as NotificationPermission);
          }
          return nativeReq(callback);
        }) as typeof Notification.requestPermission;
      } catch {
        // ignore read-only Notification in strict environments
      }
    }
  }

  // 2. Block third-party ad push service workers (allow only MeritPath study SWs)
  if ('serviceWorker' in navigator && navigator.serviceWorker) {
    const swContainer = navigator.serviceWorker as ServiceWorkerContainer & {
      __meritpathGuarded?: boolean;
    };
    if (!swContainer.__meritpathGuarded) {
      const nativeRegister = swContainer.register.bind(swContainer);
      swContainer.__meritpathGuarded = true;
      try {
        swContainer.register = (scriptURL: string | URL, options?: RegistrationOptions) => {
          try {
            const parsed = new URL(String(scriptURL), window.location.origin);
            const isStudySw =
              parsed.origin === window.location.origin &&
              parsed.search === '' &&
              (parsed.pathname === '/sw.js' || parsed.pathname === '/firebase-messaging-sw.js');
            if (!isStudySw) {
              return Promise.reject(new Error('Blocked non-study push service worker registration.'));
            }
          } catch {
            return Promise.reject(new Error('Blocked invalid service worker registration.'));
          }
          return nativeRegister(scriptURL, options);
        };
      } catch {
        // ignore read-only register
      }
    }
  }

  // 3. Block third-party PushManager.subscribe calls outside explicit student click
  if (typeof window.PushManager !== 'undefined' && window.PushManager.prototype) {
    const proto = window.PushManager.prototype as PushManager & {
      __meritpathGuarded?: boolean;
    };
    if (!proto.__meritpathGuarded) {
      const nativeSubscribe = proto.subscribe;
      proto.__meritpathGuarded = true;
      try {
        proto.subscribe = function (options?: PushSubscriptionOptionsInit) {
          if (!window.__meritpathAllowStudyPrompt) {
            return Promise.reject(new Error('Push notifications are restricted to MeritPath study reminders.'));
          }
          return nativeSubscribe.call(this, options);
        };
      } catch {
        // ignore read-only PushManager
      }
    }
  }
}

export function getSavedStudentClass(): StudentClassOption {
  try {
    const val = window.localStorage.getItem(CLASS_STORAGE_KEY);
    if (val && (STUDENT_CLASS_OPTIONS as readonly string[]).includes(val)) {
      return val as StudentClassOption;
    }
  } catch {
    // ignore storage failures
  }
  return 'Class 9';
}

export function setSavedStudentClass(studentClass: StudentClassOption): void {
  try {
    window.localStorage.setItem(CLASS_STORAGE_KEY, studentClass);
  } catch {
    // ignore storage failures
  }
}

export function getSavedGoalExam(): string {
  try {
    const val = window.localStorage.getItem(GOAL_STORAGE_KEY);
    if (val && val.trim().length >= 3) return val.trim();
  } catch {
    // ignore
  }
  return 'Pakistan Army — Captain Entry (PMA Long Course)';
}

export function setSavedGoalExam(goalExam: string): void {
  try {
    if (goalExam.trim()) {
      window.localStorage.setItem(GOAL_STORAGE_KEY, goalExam.trim());
    }
  } catch {
    // ignore
  }
}

export function getSavedReminderTime(): string {
  try {
    const val = window.localStorage.getItem(REMINDER_TIME_STORAGE_KEY);
    if (val && /^\d{2}:\d{2}$/.test(val)) return val;
  } catch {
    // ignore
  }
  return '19:00';
}

export function setSavedReminderTime(time: string): void {
  try {
    if (/^\d{2}:\d{2}$/.test(time)) {
      window.localStorage.setItem(REMINDER_TIME_STORAGE_KEY, time);
    }
  } catch {
    // ignore
  }
}

export function getSavedSubscriptionId(): string | null {
  try {
    return window.localStorage.getItem(SUB_ID_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getNotificationPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Safely cleans up any legacy Monetag / 5gvci.com push worker cached in returning browsers
 * and refreshes our study-only /sw.js WITHOUT ever prompting for notification permission.
 */
export async function syncExistingStudyServiceWorkerSilently(): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    for (const reg of regs) {
      const scriptUrl = reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
      if (scriptUrl.includes('5gvci') || scriptUrl.includes('monetag')) {
        await reg.unregister();
      } else {
        await reg.update().catch(() => undefined);
      }
    }
  } catch {
    // ignore SW errors in unsupported browsers/iframes
  }
}

/**
 * Invoked ONLY when the user explicitly clicks "Allow Study Notifications".
 */
export async function enableStudyNotifications(params: {
  goalExam: string;
  reminderTime: string;
  dailyTargetMcqs?: number;
  studentClass?: StudentClassOption;
  idToken?: string | null;
}): Promise<{
  ok: boolean;
  permission: NotificationPermission | 'unsupported';
  message: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      permission: 'unsupported',
      message: 'This browser does not support push notifications.',
    };
  }

  const studentClass = params.studentClass || getSavedStudentClass();
  setSavedGoalExam(params.goalExam);
  setSavedReminderTime(params.reminderTime);
  setSavedStudentClass(studentClass);

  // Ask permission & subscribe ONLY on explicit user button click
  let permission: NotificationPermission = 'default';
  window.__meritpathAllowStudyPrompt = true;
  try {
    const req =
      window.__meritpathNativeRequestPermission ||
      Notification.requestPermission.bind(Notification);
    permission = await req();
    if (permission !== 'granted') {
      return {
        ok: false,
        permission,
        message:
          permission === 'denied'
            ? 'Notifications are blocked in your browser site settings. Allow notifications there to get test preparation reminders.'
            : 'Permission was dismissed. Click "Allow Study Notifications" anytime to enable goal reminders.',
      };
    }

    if (!('serviceWorker' in navigator)) {
      await triggerSystemStudyNotification({
        title: `Goal Active: ${params.goalExam}`,
        message: 'Apne test ki tayari shuru karein! Daily practice reminders enabled.',
        noticeType: 'goal_reminder',
        targetUrl: '/practice-tests',
        goalExam: params.goalExam,
      });
      return {
        ok: true,
        permission,
        message: `Study reminders enabled for ${params.goalExam}!`,
      };
    }

    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;

    const keyRes = await fetch('/api/notifications/vapid-key');
    const keyData = (await keyRes.json()) as { publicKey?: string };
    let subscriptionJson: PushSubscriptionJSON | null = null;

    if (keyData.publicKey && 'pushManager' in registration) {
      let existingSub = await registration.pushManager.getSubscription();
      if (!existingSub) {
        existingSub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
        });
      }
      subscriptionJson = existingSub.toJSON();
    }

    const fcmToken = await requestFcmToken(registration);

    const subRes = await fetch('/api/notifications/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(params.idToken ? { Authorization: `Bearer ${params.idToken}` } : {}),
      },
      body: JSON.stringify({
        goalExam: params.goalExam,
        reminderTime: params.reminderTime,
        dailyTargetMcqs: params.dailyTargetMcqs || 100,
        timezoneOffsetMinutes: -new Date().getTimezoneOffset(),
        studentClass,
        subscription: subscriptionJson,
        fcmToken,
        existingSubscriptionId: getSavedSubscriptionId(),
      }),
    });
    const subData = (await subRes.json()) as { subscriptionId?: string };
    if (subRes.ok && subData.subscriptionId) {
      try {
        window.localStorage.setItem(SUB_ID_STORAGE_KEY, subData.subscriptionId);
      } catch {
        // ignore
      }
    }

    await triggerSystemStudyNotification({
      title: `Goal Reminder Set (${params.reminderTime})`,
      message: `Goal: ${params.goalExam} — Apne test ki tayari shuru karein!`,
      noticeType: 'goal_reminder',
      targetUrl: '/practice-tests',
      goalExam: params.goalExam,
    });

    return {
      ok: true,
      permission,
      message: `Prep reminders active for "${params.goalExam}" at ${params.reminderTime} daily (works even when the site is closed).`,
    };
  } catch (err) {
    return {
      ok: true,
      permission,
      message:
        err instanceof Error
          ? `Permission granted for ${params.goalExam}. (${err.message})`
          : `Study reminders enabled for ${params.goalExam}.`,
    };
  } finally {
    window.__meritpathAllowStudyPrompt = false;
  }
}

export async function updateGoalReminderOnServer(params: {
  goalExam: string;
  reminderTime?: string;
  dailyTargetMcqs?: number;
  studentClass?: StudentClassOption;
  idToken?: string | null;
  notifyIfGranted?: boolean;
}): Promise<void> {
  setSavedGoalExam(params.goalExam);
  const reminderTime = params.reminderTime || getSavedReminderTime();
  setSavedReminderTime(reminderTime);
  if (params.studentClass) {
    setSavedStudentClass(params.studentClass);
  }

  const subId = getSavedSubscriptionId();
  if (subId) {
    try {
      await fetch('/api/notifications/update-goal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(params.idToken ? { Authorization: `Bearer ${params.idToken}` } : {}),
        },
        body: JSON.stringify({
          subscriptionId: subId,
          goalExam: params.goalExam,
          reminderTime,
          dailyTargetMcqs: params.dailyTargetMcqs || 100,
          timezoneOffsetMinutes: -new Date().getTimezoneOffset(),
          studentClass: params.studentClass || getSavedStudentClass(),
        }),
      });
    } catch {
      // ignore background sync failures
    }
  }

  if (params.notifyIfGranted && getNotificationPermissionState() === 'granted') {
    await triggerSystemStudyNotification({
      title: `Goal Updated: ${params.goalExam}`,
      message: `Apne ${params.goalExam} test ki tayari shuru karein! Daily ${params.dailyTargetMcqs || 100} MCQs complete karein.`,
      noticeType: 'goal_reminder',
      targetUrl: '/practice-tests',
      goalExam: params.goalExam,
    });
  }
}

export async function sendGoalTestReminder(goalExam: string): Promise<{ sentPush: boolean }> {
  const subId = getSavedSubscriptionId();
  if (subId) {
    try {
      const res = await fetch('/api/notifications/goal-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId: subId, goalExam }),
      });
      if (res.ok) {
        return { sentPush: true };
      }
    } catch {
      // fall back to local SW notification
    }
  }

  await triggerSystemStudyNotification({
    title: `Test Preparation Reminder`,
    message: `Apne ${goalExam} test ki tayari karein! Practice test ya 5000 MCQs Pack open karein.`,
    noticeType: 'goal_reminder',
    targetUrl: '/practice-tests',
    goalExam,
  });
  return { sentPush: false };
}

export async function triggerSystemStudyNotification(params: {
  title: string;
  message: string;
  noticeType: AllowedStudyNoticeType;
  targetUrl: string;
  goalExam?: string;
}): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const safeUrl = params.targetUrl.startsWith('/') ? params.targetUrl : '/practice-tests';
  const tag = `meritpath-${params.noticeType}-${Date.now()}`;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration('/');
      if (reg) {
        await reg.showNotification(params.title.slice(0, 140), {
          body: params.message.slice(0, 300),
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag,
          data: {
            url: safeUrl,
            noticeType: params.noticeType,
            goalExam: params.goalExam || getSavedGoalExam(),
          },
        });
        return;
      }
    }
    const NotifCtor = window.__meritpathNativeNotification || window.Notification;
    window.__meritpathAllowStudyNotification = true;
    try {
      new NotifCtor(params.title.slice(0, 140), {
        body: params.message.slice(0, 300),
        icon: '/favicon.ico',
        tag,
      });
    } finally {
      window.__meritpathAllowStudyNotification = false;
    }
  } catch {
    // ignore OS notification fallback errors
  }
}
