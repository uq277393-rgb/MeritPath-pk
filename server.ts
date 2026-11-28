import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import * as webpush from 'web-push';
import { initializeApp as initializeAdminApp, getApps as getAdminApps } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { formatWebsiteContextForPrompt } from './src/utils/websiteSearch.ts';

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';
const AUTO_SYNC_INTERVAL_MS = 1 * 60 * 60 * 1000; // 1 hour automatic sync
const MANUAL_REFRESH_COOLDOWN_MS = 3 * 60 * 1000; // 3 minutes cooldown
const ADMIN_EMAIL = 'qzohaib489@gmail.com';
const VALID_STUDENT_CLASSES = [
  'Class 9',
  'Class 10',
  'FSc Part 1',
  'FSc Part 2',
  'BS / University',
  'Competitive Exams',
] as const;

const DATA_DIR = path.resolve(process.cwd(), '.data');
const VAPID_STORE_PATH = path.resolve(DATA_DIR, 'vapid-keys.json');
const SUBS_STORE_PATH = path.resolve(DATA_DIR, 'push-subscriptions.json');

interface StoredPushSubscription {
  id: string;
  goalExam: string;
  reminderTime: string;
  timezoneOffsetMinutes: number;
  dailyTargetMcqs: number;
  studentClass: string;
  lastReminderDate?: string;
  endpoint: string;
  subscription: webpush.PushSubscription;
  fcmToken?: string | null;
  uid?: string | null;
  updatedAtMs: number;
}

function getFirebaseProjectId(): string {
  try {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8');
    const cfg = JSON.parse(raw) as { projectId?: string };
    if (cfg.projectId) return cfg.projectId;
  } catch {
    // fallback
  }
  return 'meritpath-pk';
}

function ensureAdminApp() {
  if (getAdminApps().length === 0) {
    initializeAdminApp({ projectId: getFirebaseProjectId() });
  }
}

async function getOptionalUid(req: Request): Promise<string | null> {
  const authHeader = String(req.headers.authorization || '');
  const bearer = authHeader.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!bearer) return null;
  try {
    ensureAdminApp();
    const decoded = await getAdminAuth().verifyIdToken(bearer.trim());
    return decoded.uid;
  } catch {
    return null;
  }
}

function initVapidKeys(): { publicKey: string; privateKey: string } {
  const envPub = process.env.VAPID_PUBLIC_KEY?.trim();
  const envPriv = process.env.VAPID_PRIVATE_KEY?.trim();
  if (envPub && envPriv) {
    webpush.setVapidDetails(`mailto:${ADMIN_EMAIL}`, envPub, envPriv);
    return { publicKey: envPub, privateKey: envPriv };
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  try {
    if (fs.existsSync(VAPID_STORE_PATH)) {
      const saved = JSON.parse(fs.readFileSync(VAPID_STORE_PATH, 'utf8')) as {
        publicKey?: string;
        privateKey?: string;
      };
      if (saved.publicKey && saved.privateKey) {
        webpush.setVapidDetails(`mailto:${ADMIN_EMAIL}`, saved.publicKey, saved.privateKey);
        return { publicKey: saved.publicKey, privateKey: saved.privateKey };
      }
    }
  } catch {
    // regenerate if corrupt
  }

  const generated = webpush.generateVAPIDKeys();
  fs.writeFileSync(VAPID_STORE_PATH, JSON.stringify(generated, null, 2), 'utf8');
  webpush.setVapidDetails(`mailto:${ADMIN_EMAIL}`, generated.publicKey, generated.privateKey);
  return generated;
}

const VAPID_KEYS = initVapidKeys();

function readPushSubscriptions(): StoredPushSubscription[] {
  try {
    if (!fs.existsSync(SUBS_STORE_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(SUBS_STORE_PATH, 'utf8'));
    return Array.isArray(parsed) ? (parsed as StoredPushSubscription[]) : [];
  } catch {
    return [];
  }
}

function writePushSubscriptions(items: StoredPushSubscription[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SUBS_STORE_PATH, JSON.stringify(items, null, 2), 'utf8');
}

interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

interface ChatRequestBody {
  message?: string;
  history?: ChatTurnInput[];
  examTrack?: string;
  languageMode?: 'en' | 'ur' | 'bilingual';
  studyMode?: 'qa' | 'explain';
}

interface QuizRequestBody {
  topic?: string;
  examTrack?: string;
  languageMode?: 'en' | 'ur' | 'bilingual';
  count?: number;
}

interface RawQuizMcq {
  question?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
  subject?: string;
}

interface RawQuizResponse {
  intro?: string;
  mcqs?: RawQuizMcq[];
}

interface LiveOfficialJobItem {
  id: string;
  title: string;
  department: string;
  region: 'Pakistan' | 'AJK';
  sector: 'Defence' | 'Police' | 'PSC' | 'Teaching' | 'Testing' | 'Govt Dept';
  announcedDate: string;
  deadlineLabel: string;
  officialSourceName: string;
  officialUrl: string;
  summary: string;
  targetOrgId: string;
  targetPostId: string;
}

interface LiveJobsCacheState {
  jobs: LiveOfficialJobItem[];
  sources: { title: string; url: string }[];
  lastSyncedAtMs: number;
  searchSupplementStatus: 'active' | 'quota_cooldown' | 'unavailable';
}

interface RawLiveJobItem {
  title?: string;
  department?: string;
  region?: string;
  sector?: string;
  announcedDate?: string;
  deadlineLabel?: string;
  officialSourceName?: string;
  officialUrl?: string;
  summary?: string;
}

const OFFICIAL_PORTAL_DIRECTORY: {
  keywords: string[];
  name: string;
  url: string;
  region: 'Pakistan' | 'AJK';
  sector: LiveOfficialJobItem['sector'];
  targetOrgId: string;
  targetPostId: string;
}[] = [
  {
    keywords: ['ajkpsc', 'azad jammu', 'ajk public service'],
    name: 'ajkpsc.gov.pk',
    url: 'https://www.ajkpsc.gov.pk/',
    region: 'AJK',
    sector: 'PSC',
    targetOrgId: 'ajkpsc',
    targetPostId: 'ajkpsc-ac-so',
  },
  {
    keywords: ['ajk police', 'azad kashmir police'],
    name: 'ajk.gov.pk',
    url: 'https://www.ajk.gov.pk/',
    region: 'AJK',
    sector: 'Police',
    targetOrgId: 'ajk-police',
    targetPostId: 'ajk-police-constable',
  },
  {
    keywords: ['ajk education', 'ajk nts', 'ajk elementary', 'ajk teacher'],
    name: 'nts.org.pk / ajk.gov.pk',
    url: 'https://www.nts.org.pk/',
    region: 'AJK',
    sector: 'Teaching',
    targetOrgId: 'ajk-teaching',
    targetPostId: 'ajk-teaching-jt',
  },
  {
    keywords: ['ajk electricity', 'ajk works', 'ajk forest', 'azad kashmir', 'ajk'],
    name: 'ajk.gov.pk',
    url: 'https://www.ajk.gov.pk/',
    region: 'AJK',
    sector: 'Govt Dept',
    targetOrgId: 'ajk-other-govt',
    targetPostId: 'ajk-electricity-ldc',
  },
  {
    keywords: ['fpsc', 'federal public service', 'css'],
    name: 'fpsc.gov.pk',
    url: 'https://www.fpsc.gov.pk/',
    region: 'Pakistan',
    sector: 'PSC',
    targetOrgId: 'fpsc-ppsc',
    targetPostId: 'fpsc-inspector-ad',
  },
  {
    keywords: ['ppsc', 'punjab public service'],
    name: 'ppsc.gop.pk',
    url: 'https://www.ppsc.gop.pk/',
    region: 'Pakistan',
    sector: 'PSC',
    targetOrgId: 'fpsc-ppsc',
    targetPostId: 'ppsc-tehsildar',
  },
  {
    keywords: ['kppsc', 'khyber pakhtunkhwa public service'],
    name: 'kppsc.gov.pk',
    url: 'https://www.kppsc.gov.pk/',
    region: 'Pakistan',
    sector: 'PSC',
    targetOrgId: 'fpsc-ppsc',
    targetPostId: 'fpsc-inspector-ad',
  },
  {
    keywords: ['spsc', 'sindh public service'],
    name: 'spsc.gos.pk',
    url: 'https://www.spsc.gos.pk/',
    region: 'Pakistan',
    sector: 'PSC',
    targetOrgId: 'fpsc-ppsc',
    targetPostId: 'fpsc-inspector-ad',
  },
  {
    keywords: ['bpsc', 'balochistan public service'],
    name: 'bpsc.gob.pk',
    url: 'https://www.bpsc.gob.pk/',
    region: 'Pakistan',
    sector: 'PSC',
    targetOrgId: 'fpsc-ppsc',
    targetPostId: 'fpsc-inspector-ad',
  },
  {
    keywords: ['army', 'pma', 'mujahid', 'ispr', 'joinpakarmy'],
    name: 'joinpakarmy.gov.pk',
    url: 'https://www.joinpakarmy.gov.pk/',
    region: 'Pakistan',
    sector: 'Defence',
    targetOrgId: 'pak-army',
    targetPostId: 'army-soldier',
  },
  {
    keywords: ['navy', 'joinpaknavy'],
    name: 'joinpaknavy.gov.pk',
    url: 'https://www.joinpaknavy.gov.pk/',
    region: 'Pakistan',
    sector: 'Defence',
    targetOrgId: 'pak-navy',
    targetPostId: 'navy-sailor-cadet',
  },
  {
    keywords: ['paf', 'air force', 'joinpaf'],
    name: 'joinpaf.gov.pk',
    url: 'https://www.joinpaf.gov.pk/',
    region: 'Pakistan',
    sector: 'Defence',
    targetOrgId: 'pak-navy',
    targetPostId: 'paf-aero-trade',
  },
  {
    keywords: ['police', 'punjab police', 'sindh police', 'islamabad police', 'kp police'],
    name: 'punjabpolice.gov.pk',
    url: 'https://punjabpolice.gov.pk/',
    region: 'Pakistan',
    sector: 'Police',
    targetOrgId: 'punjab-kp-police',
    targetPostId: 'pak-police-constable',
  },
  {
    keywords: ['etea'],
    name: 'etea.online',
    url: 'https://etea.online/',
    region: 'Pakistan',
    sector: 'Testing',
    targetOrgId: 'pak-testing',
    targetPostId: 'etea-screening',
  },
  {
    keywords: ['nts'],
    name: 'nts.org.pk',
    url: 'https://www.nts.org.pk/',
    region: 'Pakistan',
    sector: 'Testing',
    targetOrgId: 'pak-testing',
    targetPostId: 'nts-gat-general',
  },
  {
    keywords: ['teacher', 'educator', 'est', 'sst', 'pst', 'fde', 'lecturer'],
    name: 'fde.gov.pk',
    url: 'https://fde.gov.pk/',
    region: 'Pakistan',
    sector: 'Teaching',
    targetOrgId: 'pak-teaching',
    targetPostId: 'pak-teaching-est',
  },
  {
    keywords: ['intelligence bureau', 'ib pakistan', 'gd ib', 'om ib'],
    name: 'ib.gov.pk',
    url: 'https://www.ib.gov.pk/',
    region: 'Pakistan',
    sector: 'Govt Dept',
    targetOrgId: 'pak-other-govt',
    targetPostId: 'ib-gd-inspector',
  },
  {
    keywords: ['state bank', 'sbp', 'nbp', 'national bank', 'ztbl', 'bank job', 'banking'],
    name: 'sbp.org.pk / nbp.com.pk',
    url: 'https://www.sbp.org.pk/careers/index.asp',
    region: 'Pakistan',
    sector: 'Govt Dept',
    targetOrgId: 'pak-other-govt',
    targetPostId: 'bank-officer-og',
  },
  {
    keywords: ['wapda', 'iesco', 'lesco', 'mepco', 'pesco', 'ntdc'],
    name: 'wapda.gov.pk',
    url: 'https://www.wapda.gov.pk/',
    region: 'Pakistan',
    sector: 'Govt Dept',
    targetOrgId: 'pak-other-govt',
    targetPostId: 'wapda-junior-engineer-ldc',
  },
  {
    keywords: ['railway', 'railways', 'pakrail'],
    name: 'pakrail.gov.pk',
    url: 'https://www.pakrail.gov.pk/',
    region: 'Pakistan',
    sector: 'Govt Dept',
    targetOrgId: 'pak-other-govt',
    targetPostId: 'pak-railways-asi-clerk',
  },
  {
    keywords: ['asf', 'airports security force', 'airport security', 'joinasf'],
    name: 'joinasf.gov.pk',
    url: 'https://joinasf.gov.pk/',
    region: 'Pakistan',
    sector: 'Defence',
    targetOrgId: 'pak-asf',
    targetPostId: 'asf-corporal',
  },
  {
    keywords: ['fia', 'fbr', 'nadra', 'nab', 'customs'],
    name: 'njp.gov.pk',
    url: 'https://www.njp.gov.pk/',
    region: 'Pakistan',
    sector: 'Govt Dept',
    targetOrgId: 'pak-other-govt',
    targetPostId: 'fia-udc-constable',
  },
];

let liveJobsCache: LiveJobsCacheState | null = null;
let inFlightJobsSync: Promise<LiveJobsCacheState> | null = null;
let lastSyncAttemptMs = 0;
let searchGroundingCooldownUntilMs = 0;
const SEARCH_QUOTA_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes cooldown after 429 quota limit

function sanitizeExternalHttpUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function resolvePortalMapping(textBlob: string, regionHint?: string) {
  const lower = textBlob.toLowerCase();
  for (const entry of OFFICIAL_PORTAL_DIRECTORY) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry;
    }
  }
  if (regionHint === 'AJK' || lower.includes('kashmir') || lower.includes('muzaffarabad') || lower.includes('mirpur')) {
    return OFFICIAL_PORTAL_DIRECTORY[3];
  }
  return OFFICIAL_PORTAL_DIRECTORY[16];
}

function stripHtmlText(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchHtmlWithTimeout(url: string, timeoutMs = 6000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'MeritPathPK-PortalSync/1.0',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchDirectOfficialPortalJobs(): Promise<{
  jobs: LiveOfficialJobItem[];
  sources: { title: string; url: string }[];
}> {
  const todayLabel = new Date().toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const [eteaHtml, kppscHtml, spscHtml] = await Promise.all([
    fetchHtmlWithTimeout('https://etea.online/'),
    fetchHtmlWithTimeout('https://www.kppsc.gov.pk/'),
    fetchHtmlWithTimeout('https://spsc.gos.pk/'),
  ]);

  const directJobs: LiveOfficialJobItem[] = [];
  const directSources: { title: string; url: string }[] = [];

  // 1. KPPSC Direct Official Notices
  if (kppscHtml) {
    directSources.push({ title: 'KPPSC Official Portal (kppsc.gov.pk)', url: 'https://www.kppsc.gov.pk/' });
    const kppscRegex = /<a[^>]+href="(https?:\/\/(?:www\.)?kppsc\.gov\.pk\/public\/assets\/adarchive\/files\/[^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/gi;
    const seenKppsc = new Set<string>();
    let match: RegExpExecArray | null;
    while ((match = kppscRegex.exec(kppscHtml)) !== null && directJobs.length < 4) {
      const safePdf = sanitizeExternalHttpUrl(match[1]);
      const label = stripHtmlText(match[2]).replace(/\bNew\b$/i, '').trim();
      if (!safePdf || !label || seenKppsc.has(safePdf)) continue;
      seenKppsc.add(safePdf);
      const lastDateMatch = label.match(/Last Date[^:]*:\s*([^\]\)]+)/i);
      const deadline = lastDateMatch ? `Last Date: ${lastDateMatch[1].trim()}` : 'Check Official Advt';
      const cleanTitle = label.replace(/\[Last Date[^\]]*\]/i, '').trim();
      directJobs.push({
        id: `direct_kppsc_${seenKppsc.size}_${Date.now()}`,
        title: `KPPSC ${cleanTitle}`,
        department: 'Khyber Pakhtunkhwa Public Service Commission (KPPSC)',
        region: 'Pakistan',
        sector: 'PSC',
        announcedDate: todayLabel,
        deadlineLabel: deadline.slice(0, 60),
        officialSourceName: 'kppsc.gov.pk',
        officialUrl: safePdf,
        summary: `Official KPPSC recruitment advertisement fetched directly from kppsc.gov.pk (${deadline}).`,
        targetOrgId: 'fpsc-ppsc',
        targetPostId: 'fpsc-inspector-ad',
      });
    }
  }

  // 2. ETEA Online Official Active Projects
  if (eteaHtml) {
    directSources.push({ title: 'ETEA Official Apply Portal (etea.online)', url: 'https://etea.online/' });
    const rowRegex = /<tr[^>]*data-title="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/gi;
    let rowMatch: RegExpExecArray | null;
    let eteaCount = 0;
    while ((rowMatch = rowRegex.exec(eteaHtml)) !== null && eteaCount < 4) {
      const rawTitle = stripHtmlText(rowMatch[1]);
      const rowBody = rowMatch[2];
      if (!rawTitle) continue;
      const tdMatches = [...rowBody.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)];
      const rawDeadline = tdMatches[3] ? stripHtmlText(tdMatches[3][1]) : 'Verify on Portal';
      const advMatch = rowBody.match(/href="(https:\/\/etea\.online\/advertisement\/[^"]+)"/i);
      const adUrl = sanitizeExternalHttpUrl(advMatch?.[1]) || 'https://etea.online/';
      eteaCount += 1;
      directJobs.push({
        id: `direct_etea_${eteaCount}_${Date.now()}`,
        title: rawTitle.slice(0, 180),
        department: 'ETEA Recruitment & Testing Portal',
        region: 'Pakistan',
        sector: 'Testing',
        announcedDate: todayLabel,
        deadlineLabel: `Last Date: ${rawDeadline}`.slice(0, 60),
        officialSourceName: 'etea.online',
        officialUrl: adUrl,
        summary: `Active ETEA recruitment test & online application notice verified directly from etea.online.`,
        targetOrgId: 'pak-testing',
        targetPostId: 'etea-screening',
      });
    }
  }

  // 3. SPSC Official Active Advertisements (non-closed)
  if (spscHtml) {
    directSources.push({ title: 'SPSC Official Portal (spsc.gos.pk)', url: 'https://spsc.gos.pk/' });
    const spscRegex = /<a[^>]+href="(advertisement\/[^"]+\.pdf)"[^>]*>([\s\S]*?)<\/a>/gi;
    const seenSpsc = new Set<string>();
    let sMatch: RegExpExecArray | null;
    while ((sMatch = spscRegex.exec(spscHtml)) !== null) {
      const relUrl = `https://spsc.gos.pk/${sMatch[1].replace(/^\//, '')}`;
      const text = stripHtmlText(sMatch[2]);
      if (!text || /closed/i.test(text) || seenSpsc.has(relUrl)) continue;
      const safePdf = sanitizeExternalHttpUrl(relUrl);
      if (!safePdf) continue;
      seenSpsc.add(relUrl);
      const closingMatch = text.match(/Closing\s*dt:\s*([0-9.\-/]+)/i);
      const deadline = closingMatch ? `Last Date: ${closingMatch[1]}` : 'Check Official PDF';
      const cleanTitle = text.replace(/Closing\s*dt:.*$/i, '').trim();
      directJobs.push({
        id: `direct_spsc_${seenSpsc.size}_${Date.now()}`,
        title: `SPSC ${cleanTitle}`,
        department: 'Sindh Public Service Commission (SPSC)',
        region: 'Pakistan',
        sector: 'PSC',
        announcedDate: todayLabel,
        deadlineLabel: deadline.slice(0, 60),
        officialSourceName: 'spsc.gos.pk',
        officialUrl: safePdf,
        summary: `Active SPSC official advertisement open for online application (${deadline}).`,
        targetOrgId: 'fpsc-ppsc',
        targetPostId: 'fpsc-inspector-ad',
      });
    }
  }

  return { jobs: directJobs, sources: directSources };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isQuotaExhaustedError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('exceeded your current quota') ||
    msg.includes('check your plan and billing') ||
    msg.includes('Quota exceeded')
  );
}

function isRetryableGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand')
  );
}

async function generateWithFallback(
  ai: GoogleGenAI,
  buildRequest: (model: string) => Parameters<typeof ai.models.generateContent>[0]
) {
  const candidateModels = [MODEL_NAME, 'gemini-3.1-flash-lite'];
  let lastError: unknown;
  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await ai.models.generateContent(buildRequest(model));
      } catch (err) {
        lastError = err;
        if (isQuotaExhaustedError(err)) {
          // Do not burn extra retries on the same model when quota is exhausted
          break;
        }
        if (!isRetryableGeminiError(err)) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

async function fetchSearchGroundedJobs(existingDirectJobs: LiveOfficialJobItem[]): Promise<{
  jobs: LiveOfficialJobItem[];
  sources: { title: string; url: string }[];
}> {
  const ai = getGeminiClient();
  const todayIso = new Date().toISOString().slice(0, 10);

  const prompt = [
    `Today's date is ${todayIso}. Search live official government and testing portals for the latest active and recently announced public-sector and banking jobs in Pakistan AND Azad Jammu & Kashmir (AJK).`,
    `Focus especially on AJKPSC (ajkpsc.gov.pk), AJK Government / AJK Police / AJK Education (ajk.gov.pk), FPSC (fpsc.gov.pk), PPSC (ppsc.gop.pk), SPSC, KPPSC, BPSC, Pakistan Army/Navy/PAF (joinpakarmy.gov.pk), Airports Security Force ASF (joinasf.gov.pk), NTS (nts.org.pk), FIA, IB (Intelligence Bureau), Bank Jobs (SBP/NBP), Teaching Jobs, WAPDA, Pakistan Railways, and National Jobs Portal (njp.gov.pk).`,
    `Return ONLY a valid JSON object with 6 to 10 real current job items:`,
    `{`,
    `  "jobs": [`,
    `    {`,
    `      "title": "Exact official post or advertisement title",`,
    `      "department": "Official department or commission name",`,
    `      "region": "Pakistan" | "AJK",`,
    `      "sector": "Defence" | "Police" | "PSC" | "Teaching" | "Testing" | "Govt Dept",`,
    `      "announcedDate": "Short date announced e.g. 22 Nov 2026",`,
    `      "deadlineLabel": "Exact closing date e.g. Last Date: 15 Dec 2026 (or Verify on Official Portal if rolling)",`,
    `      "officialSourceName": "Official domain e.g. fpsc.gov.pk or ajkpsc.gov.pk",`,
    `      "officialUrl": "Direct official https:// URL for this notice or official portal",`,
    `      "summary": "Concise 1-2 sentence summary mentioning BPS/scale and eligibility."`,
    `    }`,
    `  ]`,
    `}`,
    `Only report real jobs found in live search results.`,
  ].join('\n');

  const response = await generateWithFallback(ai, (model) => ({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      ...(model === MODEL_NAME ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
    },
  }));

  const rawText = (response.text ?? '').trim();
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not parse live official job listings from search results.');
  }

  let parsed: { jobs?: RawLiveJobItem[] };
  try {
    parsed = JSON.parse(jsonMatch[0]) as { jobs?: RawLiveJobItem[] };
  } catch {
    throw new Error('Received malformed live job payload from search.');
  }

  const rawJobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const verifiedSourcesMap = new Map<string, { title: string; url: string }>();
  for (const chunk of groundingChunks) {
    const web = (chunk as { web?: { uri?: string; title?: string } })?.web;
    const safeUri = sanitizeExternalHttpUrl(web?.uri);
    if (safeUri && !verifiedSourcesMap.has(safeUri)) {
      verifiedSourcesMap.set(safeUri, {
        title: String(web?.title || new URL(safeUri).hostname).slice(0, 100),
        url: safeUri,
      });
    }
  }

  const existingTitles = new Set(existingDirectJobs.map((j) => j.title.toLowerCase()));
  const jobs: LiveOfficialJobItem[] = rawJobs
    .filter((item) => typeof item?.title === 'string' && item.title.trim().length >= 3)
    .filter((item) => !existingTitles.has(String(item.title).trim().toLowerCase()))
    .slice(0, 10)
    .map((item, idx) => {
      const title = String(item.title || '').trim().slice(0, 180);
      const department = String(item.department || 'Government Department').trim().slice(0, 120);
      const portalMap = resolvePortalMapping(`${title} ${department} ${item.officialSourceName || ''}`, item.region);
      const region: 'Pakistan' | 'AJK' =
        item.region === 'AJK' || portalMap.region === 'AJK' ? 'AJK' : 'Pakistan';

      const validSectors: LiveOfficialJobItem['sector'][] = [
        'Defence',
        'Police',
        'PSC',
        'Teaching',
        'Testing',
        'Govt Dept',
      ];
      const sector = validSectors.includes(item.sector as LiveOfficialJobItem['sector'])
        ? (item.sector as LiveOfficialJobItem['sector'])
        : portalMap.sector;

      const safeUrl = sanitizeExternalHttpUrl(item.officialUrl) || portalMap.url;
      let sourceName = String(item.officialSourceName || '').trim().slice(0, 60);
      if (!sourceName) {
        try {
          sourceName = new URL(safeUrl).hostname.replace(/^www\./, '');
        } catch {
          sourceName = portalMap.name;
        }
      }

      return {
        id: `search_job_${Date.now()}_${idx}`,
        title,
        department,
        region,
        sector,
        announcedDate: String(item.announcedDate || 'Latest').trim().slice(0, 40),
        deadlineLabel: String(item.deadlineLabel || 'Verify on Official Portal').trim().slice(0, 60),
        officialSourceName: sourceName,
        officialUrl: safeUrl,
        summary: String(item.summary || `${department} recruitment announcement.`).trim().slice(0, 500),
        targetOrgId: portalMap.targetOrgId,
        targetPostId: portalMap.targetPostId,
      };
    });

  return { jobs, sources: Array.from(verifiedSourcesMap.values()).slice(0, 10) };
}

async function fetchLiveOfficialJobsFromSources(): Promise<LiveJobsCacheState> {
  // Step 1: Fetch direct official government & testing portals (KPPSC, ETEA, SPSC)
  const direct = await fetchDirectOfficialPortalJobs();

  // Step 2: Supplement with Gemini Google Search Grounding when key is present and not in 429 quota cooldown
  let grounded: { jobs: LiveOfficialJobItem[]; sources: { title: string; url: string }[] } = {
    jobs: [],
    sources: [],
  };
  let groundingError: unknown = null;
  let searchSupplementStatus: LiveJobsCacheState['searchSupplementStatus'] = 'unavailable';

  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const now = Date.now();

  if (hasGeminiKey) {
    if (now < searchGroundingCooldownUntilMs) {
      searchSupplementStatus = 'quota_cooldown';
    } else {
      try {
        grounded = await fetchSearchGroundedJobs(direct.jobs);
        searchSupplementStatus = 'active';
      } catch (err) {
        groundingError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (isQuotaExhaustedError(err) || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          searchGroundingCooldownUntilMs = Date.now() + SEARCH_QUOTA_COOLDOWN_MS;
          searchSupplementStatus = 'quota_cooldown';
        } else {
          searchSupplementStatus = 'unavailable';
        }
      }
    }
  }

  // Combine: prioritize grounded + direct official portal announcements
  const mergedJobs = [...grounded.jobs, ...direct.jobs].slice(0, 16);
  const sourcesMap = new Map<string, { title: string; url: string }>();
  for (const s of [...grounded.sources, ...direct.sources]) {
    if (!sourcesMap.has(s.url)) sourcesMap.set(s.url, s);
  }

  if (mergedJobs.length === 0) {
    if (groundingError) throw groundingError;
    throw new Error('Could not reach official job portals right now. Please try again shortly.');
  }

  return {
    jobs: mergedJobs,
    sources: Array.from(sourcesMap.values()).slice(0, 12),
    lastSyncedAtMs: Date.now(),
    searchSupplementStatus,
  };
}

async function syncLiveJobsWithDedupe(force: boolean): Promise<{
  data: LiveJobsCacheState;
  cached: boolean;
  cooldownRemainingSeconds?: number;
}> {
  const now = Date.now();

  if (
    !force &&
    liveJobsCache &&
    now - liveJobsCache.lastSyncedAtMs < AUTO_SYNC_INTERVAL_MS
  ) {
    return { data: liveJobsCache, cached: true };
  }

  if (force && liveJobsCache && now - lastSyncAttemptMs < MANUAL_REFRESH_COOLDOWN_MS) {
    const remainingSec = Math.ceil((MANUAL_REFRESH_COOLDOWN_MS - (now - lastSyncAttemptMs)) / 1000);
    return {
      data: liveJobsCache,
      cached: true,
      cooldownRemainingSeconds: remainingSec,
    };
  }

  if (!inFlightJobsSync) {
    lastSyncAttemptMs = now;
    inFlightJobsSync = fetchLiveOfficialJobsFromSources()
      .then((fresh) => {
        liveJobsCache = fresh;
        return fresh;
      })
      .finally(() => {
        inFlightJobsSync = null;
      });
  }

  const fresh = await inFlightJobsSync;
  return { data: fresh, cached: false };
}

function buildLanguageInstruction(languageMode?: string): string {
  if (languageMode === 'ur') {
    return 'Respond primarily in simple, clear Urdu (Urdu script or easy Roman Urdu matching how the student asks), using accurate exam terms.';
  }
  if (languageMode === 'bilingual') {
    return 'Respond bilingually: give the main explanation clearly in English, followed by a concise Urdu / Roman Urdu summary so students understand easily.';
  }
  return 'Respond in clear, concise, student-friendly English (and reply in Urdu/Roman Urdu if the student explicitly writes in Urdu).';
}

function buildSystemInstruction(params: {
  examTrack?: string;
  languageMode?: string;
  studyMode?: string;
  websiteContext?: string;
}): string {
  const track = params.examTrack?.trim() || 'Pakistan & AJK Competitive Exams (General)';
  const langRule = buildLanguageInstruction(params.languageMode);
  const modeRule =
    params.studyMode === 'explain'
      ? 'Break down complex topics, MCQs, or passages step-by-step with memory tips, common traps, and key exam facts.'
      : 'Give direct, accurate, exam-focused answers tailored to Pakistani and AJK competitive tests (FPSC, PPSC, AJKPSC, SPSC, KPPSC, BPSC, NTS, ETEA, Pakistan Army/Navy/PAF, FIA, IB, Bank Jobs, WAPDA, Railways, and Police).';

  return [
    'You are MeritPath AI Tutor, a student-special study assistant AND official guide for the MeritPath PK website.',
    `Target Exam Track: ${track}.`,
    langRule,
    modeRule,
    'STUDENT WEBSITE ASSISTANT RULES:',
    '- When a student asks what is available on this website (jobs, syllabi, posts, 5000 MCQs packs, mock tests, past papers, ISSB/physical standards, current affairs, or profile points), search and use the VERIFIED WEBSITE INDEX below and mention exact matching post titles, eligibility, marks, rules, and page routes (e.g. /syllabus/pak-army/army-soldier, /mcqs-pakistan, /jobs-in-pakistan, /prep-hub, /about-us).',
    '- When someone asks who built/created this website, when it was made, or where the founder is from (e.g., "website kis ne banayi", "kab bani", "who made MeritPath PK"), give the complete, proud answer from the WEBSITE ORIGIN & FOUNDER FACTS below: Zohaib Qureshi from Neelum Valley, Azad Jammu & Kashmir (AJK), built on November 26, 2026.',
    '- Keep answers student-friendly, structured with bullet points, dates, constitutional articles, or formulas where helpful.',
    '- Do not claim that practice questions are 100% leaked official exam papers; focus on mastering roughly 80%+ of core syllabus concepts.',
    '- Keep responses concise and well-organized (under 450 words unless a detailed step-by-step breakdown is requested).',
    params.websiteContext ? `\n${params.websiteContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage === 'MISSING_GEMINI_API_KEY') {
    return {
      status: 500,
      message:
        'Gemini API key is not configured yet. Please verify GEMINI_API_KEY in the Settings > Secrets panel.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      message:
        'The configured Gemini API key was rejected (403 / invalid key). Please check your key in Settings > Secrets.',
    };
  }
  if (isQuotaExhaustedError(err)) {
    return {
      status: 429,
      message:
        'Gemini API quota is currently exhausted for this key. Please wait for quota reset or select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'AI tutor rate limit reached temporarily. Please wait a few seconds and try again.',
    };
  }
  if (rawMessage.includes('NOT_FOUND') || rawMessage.includes('404')) {
    return {
      status: 502,
      message: 'Requested Gemini model is currently unavailable. Please try again shortly.',
    };
  }
  return {
    status: 500,
    message: `AI request failed: ${rawMessage}`,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, model: MODEL_NAME });
  });

  app.get('/api/jobs/live', async (_req: Request, res: Response) => {
    try {
      const result = await syncLiveJobsWithDedupe(false);
      res.json({
        jobs: result.data.jobs,
        sources: result.data.sources,
        lastSyncedAt: new Date(result.data.lastSyncedAtMs).toISOString(),
        nextAutoSyncAt: new Date(result.data.lastSyncedAtMs + AUTO_SYNC_INTERVAL_MS).toISOString(),
        autoSyncIntervalHours: AUTO_SYNC_INTERVAL_MS / (60 * 60 * 1000),
        cached: result.cached,
        searchSupplementStatus: result.data.searchSupplementStatus,
      });
    } catch (err) {
      if (liveJobsCache) {
        res.json({
          jobs: liveJobsCache.jobs,
          sources: liveJobsCache.sources,
          lastSyncedAt: new Date(liveJobsCache.lastSyncedAtMs).toISOString(),
          nextAutoSyncAt: new Date(liveJobsCache.lastSyncedAtMs + AUTO_SYNC_INTERVAL_MS).toISOString(),
          autoSyncIntervalHours: AUTO_SYNC_INTERVAL_MS / (60 * 60 * 1000),
          cached: true,
          searchSupplementStatus: liveJobsCache.searchSupplementStatus,
        });
        return;
      }
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/jobs/refresh', async (_req: Request, res: Response) => {
    try {
      const result = await syncLiveJobsWithDedupe(true);
      res.json({
        jobs: result.data.jobs,
        sources: result.data.sources,
        lastSyncedAt: new Date(result.data.lastSyncedAtMs).toISOString(),
        nextAutoSyncAt: new Date(result.data.lastSyncedAtMs + AUTO_SYNC_INTERVAL_MS).toISOString(),
        autoSyncIntervalHours: AUTO_SYNC_INTERVAL_MS / (60 * 60 * 1000),
        cached: result.cached,
        cooldownRemainingSeconds: result.cooldownRemainingSeconds,
        searchSupplementStatus: result.data.searchSupplementStatus,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as ChatRequestBody;
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (!message) {
        res.status(400).json({ error: 'Please enter a study question or topic first.' });
        return;
      }
      if (message.length > 4000) {
        res.status(400).json({ error: 'Message is too long (maximum 4,000 characters).' });
        return;
      }

      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const sanitizedHistory = rawHistory
        .slice(-10)
        .filter(
          (item): item is ChatTurnInput =>
            Boolean(item) &&
            (item.role === 'user' || item.role === 'model') &&
            typeof item.text === 'string' &&
            item.text.trim().length > 0
        )
        .map((item) => ({
          role: item.role,
          parts: [{ text: item.text.trim().slice(0, 3000) }],
        }));

      const { contextText, matchedHits } = formatWebsiteContextForPrompt(
        message,
        liveJobsCache?.jobs || []
      );

      const ai = getGeminiClient();
      const systemInstruction = buildSystemInstruction({
        examTrack: body.examTrack,
        languageMode: body.languageMode,
        studyMode: body.studyMode,
        websiteContext: contextText,
      });

      const candidateModels = [MODEL_NAME, 'gemini-3.1-flash-lite'];
      let chatResponse: { text?: string } | null = null;
      let lastChatErr: unknown;
      for (const model of candidateModels) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const chat = ai.chats.create({
              model,
              history: sanitizedHistory,
              config: {
                systemInstruction,
                ...(model === MODEL_NAME ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
              },
            });
            chatResponse = await chat.sendMessage({ message });
            break;
          } catch (err) {
            lastChatErr = err;
            if (isQuotaExhaustedError(err)) break;
            if (!isRetryableGeminiError(err)) throw err;
            await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
          }
        }
        if (chatResponse) break;
      }
      if (!chatResponse) throw lastChatErr;
      const reply = (chatResponse.text ?? '').trim();

      if (!reply) {
        res.status(502).json({ error: 'The AI returned an empty response. Please rephrase your question.' });
        return;
      }

      res.json({
        reply,
        matchedLinks: matchedHits.slice(0, 4),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/quiz', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as QuizRequestBody;
      const topic = typeof body.topic === 'string' ? body.topic.trim() : '';

      if (!topic) {
        res.status(400).json({ error: 'Please enter a topic to generate practice MCQs.' });
        return;
      }
      if (topic.length > 1000) {
        res.status(400).json({ error: 'Topic description is too long (maximum 1,000 characters).' });
        return;
      }

      const count = Math.min(Math.max(Number(body.count) || 5, 3), 10);
      const track = body.examTrack?.trim() || 'Pakistan & AJK Competitive Exams';
      const langRule = buildLanguageInstruction(body.languageMode);

      const ai = getGeminiClient();
      const response = await generateWithFallback(ai, (model) => ({
        model,
        contents: `Generate ${count} original, accurate multiple-choice questions for "${topic}" tailored to ${track}. Each MCQ must have exactly 4 distinct options, a valid correctIndex (0 to 3), a clear concise explanation, and a short subject name.`,
        config: {
          systemInstruction: `You are MeritPath AI Exam Setter for Pakistan and AJK competitive exams. ${langRule} Produce high-accuracy factual MCQs with no ambiguity.`,
          ...(model === MODEL_NAME ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intro: {
                type: Type.STRING,
                description: 'One-sentence encouragement or summary of the quiz set.',
              },
              mcqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    subject: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      }));

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as RawQuizResponse;
      const validMcqs = (Array.isArray(parsed.mcqs) ? parsed.mcqs : [])
        .filter((q) => typeof q.question === 'string' && Array.isArray(q.options) && q.options.length >= 4)
        .map((q, idx) => {
          const opts = (q.options || []).slice(0, 4).map((o) => String(o));
          const safeIdx =
            typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= 3
              ? Math.floor(q.correctIndex)
              : 0;
          return {
            id: `ai_mcq_${Date.now()}_${idx}`,
            question: String(q.question),
            options: [opts[0], opts[1], opts[2], opts[3]] as [string, string, string, string],
            correctIndex: safeIdx,
            explanation: String(q.explanation || 'Review syllabus notes for details.'),
            subject: String(q.subject || topic.slice(0, 40)),
          };
        });

      if (validMcqs.length === 0) {
        res.status(502).json({ error: 'Could not parse generated MCQs. Please try again.' });
        return;
      }

      res.json({
        intro: String(parsed.intro || `Practice quiz ready for ${topic}.`),
        mcqs: validMcqs,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Automatic Study Notes Generator (Pakistani Board Aligned)
  app.post('/api/ai/notes', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        studentClass?: string;
        subject?: string;
        topic?: string;
        board?: string;
        languageMode?: string;
        includeMaths?: boolean;
        selectedMathsQuestion?: string;
      };

      const studentClass = String(body.studentClass || '').trim().slice(0, 60);
      const subject = String(body.subject || '').trim().slice(0, 60);
      const topic = String(body.topic || '').trim().slice(0, 240);
      const board = String(body.board || 'Punjab Board').trim().slice(0, 80);
      const languageMode =
        body.languageMode === 'bilingual_split' ||
        body.languageMode === 'english' ||
        body.languageMode === 'urdu'
          ? body.languageMode
          : 'mix';
      const includeMaths = body.includeMaths !== false;
      const customMathsQuestion = String(body.selectedMathsQuestion || '').trim().slice(0, 400);

      if (!studentClass || !subject || topic.length < 2) {
        res.status(400).json({
          error: 'Please select Class, Subject, Board, and enter a Topic (at least 2 characters).',
        });
        return;
      }

      const langPrompt =
        languageMode === 'mix'
          ? 'Write explanations in student-friendly Easy Urdu + English Mix (Roman Urdu + simple English terms together) PLUS include concise Urdu script lines in definition.urdu and urduSummary.'
          : languageMode === 'bilingual_split'
            ? 'Write clear academic English in englishOrMix/definition.english AND provide accurate natural Urdu script translation in definition.urdu, urduSummary, and urduHint.'
            : languageMode === 'urdu'
              ? 'Write complete explanations and key points primarily in clear Pakistani textbook Urdu script (keep essential scientific terms in brackets), with clear English terms where standard.'
              : 'Write clean, well-structured Pakistani textbook English in englishOrMix/definition.english, keeping urdu fields empty strings unless a short term helps.';

      const mathsDirective = customMathsQuestion
        ? `Include a complete mathsQuestion solving this exact student-selected question step-by-step according to Pakistani board marking scheme: "${customMathsQuestion}".`
        : includeMaths
          ? `If "${topic}" or "${subject}" involves numerical calculation, formulas, equations, quantitative reasoning, or coding dry-run, include a clear board-exam solved Maths/Numerical Problem (mathsQuestion) with Given Data, Formula, Step-by-Step Calculation, and Final Answer with units. Only set mathsQuestion to null if the topic is purely non-numerical humanities/literature.`
          : 'Set mathsQuestion to null.';

      const ai = getGeminiClient();
      const response = await generateWithFallback(ai, (model) => ({
        model,
        contents: [
          `Create complete, exam-ready Pakistani Board study notes for ANY topic the student asked:`,
          `- Class / Level: ${studentClass}`,
          `- Subject: ${subject}`,
          `- Student Topic / Question: ${topic}`,
          `- Examination Board: ${board}`,
          `- Language Style: ${langPrompt}`,
          `- Numerical/Maths Requirement: ${mathsDirective}`,
          `Important: The student may ask ANY custom topic (not only textbook chapter titles — including Roman Urdu queries, Urdu script topics, specific concepts, equations, or competitive exam topics). Interpret their topic accurately and produce complete structured notes (definition, 3 detailed explanation subtopics with real-life examples, 6 key points, solved numerical/maths problem when applicable, and 3 board short questions with crisp answers).`,
        ].join('\n'),
        config: {
          systemInstruction:
            'You are MeritPath PK Senior Pakistani Board & Competitive Exam Subject Specialist (Punjab, FBISE, AJK, GB, KP, Sindh, Balochistan, O/A Level, MDCAT/ECAT/CSS). Handle ANY valid educational topic asked by the student and produce accurate, board-marking-scheme notes in clean JSON.',
          ...(model === MODEL_NAME ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              boardAlignmentNote: { type: Type.STRING },
              definition: {
                type: Type.OBJECT,
                properties: {
                  english: { type: Type.STRING },
                  urdu: { type: Type.STRING },
                },
              },
              explanation: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    heading: { type: Type.STRING },
                    englishOrMix: { type: Type.STRING },
                    urduSummary: { type: Type.STRING },
                    realLifeExample: { type: Type.STRING },
                  },
                },
              },
              keyPoints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    point: { type: Type.STRING },
                    urduHint: { type: Type.STRING },
                  },
                },
              },
              mathsQuestion: {
                type: Type.OBJECT,
                nullable: true,
                properties: {
                  questionTitle: { type: Type.STRING },
                  questionText: { type: Type.STRING },
                  givenData: { type: Type.ARRAY, items: { type: Type.STRING } },
                  formula: { type: Type.STRING },
                  steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  finalAnswer: { type: Type.STRING },
                },
              },
              shortQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      }));

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        boardAlignmentNote?: string;
        definition?: { english?: string; urdu?: string };
        explanation?: {
          heading?: string;
          englishOrMix?: string;
          urduSummary?: string;
          realLifeExample?: string;
        }[];
        keyPoints?: { point?: string; urduHint?: string }[];
        mathsQuestion?: {
          questionTitle?: string;
          questionText?: string;
          givenData?: string[];
          formula?: string;
          steps?: string[];
          finalAnswer?: string;
        } | null;
        shortQuestions?: { question?: string; answer?: string }[];
      };

      const explanation = Array.isArray(parsed.explanation)
        ? parsed.explanation
            .filter((s) => s && (s.heading || s.englishOrMix))
            .map((s, idx) => ({
              heading: String(s.heading || `Concept ${idx + 1}`),
              englishOrMix: String(s.englishOrMix || ''),
              urduSummary: languageMode === 'english' ? '' : String(s.urduSummary || ''),
              realLifeExample: String(s.realLifeExample || ''),
            }))
        : [];

      const keyPoints = Array.isArray(parsed.keyPoints)
        ? parsed.keyPoints
            .filter((k) => k && k.point)
            .map((k) => ({
              point: String(k.point),
              urduHint: languageMode === 'english' ? '' : String(k.urduHint || ''),
            }))
        : [];

      if (!parsed.definition?.english && explanation.length === 0) {
        res.status(502).json({ error: 'Could not generate complete notes for that topic. Please try again.' });
        return;
      }

      const mq =
        includeMaths && parsed.mathsQuestion && parsed.mathsQuestion.questionText
          ? {
              questionTitle: String(parsed.mathsQuestion.questionTitle || 'Solved Board Problem'),
              questionText: String(parsed.mathsQuestion.questionText),
              givenData: Array.isArray(parsed.mathsQuestion.givenData)
                ? parsed.mathsQuestion.givenData.map(String)
                : [],
              formula: String(parsed.mathsQuestion.formula || ''),
              steps: Array.isArray(parsed.mathsQuestion.steps)
                ? parsed.mathsQuestion.steps.map(String)
                : [],
              finalAnswer: String(parsed.mathsQuestion.finalAnswer || ''),
            }
          : null;

      res.json({
        id: `notes_${Date.now()}`,
        studentClass,
        subject,
        topic,
        board,
        languageMode,
        boardAlignmentNote: String(
          parsed.boardAlignmentNote || `${board} · ${studentClass} ${subject} Syllabus Notes`
        ),
        definition: {
          english: String(parsed.definition?.english || ''),
          urdu: languageMode === 'english' ? '' : String(parsed.definition?.urdu || ''),
        },
        explanation,
        keyPoints,
        mathsQuestion: mq,
        shortQuestions: Array.isArray(parsed.shortQuestions)
          ? parsed.shortQuestions
              .filter((q) => q && q.question && q.answer)
              .map((q) => ({ question: String(q.question), answer: String(q.answer) }))
          : [],
        generatedAtIso: new Date().toISOString(),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Goal-Based Study Preparation Reminder Web Push Routes (Zero Ad Notifications)
  app.get('/api/notifications/vapid-key', (_req: Request, res: Response) => {
    res.json({ publicKey: VAPID_KEYS.publicKey });
  });

  app.post('/api/notifications/subscribe', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as {
        goalExam?: string;
        reminderTime?: string;
        timezoneOffsetMinutes?: number;
        dailyTargetMcqs?: number;
        studentClass?: string;
        subscription?: webpush.PushSubscription | null;
        fcmToken?: string | null;
        existingSubscriptionId?: string | null;
      };

      const goalExam = String(body.goalExam || '').trim().slice(0, 140);
      if (goalExam.length < 2) {
        res.status(400).json({ error: 'Valid exam goal is required.' });
        return;
      }

      const rawTime = String(body.reminderTime || '19:00').trim();
      const reminderTime = /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : '19:00';
      const tzOffset = Number.isFinite(Number(body.timezoneOffsetMinutes))
        ? Math.max(-720, Math.min(840, Math.round(Number(body.timezoneOffsetMinutes))))
        : 300;
      const dailyTargetMcqs = Math.max(10, Math.min(500, Math.round(Number(body.dailyTargetMcqs) || 100)));
      const rawClass = String(body.studentClass || 'Class 9').trim();
      const studentClass = (VALID_STUDENT_CLASSES as readonly string[]).includes(rawClass)
        ? rawClass
        : 'Class 9';

      const sub = body.subscription;
      if (!sub || typeof sub.endpoint !== 'string' || !sub.endpoint.startsWith('https://')) {
        res.status(400).json({ error: 'Valid push subscription endpoint is required.' });
        return;
      }

      const uid = await getOptionalUid(req);
      const subs = readPushSubscriptions();
      const idx = subs.findIndex(
        (item) => item.endpoint === sub.endpoint || (body.existingSubscriptionId && item.id === body.existingSubscriptionId)
      );
      const id =
        idx >= 0
          ? subs[idx].id
          : `sub_${crypto.createHash('sha256').update(sub.endpoint).digest('hex').slice(0, 16)}`;

      const record: StoredPushSubscription = {
        id,
        goalExam,
        reminderTime,
        timezoneOffsetMinutes: tzOffset,
        dailyTargetMcqs,
        studentClass,
        lastReminderDate: idx >= 0 ? subs[idx].lastReminderDate : undefined,
        endpoint: sub.endpoint,
        subscription: sub,
        fcmToken: typeof body.fcmToken === 'string' ? body.fcmToken.slice(0, 500) : null,
        uid,
        updatedAtMs: Date.now(),
      };

      if (idx >= 0) {
        subs[idx] = record;
      } else {
        subs.push(record);
      }
      writePushSubscriptions(subs);
      res.json({ ok: true, subscriptionId: id, goalExam, reminderTime });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to save goal reminder subscription.',
      });
    }
  });

  app.post('/api/notifications/update-goal', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      subscriptionId?: string;
      goalExam?: string;
      reminderTime?: string;
      dailyTargetMcqs?: number;
      timezoneOffsetMinutes?: number;
      studentClass?: string;
    };
    const subId = String(body.subscriptionId || '').trim();
    const goalExam = String(body.goalExam || '').trim().slice(0, 140);
    if (!subId || goalExam.length < 2) {
      res.status(400).json({ error: 'Invalid subscriptionId or goalExam.' });
      return;
    }
    const uid = await getOptionalUid(req);
    const subs = readPushSubscriptions();
    const idx = subs.findIndex((s) => s.id === subId);
    if (idx >= 0) {
      if (subs[idx].uid && uid !== subs[idx].uid) {
        res.status(403).json({ error: 'Not authorized to update this subscription.' });
        return;
      }
      subs[idx].goalExam = goalExam;
      if (body.reminderTime && /^\d{2}:\d{2}$/.test(body.reminderTime.trim())) {
        subs[idx].reminderTime = body.reminderTime.trim();
      }
      if (Number.isFinite(Number(body.dailyTargetMcqs))) {
        subs[idx].dailyTargetMcqs = Math.max(10, Math.min(500, Math.round(Number(body.dailyTargetMcqs))));
      }
      if (Number.isFinite(Number(body.timezoneOffsetMinutes))) {
        subs[idx].timezoneOffsetMinutes = Math.max(-720, Math.min(840, Math.round(Number(body.timezoneOffsetMinutes))));
      }
      if (body.studentClass && (VALID_STUDENT_CLASSES as readonly string[]).includes(body.studentClass)) {
        subs[idx].studentClass = body.studentClass;
      }
      subs[idx].updatedAtMs = Date.now();
      writePushSubscriptions(subs);
    }
    res.json({ ok: true, goalExam });
  });

  app.post('/api/notifications/goal-reminder', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as { subscriptionId?: string; goalExam?: string };
      const subId = String(body.subscriptionId || '').trim();
      if (!subId) {
        res.status(400).json({ error: 'subscriptionId is required.' });
        return;
      }
      const subs = readPushSubscriptions();
      const target = subs.find((s) => s.id === subId);
      if (!target) {
        res.status(404).json({ error: 'Subscription not found.' });
        return;
      }
      const goal = String(body.goalExam || target.goalExam || 'Exam').trim().slice(0, 140);
      const payload = JSON.stringify({
        title: `Test Preparation Reminder`,
        message: `Apne ${goal} test ki tayari karein! Aaj ka ${target.dailyTargetMcqs || 100} MCQs goal complete karein.`,
        noticeType: 'goal_reminder',
        goalExam: goal,
        targetUrl: '/practice-tests',
        tag: `meritpath-goal-${Date.now()}`,
      });
      await webpush.sendNotification(target.subscription, payload);
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Could not deliver goal push reminder.',
      });
    }
  });

  // Clean Study-Only Service Worker route (/sw.js) — Zero Ad Notifications
  app.get('/sw.js', async (_req: Request, res: Response) => {
    const fsp = await import('node:fs/promises');
    const swPath = path.resolve(process.cwd(), 'public', 'sw.js');
    try {
      const content = await fsp.readFile(swPath, 'utf8');
      res.setHeader('Service-Worker-Allowed', '/');
      res.setHeader('Cache-Control', 'no-cache');
      res.type('application/javascript').send(content);
      return;
    } catch {
      res.setHeader('Service-Worker-Allowed', '/');
      res.setHeader('Cache-Control', 'no-cache');
      res.type('application/javascript').send(
        'self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",(e)=>e.waitUntil(self.clients.claim()));'
      );
    }
  });

  // Explicit AdSense & SEO routes (ads.txt, robots.txt, sitemap.xml)
  app.get('/ads.txt', (_req: Request, res: Response) => {
    const rawPub = (process.env.ADSENSE_PUBLISHER_ID || '').trim();
    const normalizedPub = rawPub
      ? rawPub.replace(/^ca-/i, '').replace(/^pub-/i, 'pub-')
      : '';
    const pubId = /^pub-\d{10,20}$/.test(normalizedPub)
      ? normalizedPub
      : /^\d{10,20}$/.test(rawPub)
        ? `pub-${rawPub}`
        : null;

    if (pubId) {
      res
        .type('text/plain')
        .send(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
      return;
    }

    res.type('text/plain').send(
      '# Google AdSense ads.txt\n# Set ADSENSE_PUBLISHER_ID=pub-XXXXXXXXXXXXXXXX in environment secrets once your Google AdSense account is verified.\ngoogle.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n'
    );
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.get('host') || 'meritpath.pk';
    const baseUrl = `${protocol}://${host}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.get('host') || 'meritpath.pk';
    const baseUrl = `${protocol}://${host}`;
    const paths = [
      { path: '/', freq: 'daily', prio: '1.0' },
      { path: '/jobs-in-pakistan', freq: 'daily', prio: '0.95' },
      { path: '/mcqs-pakistan', freq: 'weekly', prio: '0.95' },
      { path: '/syllabus', freq: 'weekly', prio: '0.90' },
      { path: '/syllabus/fpsc-ppsc/fpsc-inspector-ad', freq: 'weekly', prio: '0.88' },
      { path: '/syllabus/fpsc-ppsc/ppsc-tehsildar', freq: 'weekly', prio: '0.88' },
      { path: '/syllabus/ajkpsc/ajkpsc-ac-so', freq: 'weekly', prio: '0.88' },
      { path: '/syllabus/pak-army/army-soldier', freq: 'weekly', prio: '0.88' },
      { path: '/syllabus/pak-asf/asf-corporal', freq: 'daily', prio: '0.92' },
      { path: '/syllabus/pak-asf/asf-asi', freq: 'daily', prio: '0.90' },
      { path: '/syllabus/pak-asf/asf-inspector-ministerial', freq: 'weekly', prio: '0.88' },
      { path: '/syllabus/pak-navy/navy-sailor-cadet', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-navy/paf-aero-trade', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/punjab-kp-police/pak-police-constable', freq: 'weekly', prio: '0.88' },
      { path: '/syllabus/ajk-police/ajk-police-constable', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/ajk-teaching/ajk-teaching-jt', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-testing/nts-gat-general', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-testing/etea-screening', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-other-govt/fia-udc-constable', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-other-govt/ib-gd-inspector', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-other-govt/bank-officer-og', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-other-govt/wapda-junior-engineer-ldc', freq: 'weekly', prio: '0.85' },
      { path: '/syllabus/pak-other-govt/pak-railways-asi-clerk', freq: 'weekly', prio: '0.85' },
      { path: '/practice-tests', freq: 'weekly', prio: '0.85' },
      { path: '/generate-notes', freq: 'daily', prio: '0.92' },
      { path: '/prep-hub', freq: 'daily', prio: '0.85' },
      { path: '/ai-tutor', freq: 'weekly', prio: '0.80' },
      { path: '/about-us', freq: 'monthly', prio: '0.70' },
      { path: '/contact-us', freq: 'monthly', prio: '0.70' },
      { path: '/privacy-policy', freq: 'monthly', prio: '0.60' },
      { path: '/terms-and-conditions', freq: 'monthly', prio: '0.60' },
      { path: '/disclaimer', freq: 'monthly', prio: '0.60' },
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...paths.map(
        (item) =>
          `  <url>\n    <loc>${baseUrl}${item.path}</loc>\n    <changefreq>${item.freq}</changefreq>\n    <priority>${item.prio}</priority>\n  </url>`
      ),
      '</urlset>',
    ].join('\n');
    res.type('application/xml').send(xml);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MeritPath PK server running on http://0.0.0.0:${PORT}`);

    // Warm up live official Pakistan & AJK job updates on startup and every 1 hour automatically
    setTimeout(() => {
      syncLiveJobsWithDedupe(false).catch((err) => {
        console.warn('Initial live official jobs sync skipped:', err instanceof Error ? err.message : String(err));
      });
    }, 1500);

    setInterval(() => {
      syncLiveJobsWithDedupe(true).catch((err) => {
        console.warn('Scheduled live official jobs sync failed:', err instanceof Error ? err.message : String(err));
      });
    }, AUTO_SYNC_INTERVAL_MS);

    // Every 60s, dispatch daily Goal-Based Test Preparation Reminders to subscribed students
    setInterval(async () => {
      const subs = readPushSubscriptions();
      if (subs.length === 0) return;

      let changed = false;
      const expired = new Set<string>();
      const nowMs = Date.now();

      await Promise.all(
        subs.map(async (item) => {
          if (!item.reminderTime || !item.goalExam || !item.subscription?.endpoint) return;
          const localMs = nowMs + (item.timezoneOffsetMinutes ?? 300) * 60_000;
          const local = new Date(localMs);
          const localDate = local.toISOString().slice(0, 10);
          const localHm = `${String(local.getUTCHours()).padStart(2, '0')}:${String(local.getUTCMinutes()).padStart(2, '0')}`;

          if (localHm !== item.reminderTime || item.lastReminderDate === localDate) {
            return;
          }

          const payload = JSON.stringify({
            title: `Test Preparation Reminder`,
            message: `Apne ${item.goalExam} test ki tayari karein! Aaj ka ${item.dailyTargetMcqs || 100} MCQs goal complete karein.`,
            noticeType: 'goal_reminder',
            goalExam: item.goalExam,
            targetUrl: '/practice-tests',
            tag: `meritpath-goal-${localDate}`,
          });

          try {
            await webpush.sendNotification(item.subscription, payload);
            item.lastReminderDate = localDate;
            changed = true;
          } catch (pushErr: unknown) {
            const statusCode =
              typeof pushErr === 'object' && pushErr !== null && 'statusCode' in pushErr
                ? Number((pushErr as { statusCode?: number }).statusCode)
                : 0;
            if (statusCode === 404 || statusCode === 410) {
              expired.add(item.endpoint);
              changed = true;
            }
          }
        })
      );

      if (changed) {
        writePushSubscriptions(subs.filter((s) => !expired.has(s.endpoint)));
      }
    }, 60_000);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
