export interface ParsedStudyVideoUrl {
  valid: boolean;
  platform?: 'YouTube' | 'Facebook';
  cleanUrl?: string;
  embedUrl?: string;
  error?: string;
}

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

const FACEBOOK_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'web.facebook.com',
  'fb.watch',
]);

export function extractYouTubeVideoId(urlObj: URL): string | null {
  const host = urlObj.hostname.toLowerCase();
  if (host === 'youtu.be') {
    const id = urlObj.pathname.replace(/^\/+/, '').split('/')[0];
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  }

  const vParam = urlObj.searchParams.get('v');
  if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
    return vParam;
  }

  const parts = urlObj.pathname.split('/').filter(Boolean);
  if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
    const id = parts[1];
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  }

  return null;
}

export function parseStudyVideoUrl(rawUrl: string): ParsedStudyVideoUrl {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please paste a YouTube or Facebook video link.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Invalid URL format. Link must start with https://' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'Only secure https:// links are allowed.' };
  }

  const host = parsed.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const videoId = extractYouTubeVideoId(parsed);
    if (!videoId) {
      return {
        valid: false,
        error: 'Could not detect a valid YouTube video ID. Use a standard watch, shorts, or youtu.be link.',
      };
    }
    return {
      valid: true,
      platform: 'YouTube',
      cleanUrl: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
    };
  }

  if (FACEBOOK_HOSTS.has(host)) {
    const cleanUrl = parsed.toString();
    return {
      valid: true,
      platform: 'Facebook',
      cleanUrl,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(cleanUrl)}&show_text=false&width=560`,
    };
  }

  return {
    valid: false,
    error: 'Only YouTube (youtube.com, youtu.be) and Facebook (facebook.com, fb.watch) links are supported.',
  };
}
