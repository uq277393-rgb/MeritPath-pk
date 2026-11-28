import { PageView } from '../types/exam';

export interface RouteSeoConfig {
  path: string;
  title: string;
  description: string;
  keywords: string;
  h1Label: string;
  breadcrumbLabel: string;
  schemaType: 'WebPage' | 'Article' | 'FAQPage';
  faqs?: { question: string; answer: string }[];
}

export const ROUTE_SEO_MAP: Record<PageView, RouteSeoConfig> = {
  home: {
    path: '/',
    title: 'MeritPath PK — Latest Jobs in Pakistan 2026, Syllabus & 5,000+ MCQs',
    description:
      'Latest Jobs in Pakistan 2026 & AJK: FPSC, PPSC, SPSC, KPPSC, BPSC, AJKPSC, NTS, Pakistan Army, Navy, Air Force, Police, FIA, IB, Bank Jobs, Teaching, WAPDA & Railways syllabi and 5,000+ MCQs packs.',
    keywords:
      'Latest Jobs in Pakistan 2026, MeritPath PK, FPSC, PPSC, SPSC, KPPSC, BPSC, AJKPSC, NTS, Pakistan Army, Police, FIA, IB, Bank Jobs, WAPDA, Railways, MCQs Pakistan',
    h1Label: 'Prepare Today, Succeed Tomorrow',
    breadcrumbLabel: 'Home',
    schemaType: 'FAQPage',
    faqs: [
      {
        question: 'Which jobs and departments are covered on MeritPath PK?',
        answer:
          'MeritPath PK covers FPSC, PPSC, SPSC, KPPSC, BPSC, AJKPSC, NTS, Pakistan Army, Navy, Air Force, Police, FIA, IB, Bank Jobs, Teaching Jobs, WAPDA, and Pakistan Railways with syllabi and practice MCQs.',
      },
      {
        question: 'How does the 5,000 MCQs Pack system work?',
        answer:
          'The 5,000 MCQs Bank is divided into 50 structured packs of 100 MCQs each. Pack 1 is unlocked free for trial, and subsequent packs unlock as you progress and unlock them.',
      },
      {
        question: 'Are MeritPath PK MCQs official leaked exam papers?',
        answer:
          'No. All MCQs and mock tests are self-study preparation resources based on official syllabi and past exam patterns, covering roughly 80% of standard exam concepts.',
      },
    ],
  },
  explore: {
    path: '/jobs-in-pakistan',
    title: 'Latest Jobs in Pakistan 2026 & Exam Departments | MeritPath PK',
    description:
      'Browse government and public-sector jobs in Pakistan & AJK for 2026: FPSC, PPSC, SPSC, KPPSC, BPSC, NTS, Army, Navy, PAF, Police, FIA, IB, Bank Jobs, Teaching, WAPDA, and Railways.',
    keywords:
      'jobs in pakistan 2026, govt jobs pakistan, fpsc jobs, ppsc jobs, ajkpsc jobs, police jobs, wapda jobs, railways jobs, bank jobs pakistan',
    h1Label: 'Jobs & Competitive Exam Directory (Pakistan & AJK)',
    breadcrumbLabel: 'Jobs in Pakistan',
    schemaType: 'Article',
  },
  post_syllabus: {
    path: '/syllabus',
    title: 'Post-Specific Exam Syllabus & 100-MCQ Unit Tests | MeritPath PK',
    description:
      'Detailed unit-wise syllabus weightage, eligibility, reading notes, Urdu translation, and randomized 100-MCQ topic practice tests for Pakistan & AJK competitive exams.',
    keywords:
      'pakistan exam syllabus, fpsc syllabus, ppsc syllabus, ajkpsc syllabus, army soldier syllabus, police constable syllabus, 100 mcq unit test',
    h1Label: 'Post Syllabus & Unit Preparation',
    breadcrumbLabel: 'Syllabus',
    schemaType: 'Article',
  },
  practice_tests: {
    path: '/practice-tests',
    title: 'Timed Mock Tests, Two-Unit Exams & Comprehension Practice | MeritPath PK',
    description:
      'Take timed Full Mock Exams, Two-Unit Combined Tests, and English Paragraph Comprehension tests tailored to FPSC, PPSC, AJKPSC, NTS, Police, and Defence syllabi.',
    keywords:
      'mock tests pakistan, fpsc mock test, ppsc online test, ajkpsc practice test, english comprehension test pakistan',
    h1Label: 'Timed Mock Exams & Comprehension Tests',
    breadcrumbLabel: 'Practice Tests',
    schemaType: 'WebPage',
  },
  mcq_bank: {
    path: '/mcqs-pakistan',
    title: '5,000+ MCQs Pakistan Packs (100 MCQs Per Pack) | MeritPath PK',
    description:
      'Practice 5,000+ verified competitive exam MCQs organized across 50 structured packs covering Pakistan Studies, AJK Studies, Islamiat, English, General Knowledge, Science, Computer & IQ.',
    keywords:
      'mcqs pakistan, 5000 mcqs pakistan, fpsc mcqs, ppsc mcqs, nts mcqs, pak studies mcqs, islamiat mcqs, general knowledge pakistan',
    h1Label: '5,000+ MCQs Preparation Bank (50 Packs)',
    breadcrumbLabel: 'MCQs Pakistan',
    schemaType: 'FAQPage',
    faqs: [
      {
        question: 'How many MCQs are included in each pack?',
        answer:
          'Each of the 50 packs contains 100 unique non-repeated MCQs across core Pakistani and AJK competitive exam subjects.',
      },
      {
        question: 'Why are Packs 2 to 50 locked initially?',
        answer:
          'Pack 1 is free for everyone. Packs 2 to 50 are locked by default and unlock sequentially as soon as you complete 100% (all 100 MCQs) of the previous pack.',
      },
    ],
  },
  notes_generator: {
    path: '/generate-notes',
    title: 'Generate Board Study Notes & Custom Designed PDF | MeritPath PK',
    description:
      'Automatically generate Pakistani Board syllabus notes (Punjab Board, FBISE, AJK, GB Board) in Urdu + English mix with solved numericals and custom-designed instant PDF download.',
    keywords:
      'generate notes pdf pakistan, class 9 notes, class 10 notes, fsc notes, punjab board notes, fbise notes, gb board notes, urdu english mix notes',
    h1Label: 'Generate Notes & Auto PDF',
    breadcrumbLabel: 'Generate Notes',
    schemaType: 'WebPage',
  },
  prep_hub: {
    path: '/prep-hub',
    title: 'Daily Challenge, Current Affairs, ISSB Guide & Past Papers | MeritPath PK',
    description:
      'Access Daily 10-MCQ Study Challenges, Pakistan & World Current Affairs, Vocabulary Flashcards, Physical/Medical/ISSB Interview Standards, and Past Papers Archive.',
    keywords:
      'pakistan current affairs 2026, issb interview guide, army physical standards, past papers fpsc ppsc nts, vocabulary flashcards',
    h1Label: 'MeritPath Prep Hub',
    breadcrumbLabel: 'Prep Hub',
    schemaType: 'Article',
  },
  ai_tutor: {
    path: '/ai-tutor',
    title: 'AI Exam Study Tutor & Custom MCQ Generator | MeritPath PK',
    description:
      'Ask Pakistan & AJK competitive exam questions in English, Urdu, or Bilingual mode and generate instant topic-based practice quizzes with explanations.',
    keywords:
      'ai study tutor pakistan, fpsc ai tutor, ppsc study assistant, custom mcq generator',
    h1Label: 'AI Study Tutor & Quiz Generator',
    breadcrumbLabel: 'AI Tutor',
    schemaType: 'WebPage',
  },
  dashboard: {
    path: '/profile',
    title: 'Student Profile & Private Pack Points Progress | MeritPath PK',
    description:
      'Private signed-in student profile showing your personal MCQ pack points, attempted MCQs, correct vs wrong ratio, overall progress bar, and revision bookmarks.',
    keywords: 'student profile, mcq pack progress, exam study tracker meritpath pk',
    h1Label: 'Private Student Profile',
    breadcrumbLabel: 'Profile',
    schemaType: 'WebPage',
  },
  privacy_policy: {
    path: '/privacy-policy',
    title: 'Privacy Policy & AdSense Cookie Disclosure | MeritPath PK',
    description:
      'Learn how MeritPath PK collects and protects your account data, Firebase authentication details, browser storage, and Google AdSense cookies.',
    keywords: 'privacy policy meritpath pk, adsense cookies policy, student data protection',
    h1Label: 'Privacy Policy',
    breadcrumbLabel: 'Privacy Policy',
    schemaType: 'WebPage',
  },
  terms: {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions | MeritPath PK',
    description:
      'Read the Terms and Conditions governing usage of MeritPath PK educational resources, 5,000 MCQs packs, user accounts, and fair academic conduct.',
    keywords: 'terms and conditions meritpath pk, website terms of use',
    h1Label: 'Terms & Conditions',
    breadcrumbLabel: 'Terms & Conditions',
    schemaType: 'WebPage',
  },
  disclaimer: {
    path: '/disclaimer',
    title: 'Academic & Exam Preparation Disclaimer | MeritPath PK',
    description:
      'Official disclaimer clarifying that MeritPath PK MCQs and mock tests are self-study preparation tools and not official leaked papers from any testing agency.',
    keywords: 'exam disclaimer meritpath pk, fpsc ppsc preparation disclaimer',
    h1Label: 'Exam Preparation Disclaimer',
    breadcrumbLabel: 'Disclaimer',
    schemaType: 'WebPage',
  },
  contact: {
    path: '/contact-us',
    title: 'Contact Us — Support, Syllabus Requests & Feedback | MeritPath PK',
    description:
      'Contact the MeritPath PK team in Neelum Valley, Azad Kashmir for syllabus updates, job corrections, technical help, or feedback.',
    keywords: 'contact meritpath pk, exam support pakistan, ajk study portal contact',
    h1Label: 'Contact Us',
    breadcrumbLabel: 'Contact Us',
    schemaType: 'WebPage',
  },
  about_author: {
    path: '/about-us',
    title: 'About Us — Zohaib Qureshi & MeritPath PK Mission',
    description:
      'Meet Zohaib Qureshi from Neelum Valley, Azad Jammu & Kashmir, founder of MeritPath PK — built to give every student structured exam preparation nationwide.',
    keywords: 'about meritpath pk, zohaib qureshi neelum valley, ajk competitive exam portal',
    h1Label: 'About Us & Platform Founder',
    breadcrumbLabel: 'About Us',
    schemaType: 'Article',
  },
  admin: {
    path: '/admin',
    title: 'Administrator Console | MeritPath PK',
    description: 'Administrator management console for MeritPath PK content and updates.',
    keywords: 'admin meritpath pk',
    h1Label: 'Administrator Console',
    breadcrumbLabel: 'Admin',
    schemaType: 'WebPage',
  },
};

export function getPathForView(view: PageView): string {
  return ROUTE_SEO_MAP[view]?.path || '/';
}

export function getSyllabusPath(orgId: string, postId: string): string {
  if (postId.startsWith('auto-')) {
    const slug = postId.slice('auto-'.length) || 'pakistan-job';
    return `/syllabus/live/${encodeURIComponent(slug)}`;
  }
  return `/syllabus/${encodeURIComponent(orgId)}/${encodeURIComponent(postId)}`;
}

export function isPlainLeftClick(e: {
  button?: number;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}): boolean {
  return (
    (e.button === undefined || e.button === 0) &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey &&
    !e.altKey
  );
}

export interface ResolvedRoute {
  view: PageView;
  orgId?: string;
  postId?: string;
  isLiveSlug?: boolean;
}

export function resolveRouteFromPath(pathname: string): ResolvedRoute | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const entries = Object.entries(ROUTE_SEO_MAP) as [PageView, RouteSeoConfig][];
  for (const [view, cfg] of entries) {
    if (cfg.path === normalized) {
      return { view };
    }
  }

  const liveMatch = normalized.match(/^\/syllabus\/live\/([^/]+)$/);
  if (liveMatch) {
    return {
      view: 'post_syllabus',
      postId: `auto-${decodeURIComponent(liveMatch[1])}`,
      isLiveSlug: true,
    };
  }

  const postMatch = normalized.match(/^\/syllabus\/([^/]+)\/([^/]+)$/);
  if (postMatch) {
    return {
      view: 'post_syllabus',
      orgId: decodeURIComponent(postMatch[1]),
      postId: decodeURIComponent(postMatch[2]),
    };
  }

  return null;
}

export function resolveViewFromPath(pathname: string): PageView | null {
  return resolveRouteFromPath(pathname)?.view ?? null;
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applyRouteSeo(
  view: PageView,
  overrides?: { title?: string; description?: string; keywords?: string; path?: string }
) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const cfg = ROUTE_SEO_MAP[view] || ROUTE_SEO_MAP.home;
  const title = overrides?.title || cfg.title;
  const description = overrides?.description || cfg.description;
  const keywords = overrides?.keywords || cfg.keywords;
  const origin = window.location.origin;
  const routePath = overrides?.path || cfg.path;
  const canonicalUrl = `${origin}${routePath}`;

  document.title = title;
  upsertMetaTag('name', 'description', description);
  upsertMetaTag('name', 'keywords', keywords);
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertCanonical(canonicalUrl);

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
      ...(view !== 'home'
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: cfg.breadcrumbLabel,
              item: canonicalUrl,
            },
          ]
        : []),
    ],
  };

  const graphNodes: Record<string, unknown>[] = [
    breadcrumbSchema,
    cfg.schemaType === 'Article'
      ? {
          '@type': 'Article',
          headline: title,
          description,
          url: canonicalUrl,
          author: {
            '@type': 'Person',
            name: 'Zohaib Qureshi',
          },
          publisher: {
            '@type': 'Organization',
            name: 'MeritPath PK',
          },
        }
      : {
          '@type': 'WebPage',
          name: title,
          description,
          url: canonicalUrl,
        },
  ];

  if (cfg.faqs && cfg.faqs.length > 0) {
    graphNodes.push({
      '@type': 'FAQPage',
      mainEntity: cfg.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  let scriptEl = document.head.querySelector<HTMLScriptElement>('#meritpath-jsonld');
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'meritpath-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  });
}
