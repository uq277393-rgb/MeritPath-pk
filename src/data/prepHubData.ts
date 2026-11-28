import { PracticeSubject } from './mcqBank5000';

export interface CurrentAffairsItem {
  id: string;
  scope: 'Pakistan' | 'AJK' | 'World';
  dateLabel: string;
  headline: string;
  keyFact: string;
  examRelevance: string;
}

export interface VocabFlashcardItem {
  id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  urduMeaning: string;
  synonym: string;
  antonym: string;
  example: string;
}

export interface PhysicalStandardRow {
  force: string;
  cadre: string;
  height: string;
  chest: string;
  running: string;
  strengthTests: string;
}

export interface InterviewQaItem {
  id: string;
  category: 'ISSB / Forces' | 'PSC / Civil Service' | 'Police';
  question: string;
  guidance: string;
}

export interface PastPaperArchiveItem {
  id: string;
  title: string;
  department: string;
  region: 'Pakistan' | 'AJK';
  year: string;
  totalMarks: number;
  durationMinutes: number;
  subjects: PracticeSubject[];
  repeatedTopics: string[];
  notes: string;
}

export const CURRENT_AFFAIRS_ITEMS: CurrentAffairsItem[] = [
  {
    id: 'ca-1',
    scope: 'Pakistan',
    dateLabel: 'Nov 2026',
    headline: '26th Constitutional Amendment & Judicial Reforms Overview',
    keyFact:
      'Passed in October 2024, introducing Constitutional Benches in the Supreme Court and High Courts, and fixing the Chief Justice of Pakistan tenure at 3 years.',
    examRelevance: 'FPSC, PPSC, AJKPSC CSS/PMS Screening & Inspector Tests',
  },
  {
    id: 'ca-2',
    scope: 'Pakistan',
    dateLabel: 'Nov 2026',
    headline: 'CPEC Phase-II: Five New Economic Corridors',
    keyFact:
      'CPEC Phase-II prioritizes Growth, Livelihood, Innovation, Green Energy, and Openness corridors alongside ML-1 railway modernization and Gwadar Port connectivity.',
    examRelevance: 'Pakistan Studies & Current Affairs (All PSC & Testing Services)',
  },
  {
    id: 'ca-3',
    scope: 'AJK',
    dateLabel: 'Nov 2026',
    headline: 'AJK Administrative Structure: 3 Divisions & 10 Districts',
    keyFact:
      'Azad Jammu & Kashmir comprises Muzaffarabad, Mirpur, and Poonch divisions with 10 districts (including Neelum, Hattian Bala, Haveli, Sudhnoti, Bhimber, Kotli, Bagh).',
    examRelevance: 'AJKPSC Assistant Commissioner, Section Officer, AJK Police & NTS AJK',
  },
  {
    id: 'ca-4',
    scope: 'AJK',
    dateLabel: 'Nov 2026',
    headline: 'Neelum Valley & Hydropower Potential in Azad Kashmir',
    keyFact:
      'The 969 MW Neelum-Jhelum Hydropower Project and Kohala / Mangla infrastructure remain central to Pakistan and AJK renewable energy supply.',
    examRelevance: 'AJKPSC GK, WAPDA & Engineering Department Screening',
  },
  {
    id: 'ca-5',
    scope: 'Pakistan',
    dateLabel: 'Nov 2026',
    headline: 'SIFC (Special Investment Facilitation Council) Priority Sectors',
    keyFact:
      'SIFC focuses on four core sectors: Defence, Agriculture, Mines & Minerals (Reko Diq), and Information Technology & Telecom.',
    examRelevance: 'FPSC Assistant Director, FIA & State Bank / Banking Tests',
  },
  {
    id: 'ca-6',
    scope: 'World',
    dateLabel: 'Nov 2026',
    headline: 'SCO (Shanghai Cooperation Organisation) & Pakistan Diplomacy',
    keyFact:
      'SCO headquarters is in Beijing (China), with Pakistan joining as a full member in 2017 alongside India; Regional Anti-Terrorist Structure (RATS) sits in Tashkent.',
    examRelevance: 'International Organizations & World GK (FPSC / PPSC / NTS)',
  },
  {
    id: 'ca-7',
    scope: 'World',
    dateLabel: 'Nov 2026',
    headline: 'BRICS+ Expansion & Global South Trade Initiatives',
    keyFact:
      'BRICS expanded beyond Brazil, Russia, India, China, South Africa to include Egypt, Ethiopia, Iran, UAE, and Indonesia as member states.',
    examRelevance: 'World Current Affairs & Everyday GK',
  },
  {
    id: 'ca-8',
    scope: 'Pakistan',
    dateLabel: 'Nov 2026',
    headline: 'Digital Pakistan & E-Governance Milestones',
    keyFact:
      'National Telecom & IT initiatives prioritize Raast instant digital payments (SBP), NADRA Pak-ID biometric verification, and e-Rozgaar freelancer hubs.',
    examRelevance: 'Technical Trade, Clerk, Computer Operator & Teaching IT Tests',
  },
];

export const VOCAB_FLASHCARDS: VocabFlashcardItem[] = [
  {
    id: 'voc-1',
    word: 'Pragmatic',
    partOfSpeech: 'Adjective',
    meaning: 'Dealing with things sensibly and realistically rather than theoretically.',
    urduMeaning: 'عملی / حقیقت پسندانہ',
    synonym: 'Practical, Realistic',
    antonym: 'Idealistic, Impractical',
    example: 'The commission took a pragmatic approach to modernize testing centers.',
  },
  {
    id: 'voc-2',
    word: 'Meticulous',
    partOfSpeech: 'Adjective',
    meaning: 'Showing great attention to detail; very careful and precise.',
    urduMeaning: 'نہایت باریک بین / محتاط',
    synonym: 'Careful, Thorough',
    antonym: 'Careless, Negligent',
    example: 'Meticulous revision of past papers improves accuracy above 80%.',
  },
  {
    id: 'voc-3',
    word: 'Ephemeral',
    partOfSpeech: 'Adjective',
    meaning: 'Lasting for a very short period of time.',
    urduMeaning: 'عارضی / چند روزہ',
    synonym: 'Transient, Fleeting',
    antonym: 'Permanent, Enduring',
    example: 'Fame without discipline is often ephemeral.',
  },
  {
    id: 'voc-4',
    word: 'Mitigate',
    partOfSpeech: 'Verb',
    meaning: 'To make less severe, harmful, or painful.',
    urduMeaning: 'شدت کم کرنا',
    synonym: 'Alleviate, Reduce',
    antonym: 'Aggravate, Worsen',
    example: 'Timed mock tests help mitigate exam-day anxiety.',
  },
  {
    id: 'voc-5',
    word: 'Resilient',
    partOfSpeech: 'Adjective',
    meaning: 'Able to recover quickly from difficulties or setbacks.',
    urduMeaning: 'حوصلہ مند / ثابت قدم',
    synonym: 'Tough, Adaptable',
    antonym: 'Fragile, Weak',
    example: 'Resilient candidates treat a failed attempt as feedback to try again.',
  },
  {
    id: 'voc-6',
    word: 'Ambiguous',
    partOfSpeech: 'Adjective',
    meaning: 'Open to more than one interpretation; not clear or decided.',
    urduMeaning: 'مبہم / غیر واضح',
    synonym: 'Vague, Unclear',
    antonym: 'Explicit, Clear',
    example: 'Avoid ambiguous statements during your ISSB psychological interview.',
  },
  {
    id: 'voc-7',
    word: 'Ubiquitous',
    partOfSpeech: 'Adjective',
    meaning: 'Present, appearing, or found everywhere.',
    urduMeaning: 'ہر جگہ موجود',
    synonym: 'Omnipresent, Universal',
    antonym: 'Rare, Scarce',
    example: 'Smartphones have made digital flashcards ubiquitous among students.',
  },
  {
    id: 'voc-8',
    word: 'Alacrity',
    partOfSpeech: 'Noun',
    meaning: 'Brisk and cheerful readiness.',
    urduMeaning: 'چستی / آمادگی',
    synonym: 'Eagerness, Readiness',
    antonym: 'Reluctance, Apathy',
    example: 'The cadets responded to the morning drill with alacrity.',
  },
  {
    id: 'voc-9',
    word: 'Candor',
    partOfSpeech: 'Noun',
    meaning: 'The quality of being open, honest, and frank in expression.',
    urduMeaning: 'سچائی / بے باک دیانتداری',
    synonym: 'Frankness, Honesty',
    antonym: 'Deceit, Evasion',
    example: 'Interview panels value candor over memorized textbook answers.',
  },
  {
    id: 'voc-10',
    word: 'Benevolent',
    partOfSpeech: 'Adjective',
    meaning: 'Well-meaning and kindly.',
    urduMeaning: 'مہربان / خیر خواہ',
    synonym: 'Compassionate, Generous',
    antonym: 'Malevolent, Cruel',
    example: 'Benevolent leadership builds lasting trust within any unit.',
  },
  {
    id: 'voc-11',
    word: 'Turn a deaf ear (Idiom)',
    partOfSpeech: 'Idiom',
    meaning: 'To refuse to listen to or ignore someone’s request or advice.',
    urduMeaning: 'ان سنی کرنا',
    synonym: 'Ignore, Disregard',
    antonym: 'Heed, Pay attention',
    example: 'Never turn a deaf ear to weak subjects highlighted in your dashboard.',
  },
  {
    id: 'voc-12',
    word: 'Burn the midnight oil (Idiom)',
    partOfSpeech: 'Idiom',
    meaning: 'To study or work late into the night.',
    urduMeaning: 'رات گئے تک محنت کرنا',
    synonym: 'Work tirelessly',
    antonym: 'Loaf, Procrastinate',
    example: 'Thousands of AJKPSC aspirants burn the midnight oil before screening.',
  },
];

export const PHYSICAL_STANDARDS: PhysicalStandardRow[] = [
  {
    force: 'Pakistan Army',
    cadre: 'Soldier (Sipahi) / Clerk / Technical Trade',
    height: '5 ft 6 in (167.5 cm) · Clerk: 5 ft 3 in',
    chest: '31–33 inches (minimum 1.5 in expansion)',
    running: '1.6 km (1 Mile) in 7 min 30 sec – 8 min',
    strengthTests: '15–20 Push-ups, 15–20 Sit-ups, 2–3 Chin-ups, Ditch jump',
  },
  {
    force: 'Pakistan Army',
    cadre: 'PMA Long Course (Captain / Commissioned Officer)',
    height: '5 ft 4 in (162.5 cm)',
    chest: 'Proportional to height & BMI',
    running: '1.6 km (1 Mile) in 8 minutes',
    strengthTests: '15 Push-ups (2 min), 15 Sit-ups (2 min), 3 Chin-ups, 7.4 ft Ditch',
  },
  {
    force: 'Pakistan Navy & PAF',
    cadre: 'Sailor / Marine / Airman / Aero Trade',
    height: '5 ft 4 in – 5 ft 6 in (branch dependent)',
    chest: 'Proportional (minimum 2 in expansion for Marines)',
    running: '1.6 km in 8 min (7 min for Marines)',
    strengthTests: '15 Push-ups, 15 Sit-ups, 3 Chin-ups',
  },
  {
    force: 'AJK & Punjab / KP Police',
    cadre: 'Constable / Lady Constable / ASI',
    height: 'Male: 5 ft 7 in · Female: 5 ft 2 in',
    chest: 'Male: 33–34.5 inches',
    running: 'Male: 1.6 km in 7 min · Female: 1.6 km in 10 min',
    strengthTests: 'Posture check, eyesight 6/6, flat foot & knock-knee clearance',
  },
  {
    force: 'Airports Security Force (ASF)',
    cadre: 'Corporal (BPS-07) & ASI (BPS-11)',
    height: 'Male: 5 ft 6 in (168 cm) · Female: 5 ft 2 in (157 cm)',
    chest: 'Male: 32¾ – 34¾ inches (Min 2 in expansion)',
    running: 'Male: 1 Mile (1.6 km) in 7 min 30 sec · Female: 1 Mile in 10 min',
    strengthTests: 'Male: 22 Push-ups (2 min) & 22 Sit-ups (2 min) · Medical 6/6 vision',
  },
];

export const MEDICAL_CHECKLIST: string[] = [
  'Vision: 6/6 distant vision (with or without permitted glasses limits depending on branch) and zero color blindness (Ishihara test).',
  'Orthopedic: No knock-knees (gap between ankles when knees touch), no flat foot (natural arch present), no bow legs or spinal curvature.',
  'ENT & Hearing: Clean ears without perforated eardrum, clear nasal passages, no stammering or speech defect.',
  'Dental & General: Healthy teeth (at least 14 dental points), normal blood pressure, clean chest X-ray, and BMI within official range.',
  'Surgical / Skin: No varicose veins, hydrocele, hernia, piles, or chronic skin disease.',
];

export const INTERVIEW_QUESTIONS: InterviewQaItem[] = [
  {
    id: 'iq-1',
    category: 'ISSB / Forces',
    question: 'Why do you want to join Pakistan Armed Forces instead of a civilian job?',
    guidance:
      'Focus on disciplined service, leadership responsibility, national defence, and personal suitability rather than salary or memorized clichés.',
  },
  {
    id: 'iq-2',
    category: 'ISSB / Forces',
    question: 'What are your two strongest qualities and two areas you are improving?',
    guidance:
      'Cite real examples (team captaincy, consistency, time management) and show an actionable improvement plan for your weakness (e.g., practicing public speaking).',
  },
  {
    id: 'iq-3',
    category: 'PSC / Civil Service',
    question: 'How would you prioritize public service delivery in a district like Neelum or Muzaffarabad?',
    guidance:
      'Discuss disaster resilience, road & winter connectivity, digital citizen desks, school attendance monitoring, and fair revenue administration.',
  },
  {
    id: 'iq-4',
    category: 'PSC / Civil Service',
    question: 'Explain the key role of the AJK Interim Constitution Act 1974.',
    guidance:
      'Mention the parliamentary setup in Muzaffarabad, President, Prime Minister, AJK Legislative Assembly, and the constitutional link with Pakistan via the AJK Council.',
  },
  {
    id: 'iq-5',
    category: 'Police',
    question: 'What will be your first action when arriving at a traffic accident or dispute scene?',
    guidance:
      'Emphasize securing the scene, arranging urgent medical aid first, preserving evidence/witness contacts, and filing an impartial factual report.',
  },
  {
    id: 'iq-6',
    category: 'ISSB / Forces',
    question: 'Quick Mental Math & GK Rapid-Fire (e.g., 15% of 240, or Capital of Kazakhstan)',
    guidance:
      'Stay calm, breathe, calculate 10% + 5% (24 + 12 = 36), and answer crisply. Never guess wildly if unsure—politely state you will verify.',
  },
  {
    id: 'iq-7',
    category: 'ISSB / Forces',
    question: 'Why do you want to join the Airports Security Force (ASF), and what is its core legal mandate?',
    guidance:
      'Explain that ASF operates under the Airports Security Force Act 1975 to safeguard civil aviation, airports, aircraft, and passengers against unlawful interference, and highlight your discipline and integrity.',
  },
  {
    id: 'iq-8',
    category: 'ISSB / Forces',
    question: 'What immediate steps would an ASF Corporal or ASI take if an unattended suspicious bag is spotted at a terminal gate?',
    guidance:
      'Secure and cordon off the perimeter calmly without creating passenger panic, keep public away, never touch or open the bag, immediately notify the ASF Shift Supervisor / Bomb Disposal Unit, and follow ICAO aviation security SOPs.',
  },
];

export const PAST_PAPERS_ARCHIVE: PastPaperArchiveItem[] = [
  {
    id: 'pp-fpsc-16',
    title: 'FPSC Assistant Director / Inspector Screening Past Paper',
    department: 'Federal Public Service Commission (FPSC)',
    region: 'Pakistan',
    year: '2024–2025 Solved Pattern',
    totalMarks: 100,
    durationMinutes: 100,
    subjects: ['English', 'Pakistan Studies', 'General Knowledge', 'Mathematics & IQ'],
    repeatedTopics: [
      '20 Marks English Grammar, Prepositions & Vocabulary',
      'Constitutional Milestones (1956, 1962, 1973, 18th & 26th Amendments)',
      'Basic Arithmetic Ratios, Percentages & Age Problems',
      'UN Agencies, OIC, SCO & World Geography',
    ],
    notes: 'Negative marking does not apply in standard FPSC Batch-wise MCQs screening tests.',
  },
  {
    id: 'pp-ajkpsc-17',
    title: 'AJKPSC Assistant Commissioner / Section Officer Screening Paper',
    department: 'Azad Jammu & Kashmir PSC (AJKPSC)',
    region: 'AJK',
    year: '2024–2025 Pattern',
    totalMarks: 100,
    durationMinutes: 90,
    subjects: ['AJK & Kashmir Studies', 'Pakistan Studies', 'Islamiat', 'English'],
    repeatedTopics: [
      'AJK Interim Constitution 1974 & AJK Districts / Rivers',
      'Kashmir Freedom Movement & UNCIP Resolutions',
      'Quranic Surahs, Ghazwat & Khulafa-e-Rashideen',
      'Idioms, Synonyms & Active/Passive Voice',
    ],
    notes: 'Strong emphasis on Kashmir History and AJK Geography (typically 15–20% of the paper).',
  },
  {
    id: 'pp-ppsc-onepaper',
    title: 'PPSC One-Paper MCQs (Tehsildar / Sub-Inspector / Assistant)',
    department: 'Punjab Public Service Commission (PPSC)',
    region: 'Pakistan',
    year: '2024–2025 Compiled',
    totalMarks: 100,
    durationMinutes: 90,
    subjects: ['Pakistan Studies', 'General Knowledge', 'Everyday Science', 'Computer Science'],
    repeatedTopics: [
      '0.25 negative marking for each wrong answer',
      'Urdu Adab, Zarb-ul-Amsal & Muhavrat',
      'MS Word, Excel shortcuts & Everyday Science vitamins/diseases',
      'Indus Basin Treaty & Pakistan Geography passes/rivers',
    ],
    notes: 'Watch out for 0.25 negative marking in PPSC one-paper tests—skip completely unknown guesses.',
  },
  {
    id: 'pp-army-soldier',
    title: 'Pakistan Army Sipahi / Clerk & Technical Entry Past Questions',
    department: 'Pakistan Army AS&RC',
    region: 'Pakistan',
    year: '2025–2026 Cycle',
    totalMarks: 100,
    durationMinutes: 60,
    subjects: ['Pakistan Studies', 'Islamiat', 'Mathematics & IQ', 'English'],
    repeatedTopics: [
      'Verbal & Non-Verbal Intelligence Sequences',
      'Basic Arithmetic, Fractions & Speed-Distance',
      'Pakistan Movement 1940–1947 & Nishan-e-Haider recipients',
      'Basic Pillars of Islam & Urdu/English translation',
    ],
    notes: 'Includes Initial Intelligence test followed by Academic MCQs before physical & medical.',
  },
  {
    id: 'pp-ajk-police',
    title: 'AJK & Provincial Police Constable / ASI Written Exam Paper',
    department: 'AJK Police / Punjab Police / NTS',
    region: 'AJK',
    year: '2024–2025 Pattern',
    totalMarks: 100,
    durationMinutes: 90,
    subjects: ['AJK & Kashmir Studies', 'Islamiat', 'Pakistan Studies', 'General Knowledge'],
    repeatedTopics: [
      'Police Ranks Hierarchy & Traffic Signs',
      'Urdu Comprehension & Grammar',
      'Pakistan & AJK Capitals, Mountain Ranges & Dams',
      'Basic Islamiat & Ethics',
    ],
    notes: 'Qualifying physical measurement and running is mandatory prior to written shortlist.',
  },
  {
    id: 'pp-nts-etea-est',
    title: 'NTS / ETEA Teaching Cadre (EST / SST / CT) Past Paper',
    department: 'NTS / ETEA / AJK Education',
    region: 'Pakistan',
    year: '2024–2025 Pattern',
    totalMarks: 100,
    durationMinutes: 90,
    subjects: ['English', 'Mathematics & IQ', 'Everyday Science', 'Computer Science'],
    repeatedTopics: [
      'Pedagogy: Bloom Taxonomy, Formative vs Summative Assessment',
      'General Science (Cells, Solar System, Acids/Bases)',
      'English Comprehension & Tenses',
      'Basic Algebra, Geometry & Percentages',
    ],
    notes: 'Typically 20–25% Pedagogy + 75% Subject & General section.',
  },
  {
    id: 'pp-asf-corporal-asi',
    title: 'ASF Corporal (BPS-07) & ASI (BPS-11) Written Screening Past Paper',
    department: 'Airports Security Force (ASF)',
    region: 'Pakistan',
    year: '2024–2026 Pattern',
    totalMarks: 100,
    durationMinutes: 90,
    subjects: ['English', 'General Knowledge', 'Pakistan Studies', 'Mathematics & IQ'],
    repeatedTopics: [
      'ASF Act 1975, Ministry / Aviation Division & ICAO Aviation Security',
      'English Prepositions, Active/Passive Voice & Vocabulary',
      'Pakistan Airports, Rivers, Constitutional Milestones & Islamiat',
      'Basic Arithmetic Ratios, Speed-Distance & Verbal IQ Series',
    ],
    notes: 'Conducted after passing Physical (1 Mile run, 22 Push-ups & Sit-ups) & Medical screening via joinasf.gov.pk.',
  },
];
