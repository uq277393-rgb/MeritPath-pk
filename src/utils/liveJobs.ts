import { LiveJobsFeedResponse } from '../types/exam';

export const OFFICIAL_JOB_PORTALS: {
  name: string;
  region: 'Pakistan' | 'AJK';
  domain: string;
  url: string;
}[] = [
  { name: 'FPSC Federal', region: 'Pakistan', domain: 'fpsc.gov.pk', url: 'https://www.fpsc.gov.pk/' },
  { name: 'AJKPSC State', region: 'AJK', domain: 'ajkpsc.gov.pk', url: 'https://www.ajkpsc.gov.pk/' },
  { name: 'PPSC Punjab', region: 'Pakistan', domain: 'ppsc.gop.pk', url: 'https://www.ppsc.gop.pk/' },
  { name: 'KPPSC KP', region: 'Pakistan', domain: 'kppsc.gov.pk', url: 'https://www.kppsc.gov.pk/' },
  { name: 'SPSC Sindh', region: 'Pakistan', domain: 'spsc.gos.pk', url: 'https://www.spsc.gos.pk/' },
  { name: 'ETEA Portal', region: 'Pakistan', domain: 'etea.online', url: 'https://etea.online/' },
  { name: 'Pak Army', region: 'Pakistan', domain: 'joinpakarmy.gov.pk', url: 'https://www.joinpakarmy.gov.pk/' },
  { name: 'NTS Portal', region: 'Pakistan', domain: 'nts.org.pk', url: 'https://www.nts.org.pk/' },
  { name: 'AJK Govt Jobs', region: 'AJK', domain: 'ajk.gov.pk', url: 'https://www.ajk.gov.pk/' },
];

export function toSafeExternalUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function fetchLiveOfficialJobs(): Promise<LiveJobsFeedResponse> {
  const res = await fetch('/api/jobs/live');
  const data = (await res.json()) as LiveJobsFeedResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not load live official job announcements.');
  }
  return data;
}

export async function refreshLiveOfficialJobs(): Promise<LiveJobsFeedResponse> {
  const res = await fetch('/api/jobs/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = (await res.json()) as LiveJobsFeedResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not refresh official job portals right now.');
  }
  return data;
}
