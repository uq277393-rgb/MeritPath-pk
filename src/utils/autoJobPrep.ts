import { getPracticeQuestionsBySubjects, PracticeSubject } from '../data/mcqBank5000';
import { LiveOfficialJob, MCQ, PostSyllabus, SyllabusUnit } from '../types/exam';

export function slugifyJobTitle(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72) || 'pakistan-job';
}

function inferScaleAndEligibility(job: LiveOfficialJob): {
  bpsOrRank: string;
  eligibility: string;
  totalMarks: number;
  durationMinutes: number;
  passingCriteria: string;
} {
  const blob = `${job.title} ${job.summary}`.toLowerCase();
  const bpsMatch = blob.match(/bps[-\s]?(\d{1,2})/i);
  const explicitBps = bpsMatch ? `BPS-${bpsMatch[1]}` : null;

  if (
    blob.includes('assistant commissioner') ||
    blob.includes('section officer') ||
    blob.includes('css') ||
    blob.includes('pms') ||
    blob.includes('assistant director') ||
    blob.includes('lecturer')
  ) {
    return {
      bpsOrRank: explicitBps || 'BPS-17',
      eligibility: 'Master’s / BS (16 Years Education) from HEC Recognized University',
      totalMarks: 100,
      durationMinutes: 100,
      passingCriteria: '50% Written Screening + Interview Merit',
    };
  }

  if (
    blob.includes('inspector') ||
    blob.includes('sub inspector') ||
    blob.includes('asi') ||
    blob.includes('officer') ||
    blob.includes('og-') ||
    blob.includes('sst') ||
    blob.includes('tehsildar')
  ) {
    return {
      bpsOrRank: explicitBps || 'BPS-14 to BPS-16',
      eligibility: 'Bachelor’s Degree (BA / BSc / BS / B.Com) — 2nd Division',
      totalMarks: 100,
      durationMinutes: 90,
      passingCriteria: '45%–50% Written Test Qualification',
    };
  }

  if (
    blob.includes('constable') ||
    blob.includes('corporal') ||
    blob.includes('soldier') ||
    blob.includes('sepoy') ||
    blob.includes('sailor') ||
    blob.includes('airman') ||
    blob.includes('lineman')
  ) {
    return {
      bpsOrRank: explicitBps || 'BPS-05 to BPS-07',
      eligibility: 'Matriculation (Science / Arts) + Official Physical Standards',
      totalMarks: 100,
      durationMinutes: 90,
      passingCriteria: 'Physical Measurement + Written Screening Test',
    };
  }

  if (
    blob.includes('clerk') ||
    blob.includes('ldc') ||
    blob.includes('udc') ||
    blob.includes('assistant') ||
    blob.includes('data entry') ||
    blob.includes('est') ||
    blob.includes('pst')
  ) {
    return {
      bpsOrRank: explicitBps || 'BPS-11 to BPS-14',
      eligibility: 'Intermediate / FA / FSc / ICS or Bachelor’s + Computer Literacy',
      totalMarks: 100,
      durationMinutes: 90,
      passingCriteria: '50% Written Test + Typing / Skill Evaluation',
    };
  }

  return {
    bpsOrRank: explicitBps || 'Official Recruitment Scale',
    eligibility: 'As per official department advertisement (Matric to Master’s)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Written Screening Standard',
  };
}

export function inferSubjectsForJob(job: LiveOfficialJob): PracticeSubject[] {
  const blob = `${job.title} ${job.department} ${job.summary}`.toLowerCase();
  const subjects: PracticeSubject[] = [];

  if (job.region === 'AJK' || blob.includes('ajk') || blob.includes('kashmir')) {
    subjects.push('AJK & Kashmir Studies');
  }
  if (blob.includes('bank') || blob.includes('sbp') || blob.includes('nbp') || blob.includes('finance') || blob.includes('math')) {
    subjects.push('Mathematics & IQ');
  }
  if (blob.includes('wapda') || blob.includes('engineer') || blob.includes('science') || blob.includes('medical') || blob.includes('railways')) {
    subjects.push('Everyday Science');
  }
  if (blob.includes('computer') || blob.includes('it ') || blob.includes('data entry') || blob.includes('clerk') || blob.includes('ldc') || blob.includes('udc')) {
    subjects.push('Computer Science');
  }
  if (
    blob.includes('asf') ||
    blob.includes('airport security') ||
    blob.includes('aviation') ||
    blob.includes('ib') ||
    blob.includes('fia') ||
    blob.includes('police') ||
    blob.includes('army') ||
    blob.includes('navy') ||
    blob.includes('paf')
  ) {
    subjects.push('Pakistan Studies', 'General Knowledge', 'English', 'Mathematics & IQ');
  }

  const defaults: PracticeSubject[] = [
    'Pakistan Studies',
    'English',
    'General Knowledge',
    'Islamiat',
    'Everyday Science',
  ];

  for (const s of defaults) {
    if (!subjects.includes(s)) subjects.push(s);
    if (subjects.length >= 4) break;
  }

  return subjects.slice(0, 4);
}

export function buildAutoSyllabusForJob(job: LiveOfficialJob): PostSyllabus {
  const meta = inferScaleAndEligibility(job);
  const subjects = inferSubjectsForJob(job);
  const slug = slugifyJobTitle(job.title);

  const units: SyllabusUnit[] = subjects.map((subj, idx) => {
    const weight = idx === 0 ? 30 : idx === 1 ? 30 : 20;
    return {
      id: `auto_${slug}_u${idx + 1}`,
      title: subj,
      weightagePercent: weight,
      topics: [
        `${subj} core concepts tailored for ${job.department}`,
        `Previous screening test patterns & high-yield objective MCQs`,
        `Key dates, definitions, rules & analytical problem solving`,
      ],
      studyMaterial: {
        summary: `Auto-generated preparation unit for ${job.title} (${job.department}). Covers essential ${subj} concepts frequently tested by ${job.officialSourceName} and Pakistani competitive commissions.`,
        keyPoints: [
          `Official Announcement: ${job.title} (${job.deadlineLabel})`,
          `Focus Subject: ${subj} (${weight}% recommended paper weightage)`,
          `Target Source: ${job.officialSourceName} — verify final advertisement PDF before applying.`,
        ],
      },
    };
  });

  return {
    id: `auto-${slug}`,
    orgId: job.targetOrgId,
    orgName: job.department,
    region: job.region,
    category:
      job.sector === 'Defence'
        ? 'defence'
        : job.sector === 'Police'
        ? 'police'
        : job.sector === 'PSC'
        ? 'psc'
        : job.sector === 'Teaching'
        ? 'teaching'
        : job.sector === 'Testing'
        ? 'testing'
        : 'other_govt',
    title: job.title,
    bpsOrRank: meta.bpsOrRank,
    eligibility: meta.eligibility,
    totalMarks: meta.totalMarks,
    durationMinutes: meta.durationMinutes,
    passingCriteria: meta.passingCriteria,
    units,
    urduSummary: `${job.title} (${job.department}) کی تیاری کا خودکار نصاب اور 100 نمبر کا پریکٹس ٹیسٹ۔ آخری تاریخ (${job.deadlineLabel}) کی تصدیق سرکاری ویب سائٹ ${job.officialSourceName} سے ضرور کریں۔`,
  };
}

export function buildAutoTestForJob(
  job: LiveOfficialJob,
  seed?: number
): {
  title: string;
  category: string;
  questions: MCQ[];
  durationMinutes: number;
} {
  const subjects = inferSubjectsForJob(job);
  const effectiveSeed = seed ?? Date.now() + Math.floor(Math.random() * 50000);
  const questions = getPracticeQuestionsBySubjects(subjects, 100, effectiveSeed);
  const meta = inferScaleAndEligibility(job);

  return {
    title: `Auto Mock Test: ${job.title}`,
    category: `${job.department} (${job.region})`,
    questions,
    durationMinutes: meta.durationMinutes,
  };
}
