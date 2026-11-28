import {
  EXAM_CATEGORIES,
  EXAM_ORGANIZATIONS,
  LATEST_UPDATES,
  PARAGRAPH_LESSONS,
  POST_SYLLABI,
} from '../data/examsData.ts';
import { LATEST_JOBS_PAKISTAN_2026 } from '../data/featuredJobs2026.ts';
import { PRACTICE_SUBJECTS } from '../data/mcqBank5000.ts';
import type { LiveOfficialJob, PageView } from '../types/exam.ts';

export const PLATFORM_FACTS = {
  siteName: 'MeritPath PK',
  tagline: 'Prepare Today, Succeed Tomorrow',
  founderName: 'Zohaib Qureshi',
  founderRole: 'Founder & Developer — MeritPath PK',
  founderLocation: 'Neelum Valley, Azad Jammu & Kashmir (AJK)',
  createdDate: 'November 26, 2026',
  contactEmail: 'qzohaib489@gmail.com',
  purpose:
    'Built by Zohaib Qureshi from Neelum Valley, Azad Kashmir on November 26, 2026 so every student across Pakistan and AJK can prepare from home for Defence Forces, Police, FPSC, PPSC, SPSC, KPPSC, BPSC, AJKPSC, Teaching, Banking, WAPDA, Railways, and Testing Service (NTS/ETEA) exams using structured syllabi, 5,000+ MCQs, timed mock tests, and AI study guidance.',
  mcqPackRules:
    '5,000+ MCQs Bank is organized into 50 packs (100 unique MCQs per pack). Pack 1 is unlocked free for everyone. Completing 100% of a pack (all 100 MCQs) unlocks the next pack sequentially (Pack 2 to Pack 50). Points are awarded strictly inside the 5,000 MCQs Packs (1 point per correct MCQ; 0 for wrong) to track mastery and unlocks inside your private Profile (/profile), with zero cash value or withdrawals.',
};

export interface WebsiteSearchHit {
  id: string;
  title: string;
  categoryLabel: string;
  snippet: string;
  path: string;
  pageView: PageView;
  orgId?: string;
  postId?: string;
  externalUrl?: string;
  score: number;
}

const STATIC_PLATFORM_ENTRIES: Omit<WebsiteSearchHit, 'score'>[] = [
  {
    id: 'page-about-author',
    title: `About MeritPath PK & Founder — ${PLATFORM_FACTS.founderName} (${PLATFORM_FACTS.createdDate})`,
    categoryLabel: 'Website Creator & Origin',
    snippet: `Created on ${PLATFORM_FACTS.createdDate} by ${PLATFORM_FACTS.founderName} from ${PLATFORM_FACTS.founderLocation}. ${PLATFORM_FACTS.purpose}`,
    path: '/about-us',
    pageView: 'about_author',
  },
  {
    id: 'page-mcq-bank-5000',
    title: '5,000+ MCQs Preparation Bank (50 Structured Packs)',
    categoryLabel: '5000 MCQs Packs',
    snippet: PLATFORM_FACTS.mcqPackRules,
    path: '/mcqs-pakistan',
    pageView: 'mcq_bank',
  },
  {
    id: 'page-jobs-pakistan',
    title: 'Latest Jobs in Pakistan 2026 & Exam Departments Directory',
    categoryLabel: 'Jobs & Departments',
    snippet:
      'Covers FPSC, PPSC, SPSC, KPPSC, BPSC, AJKPSC, NTS, ETEA, Pakistan Army, Navy, PAF, Police, FIA, IB, Bank Jobs, Teaching, WAPDA & Railways across Pakistan and AJK.',
    path: '/jobs-in-pakistan',
    pageView: 'explore',
  },
  {
    id: 'page-practice-tests',
    title: 'Practice & Timed Mock Tests (Paragraph, Two-Unit & Full 100-Mark Mock)',
    categoryLabel: 'Timed Mock Tests',
    snippet: `Interactive timed mock assessments covering ${PRACTICE_SUBJECTS.join(', ')}, plus guided Paragraph Study & Reading Comprehension with 1-click option lock.`,
    path: '/practice-tests',
    pageView: 'practice_tests',
  },
  {
    id: 'page-generate-notes',
    title: 'Generate Notes & Custom Designed PDF (Class 9, 10, FSc — Punjab, FBISE, GB, AJK)',
    categoryLabel: 'Automatic Notes & PDF',
    snippet:
      'Select Class, Subject, Topic, Board, Language (Easy Urdu + English Mix), Solved Maths/Numerical Question, PDF Design & Color Theme to generate and download instant syllabus notes PDF.',
    path: '/generate-notes',
    pageView: 'notes_generator',
  },
  {
    id: 'page-prep-hub',
    title: 'Prep Hub — Daily Quiz, Current Affairs, Flashcards, ISSB & Past Papers',
    categoryLabel: 'Prep Hub Resources',
    snippet:
      'Daily 10-MCQ study challenge (streak tracker), Pakistan & AJK Current Affairs, English Vocabulary Flashcards, Army/Police/ISSB Physical & Medical standards, and Past Papers archive.',
    path: '/prep-hub',
    pageView: 'prep_hub',
  },
  {
    id: 'page-profile',
    title: 'Private Student Profile — Pack Points, Ratio & Bookmarks',
    categoryLabel: 'Student Profile',
    snippet:
      'Private signed-in dashboard displaying your personal total points from MCQ packs, correct vs wrong accuracy ratio, progress bar, test history, and saved bookmarks.',
    path: '/profile',
    pageView: 'dashboard',
  },
  {
    id: 'page-contact',
    title: 'Contact Us — Support, Syllabus Requests & Feedback',
    categoryLabel: 'Contact & Help',
    snippet: `Send feedback, job update requests, or technical questions to the MeritPath PK team (${PLATFORM_FACTS.founderLocation}).`,
    path: '/contact-us',
    pageView: 'contact',
  },
  {
    id: 'page-policies',
    title: 'Privacy Policy, Terms & Conditions & Exam Disclaimer',
    categoryLabel: 'Policies & Disclaimer',
    snippet:
      'All MCQs and mock tests are self-study preparation tools (~80% syllabus coverage), not official leaked papers. Review data privacy, AdSense cookie disclosure, and terms.',
    path: '/disclaimer',
    pageView: 'disclaimer',
  },
];

const QUERY_SYNONYM_MAP: Record<string, string[]> = {
  banaya: ['founder', 'creator', 'zohaib', 'built', 'created', 'about'],
  banayi: ['founder', 'creator', 'zohaib', 'built', 'created', 'about'],
  bnai: ['founder', 'creator', 'zohaib', 'built', 'created', 'about'],
  bnye: ['founder', 'creator', 'zohaib', 'built', 'created', 'about'],
  kisne: ['founder', 'creator', 'zohaib', 'about'],
  kis: ['founder', 'creator', 'zohaib', 'about'],
  kab: ['november', '2026', 'created', 'date', 'launched', 'about'],
  author: ['founder', 'creator', 'zohaib', 'neelum', 'about'],
  owner: ['founder', 'creator', 'zohaib', 'about'],
  malik: ['founder', 'creator', 'zohaib', 'about'],
  ajk: ['azad', 'kashmir', 'ajkpsc', 'muzaffarabad'],
  kashmir: ['ajk', 'ajkpsc', 'neelum'],
  nokri: ['jobs', 'recruitment', 'pakistan'],
  job: ['jobs', 'recruitment', 'post', 'last'],
  jobs: ['job', 'recruitment', 'pakistan', 'ajk'],
  test: ['mock', 'practice', 'mcq', 'unit'],
  mcqs: ['mcq', '5000', 'pack', 'packs'],
  points: ['pack', 'profile', 'correct', 'unlock'],
  issb: ['army', 'navy', 'paf', 'physical', 'prep'],
  past: ['papers', 'prep', 'archive'],
};

function tokenize(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const expanded = new Set<string>(base);
  for (const token of base) {
    const syns = QUERY_SYNONYM_MAP[token];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

function scoreText(haystack: string, tokens: string[], titleBoost = ''): number {
  if (tokens.length === 0) return 0;
  const lower = haystack.toLowerCase();
  const titleLower = titleBoost.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    if (titleLower.includes(t)) {
      score += 4;
    } else if (lower.includes(t)) {
      score += 1.5;
    }
  }
  return score;
}

export function searchWebsiteContent(
  query: string,
  liveJobs: LiveOfficialJob[] = [],
  maxResults = 6
): WebsiteSearchHit[] {
  const tokens = tokenize(query);
  const hits: WebsiteSearchHit[] = [];

  // 1. Static core pages & founder/rules entries
  for (const entry of STATIC_PLATFORM_ENTRIES) {
    const score = scoreText(
      `${entry.title} ${entry.categoryLabel} ${entry.snippet} ${entry.path}`,
      tokens,
      entry.title
    );
    if (score > 0 || tokens.length === 0) {
      hits.push({ ...entry, score });
    }
  }

  // 2. All Post Syllabi (unit-wise breakdown, eligibility, BPS, 100-MCQ topic tests)
  for (const post of Object.values(POST_SYLLABI)) {
    const unitNames = post.units.map((u) => `${u.title} (${u.weightagePercent}%)`).join(', ');
    const unitTopics = post.units.flatMap((u) => u.topics).slice(0, 6).join(' · ');
    const hay = `${post.title} ${post.orgName} ${post.region} ${post.bpsOrRank} ${post.eligibility} ${post.passingCriteria} ${unitNames} ${unitTopics}`;
    const score = scoreText(hay, tokens, `${post.title} ${post.orgName}`);
    if (score > 0) {
      hits.push({
        id: `post-${post.id}`,
        title: `${post.orgName} — ${post.title} (${post.bpsOrRank})`,
        categoryLabel: `${post.region} Post Syllabus`,
        snippet: `Eligibility: ${post.eligibility}. Format: ${post.totalMarks} Marks / ${post.durationMinutes} Mins. Units: ${unitNames}.`,
        path: `/syllabus/${post.orgId}/${post.id}`,
        pageView: 'post_syllabus',
        orgId: post.orgId,
        postId: post.id,
        score,
      });
    }
  }

  // 3. Featured 2026 Jobs in Pakistan & AJK
  for (const job of LATEST_JOBS_PAKISTAN_2026) {
    const hay = `${job.jobTitle} ${job.department} ${job.shortTag} ${job.region} ${job.bpsOrScale} ${job.lastDate}`;
    const score = scoreText(hay, tokens, `${job.shortTag} ${job.jobTitle}`);
    if (score > 0) {
      hits.push({
        id: `feat-${job.id}`,
        title: `${job.shortTag}: ${job.jobTitle}`,
        categoryLabel: `2026 Job (${job.bpsOrScale})`,
        snippet: `Dept: ${job.department}. Last Date: ${job.lastDate}. Direct syllabus & 5000 MCQs linked.`,
        path: `/syllabus/${job.targetOrgId}/${job.targetPostId}`,
        pageView: 'post_syllabus',
        orgId: job.targetOrgId,
        postId: job.targetPostId,
        externalUrl: job.officialUrl,
        score: score + 0.5,
      });
    }
  }

  // 4. Live Auto-Synced Official Jobs (when available)
  for (const job of liveJobs) {
    const hay = `${job.title} ${job.department} ${job.region} ${job.sector} ${job.summary} ${job.deadlineLabel}`;
    const score = scoreText(hay, tokens, job.title);
    if (score > 0) {
      hits.push({
        id: `live-${job.id}`,
        title: `Live Job: ${job.title}`,
        categoryLabel: `Live Official (${job.officialSourceName})`,
        snippet: `${job.department} · ${job.deadlineLabel}. ${job.summary}`,
        path: `/syllabus/${job.targetOrgId}/${job.targetPostId}`,
        pageView: 'post_syllabus',
        orgId: job.targetOrgId,
        postId: job.targetPostId,
        externalUrl: job.officialUrl,
        score: score + 1,
      });
    }
  }

  // 5. Departmental Exam Bulletins & Paragraph Lessons
  for (const upd of LATEST_UPDATES) {
    const hay = `${upd.title} ${upd.department} ${upd.region} ${upd.summary} ${upd.deadlineLabel}`;
    const score = scoreText(hay, tokens, upd.title);
    if (score > 0) {
      hits.push({
        id: `upd-${upd.id}`,
        title: upd.title,
        categoryLabel: `Exam Bulletin (${upd.region})`,
        snippet: `${upd.department} · ${upd.deadlineLabel}. ${upd.summary}`,
        path: `/syllabus/${upd.targetOrgId}/${upd.targetPostId}`,
        pageView: 'post_syllabus',
        orgId: upd.targetOrgId,
        postId: upd.targetPostId,
        score,
      });
    }
  }

  for (const lesson of PARAGRAPH_LESSONS) {
    const hay = `${lesson.title} ${lesson.subject} ${lesson.passage}`;
    const score = scoreText(hay, tokens, `${lesson.subject} ${lesson.title}`);
    if (score > 0) {
      hits.push({
        id: `lesson-${lesson.id}`,
        title: `Paragraph Study: ${lesson.title}`,
        categoryLabel: `${lesson.subject} Comprehension`,
        snippet: lesson.passage.slice(0, 140) + '...',
        path: '/practice-tests',
        pageView: 'practice_tests',
        score,
      });
    }
  }

  // Deduplicate by path+title and sort highest relevance first
  hits.sort((a, b) => b.score - a.score);
  const deduped: WebsiteSearchHit[] = [];
  const seen = new Set<string>();
  for (const h of hits) {
    const key = `${h.path}::${h.title.slice(0, 35)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(h);
    if (deduped.length >= maxResults) break;
  }
  return deduped;
}

export function formatWebsiteContextForPrompt(
  query: string,
  liveJobs: LiveOfficialJob[] = []
): { contextText: string; matchedHits: WebsiteSearchHit[] } {
  const matchedHits = searchWebsiteContent(query, liveJobs, 6);
  const categoryList = EXAM_CATEGORIES.map((c) => c.name).join(', ');
  const orgNames = EXAM_ORGANIZATIONS.map((o) => `${o.shortName} (${o.region})`).join(', ');

  const matchedLines =
    matchedHits.length > 0
      ? matchedHits
          .map(
            (h, i) =>
              `${i + 1}. [${h.categoryLabel}] ${h.title} — Route: ${h.path} | Details: ${h.snippet}`
          )
          .join('\n')
      : 'No exact keyword match; guide the student to /jobs-in-pakistan, /syllabus, /mcqs-pakistan, /practice-tests, or /prep-hub.';

  const contextText = [
    `WEBSITE ORIGIN & FOUNDER FACTS (MeritPath PK):`,
    `- Website Name: ${PLATFORM_FACTS.siteName} ("${PLATFORM_FACTS.tagline}")`,
    `- Created / Built By: ${PLATFORM_FACTS.founderName} (${PLATFORM_FACTS.founderRole})`,
    `- Founder Location: ${PLATFORM_FACTS.founderLocation}`,
    `- Date Created / Launched: ${PLATFORM_FACTS.createdDate}`,
    `- Purpose: ${PLATFORM_FACTS.purpose}`,
    `- About Us Page: /about-us | Contact Us Page: /contact-us (${PLATFORM_FACTS.contactEmail})`,
    ``,
    `PLATFORM STRUCTURE & RULES:`,
    `- 6 Recruitment Sectors: ${categoryList}`,
    `- Covered Departments: ${orgNames}`,
    `- 5,000+ MCQs Packs (/mcqs-pakistan): ${PLATFORM_FACTS.mcqPackRules}`,
    `- Unit Practice Tests (/syllabus): 100 randomized MCQs per unit with 1-click option lock (persists on refresh) and shuffled order on next test (0 points; points apply only inside 5,000 MCQs Packs).`,
    `- Live Official Jobs Feed (/ and /jobs-in-pakistan): Auto-syncs hourly from Pakistan & AJK official portals and builds Auto-Syllabus + Auto 100-MCQ Tests.`,
    `- Prep Hub (/prep-hub): Daily 10-MCQ Study Challenge, Current Affairs, Flashcards, ISSB/Physical Standards & Past Papers.`,
    ``,
    `MATCHED ITEMS FROM WEBSITE FOR THIS STUDENT QUESTION:`,
    matchedLines,
  ].join('\n');

  return { contextText, matchedHits };
}
