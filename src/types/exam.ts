export type Region = 'Pakistan' | 'AJK';

export type ExamCategoryId =
  | 'defence'
  | 'police'
  | 'psc'
  | 'teaching'
  | 'testing'
  | 'other_govt';

export type PageView =
  | 'home'
  | 'explore'
  | 'post_syllabus'
  | 'practice_tests'
  | 'mcq_bank'
  | 'notes_generator'
  | 'prep_hub'
  | 'ai_tutor'
  | 'dashboard'
  | 'admin'
  | 'privacy_policy'
  | 'terms'
  | 'disclaimer'
  | 'contact'
  | 'about_author';

export const STUDENT_CLASS_OPTIONS = [
  'Class 9',
  'Class 10',
  'FSc Part 1',
  'FSc Part 2',
  'BS / University',
  'Competitive Exams',
] as const;

export type StudentClassOption = (typeof STUDENT_CLASS_OPTIONS)[number];

export const EXAM_GOAL_OPTIONS = [
  'Pakistan Army — Captain Entry (PMA Long Course)',
  'Pakistan Army — Soldier / Clerk / Medical / Tech',
  'ASF — Airport Security Force (ASI / Corporal)',
  'AJKPSC Assistant Commissioner / Section Officer (BPS-17)',
  'AJK Police Constable / ASI (BPS-11)',
  'FPSC Inspector FIA / Assistant Director (BPS-16/17)',
  'PPSC Tehsildar / Educators SST / EST',
  'NTS GAT General / ETEA Screening',
  'Class 9 / Class 10 (Matric Board Exams)',
  'FSc Part 1 / Part 2 (Intermediate & MDCAT/ECAT)',
] as const;

export interface MCQ {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  subject: string;
  sourceLabel?: string;
}

export interface SyllabusUnit {
  id: string;
  title: string;
  weightagePercent: number;
  topics: string[];
  studyMaterial: {
    summary: string;
    keyPoints: string[];
  };
}

export interface PostSyllabus {
  id: string;
  orgId: string;
  orgName: string;
  region: Region;
  category: ExamCategoryId;
  title: string;
  bpsOrRank: string;
  eligibility: string;
  totalMarks: number;
  durationMinutes: number;
  passingCriteria: string;
  units: SyllabusUnit[];
  urduSummary?: string;
}

export interface ExamOrganization {
  id: string;
  name: string;
  shortName: string;
  region: Region;
  category: ExamCategoryId;
  description: string;
  featuredPosts: string[];
  postIds: string[];
}

export interface LatestUpdateItem {
  id: string;
  title: string;
  department: string;
  region: Region;
  dateLabel: string;
  deadlineLabel: string;
  summary: string;
  targetOrgId: string;
  targetPostId: string;
  isCustom?: boolean;
}

export interface ParagraphLesson {
  id: string;
  title: string;
  subject: string;
  readingTime: string;
  passage: string;
  keyTakeaways: string[];
  vocabulary: { term: string; meaning: string }[];
  questions: MCQ[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  goalExam: string;
  studentClass?: StudentClassOption;
  goalTargetDate: string;
  dailyTargetMcqs: number;
  testPoints: number;
  adPoints: number;
  bonusPoints: number;
  totalPoints: number;
  redeemedPoints: number;
  dailyAdDate: string;
  dailyAdClicks: number;
  streakCount: number;
  lastDailyChallengeDate: string;
  referralCode: string;
  referredBy: string;
  lastReferralClaimUid: string;
  referralCount: number;
  highestUnlockedSet: number;
  completedSetsCount: number;
  adClicksCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SetProgressRecord {
  userId: string;
  setNumber: number;
  status: 'passed' | 'failed';
  bestScore: number;
  lastScore: number;
  attemptedCount?: number;
  correctCount?: number;
  wrongCount?: number;
  attempts: number;
  pointsAwarded: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAtMs: number;
}

export type NotesLanguageMode = 'mix' | 'bilingual_split' | 'english' | 'urdu';
export type PdfDesignTemplate = 'classic' | 'modern' | 'cheatsheet' | 'cornell';
export type PdfColorTheme = 'emerald' | 'royal' | 'maroon' | 'teal' | 'amber';

export interface GeneratedNotesPayload {
  id: string;
  studentClass: string;
  subject: string;
  topic: string;
  board: string;
  languageMode: NotesLanguageMode;
  boardAlignmentNote: string;
  definition: {
    english: string;
    urdu: string;
  };
  explanation: {
    heading: string;
    englishOrMix: string;
    urduSummary: string;
    realLifeExample: string;
  }[];
  keyPoints: {
    point: string;
    urduHint?: string;
  }[];
  mathsQuestion?: {
    questionTitle: string;
    questionText: string;
    givenData: string[];
    formula: string;
    steps: string[];
    finalAnswer: string;
  } | null;
  shortQuestions: {
    question: string;
    answer: string;
  }[];
  generatedAtIso: string;
}

export interface TestAttemptRecord {
  id: string;
  userId: string;
  testType:
    | 'mcq_bank'
    | 'paragraph_test'
    | 'two_unit_test'
    | 'full_mock'
    | 'unit_practice'
    | 'daily_challenge';
  title: string;
  category: string;
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
  pointsEarned: number;
  durationSeconds: number;
  createdAtMs: number;
}

export interface BookmarkedQuestionRecord {
  userId: string;
  questionId: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  subject: string;
  sourceLabel: string;
  createdAtMs: number;
}


export interface CustomPostRecord {
  id: string;
  orgId: string;
  orgName: string;
  region: Region;
  category: ExamCategoryId;
  title: string;
  bpsOrRank: string;
  eligibility: string;
  totalMarks: number;
  durationMinutes: number;
  passingCriteria: string;
  unitTitle: string;
  unitSummary: string;
  urduSummary: string;
  createdAtMs: number;
}

export interface StudyVideoRecord {
  id: string;
  title: string;
  platform: 'YouTube' | 'Facebook';
  videoUrl: string;
  orgId: string;
  orgName: string;
  subject: string;
  description: string;
  createdAtMs: number;
}

export interface AuthorProfile {
  name: string;
  role: string;
  location: string;
  launchedDate: string;
  bio: string;
  photoUrl: string;
}

export interface LeaderboardEntryRecord {
  userId: string;
  displayName: string;
  goalExam: string;
  totalPoints: number;
  completedSetsCount: number;
  streakCount: number;
}

export interface LiveOfficialJob {
  id: string;
  title: string;
  department: string;
  region: Region;
  sector: 'Defence' | 'Police' | 'PSC' | 'Teaching' | 'Testing' | 'Govt Dept';
  announcedDate: string;
  deadlineLabel: string;
  officialSourceName: string;
  officialUrl: string;
  summary: string;
  targetOrgId: string;
  targetPostId: string;
}

export interface LiveJobsFeedResponse {
  jobs: LiveOfficialJob[];
  sources: { title: string; url: string }[];
  lastSyncedAt: string;
  nextAutoSyncAt: string;
  autoSyncIntervalHours: number;
  cached: boolean;
  cooldownRemainingSeconds?: number;
  searchSupplementStatus?: 'active' | 'quota_cooldown' | 'unavailable';
}

