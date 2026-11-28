// MeritPath PK — Study-Only Push Notification Service Worker
// Strictly allows ONLY Goal Preparation Reminders & Notes Ready System Notifications.
// Zero ad notifications.

const ALLOWED_NOTICE_TYPES = new Set(['goal_reminder', 'notes_ready', 'new_test']);

function sanitizeTargetPath(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return '/practice-tests';
  }
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed, self.location.origin);
    if (parsed.origin === self.location.origin) {
      return parsed.pathname + parsed.search + parsed.hash;
    }
  } catch {
    // fallback to safe in-app study route
  }
  return '/practice-tests';
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    try {
      const text = event.data ? event.data.text() : '';
      payload = text ? { title: 'MeritPath PK Study Reminder', body: text } : {};
    } catch {
      payload = {};
    }
  }

  // Support both direct Web Push payloads and FCM data/notification wrappers
  const data = payload.data && typeof payload.data === 'object' ? payload.data : payload;
  const notif = payload.notification && typeof payload.notification === 'object' ? payload.notification : {};

  const noticeType = String(data.noticeType || payload.noticeType || '').trim();
  if (!ALLOWED_NOTICE_TYPES.has(noticeType)) {
    // Reject any ad push or non-study notification
    return;
  }

  const title = String(notif.title || data.title || payload.title || 'MeritPath PK Study Reminder').slice(0, 140);
  const body = String(
    notif.body || data.message || data.body || payload.body || 'Apne test ki tayari shuru karein!'
  ).slice(0, 400);
  const targetUrl = sanitizeTargetPath(data.targetUrl || data.url || payload.targetUrl || '/practice-tests');
  const tag = String(data.tag || `meritpath-${noticeType}`).slice(0, 80);

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag,
      renotify: true,
      data: {
        url: targetUrl,
        noticeType,
        goalExam: String(data.goalExam || ''),
      },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetPath = sanitizeTargetPath(event.notification?.data?.url || '/practice-tests');
  const absoluteTarget = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client) {
            return client.navigate(absoluteTarget).then(() => client.focus());
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(absoluteTarget);
      }
      return undefined;
    })
  );
});
