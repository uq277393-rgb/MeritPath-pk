import type {
  ExamCategoryId,
  ExamOrganization,
  LatestUpdateItem,
  ParagraphLesson,
  PostSyllabus,
} from '../types/exam.ts';

export const EXAM_CATEGORIES: {
  id: ExamCategoryId;
  name: string;
  shortDesc: string;
}[] = [
  {
    id: 'defence',
    name: 'Defence Forces',
    shortDesc: 'Pakistan Army, Navy, PAF, Rangers & Mujahid Force',
  },
  {
    id: 'police',
    name: 'Police',
    shortDesc: 'Federal, Provincial & AJK Police Constable to Inspector',
  },
  {
    id: 'psc',
    name: 'Public Service Commissions',
    shortDesc: 'FPSC, PPSC, KPPSC, SPSC, BPSC & AJKPSC Gazetted Posts',
  },
  {
    id: 'teaching',
    name: 'Teaching Jobs',
    shortDesc: 'PST, EST, SST, Subject Specialists & Lecturers',
  },
  {
    id: 'testing',
    name: 'Testing Services',
    shortDesc: 'NTS, ETEA, OTS, PTS & AJK Testing Cell Assessments',
  },
  {
    id: 'other_govt',
    name: 'Other Govt Departments',
    shortDesc: 'FIA, FBR, NAB, IB, WAPDA, NADRA & AJK Works Dept',
  },
];

export const EXAM_ORGANIZATIONS: ExamOrganization[] = [
  // PAKISTAN — DEFENCE FORCES
  {
    id: 'pak-army',
    name: 'Pakistan Army',
    shortName: 'Pak Army',
    region: 'Pakistan',
    category: 'defence',
    description:
      'Commissioned & Junior Commissioned / Soldier inductions including PMA Long Course, Technical Cadet, Soldier, Clerk, Medical Assistant, and Technical Trade.',
    featuredPosts: ['Soldier', 'Clerk', 'Captain Entry', 'Medical Assistant', 'Technical Trade'],
    postIds: [
      'army-soldier',
      'army-clerk',
      'army-captain-entry',
      'army-medical-assistant',
      'army-technical-trade',
    ],
  },
  {
    id: 'pak-navy',
    name: 'Pakistan Navy & PAF',
    shortName: 'Navy & PAF',
    region: 'Pakistan',
    category: 'defence',
    description:
      'PN Cadet, Marine Sailor, PAF Aero Trades, GD Pilot, and Air Defence Academic & Intelligence written assessments.',
    featuredPosts: ['PN Cadet / Sailor', 'PAF Aero Trade', 'GD Pilot Screening'],
    postIds: ['navy-sailor-cadet', 'paf-aero-trade'],
  },
  {
    id: 'pak-asf',
    name: 'Airports Security Force (ASF)',
    shortName: 'ASF (Pakistan)',
    region: 'Pakistan',
    category: 'defence',
    description:
      'Federal uniformed aviation security force protecting all civil airports across Pakistan. Complete syllabus, physical/medical standards, online apply guidance (joinasf.gov.pk), and 100-MCQ practice tests for Corporal, ASI, Inspector & Ministerial (UDC/LDC).',
    featuredPosts: [
      'Corporal (BPS-07)',
      'Assistant Sub-Inspector — ASI (BPS-11)',
      'Inspector (BPS-16) & UDC / LDC',
    ],
    postIds: ['asf-corporal', 'asf-asi', 'asf-inspector-ministerial'],
  },
  // AJK — DEFENCE FORCES
  {
    id: 'ajk-regiment-mujahid',
    name: 'Azad Kashmir Regiment & Mujahid Force',
    shortName: 'AK Regiment / Mujahid',
    region: 'AJK',
    category: 'defence',
    description:
      'Recruitment for Azad Kashmir Regiment and Mujahid Force centres in Bhimber, Muzaffarabad, Rawalakot, and Mirpur.',
    featuredPosts: ['Sepoy (AK Regiment)', 'Mujahid Force Clerk'],
    postIds: ['ajk-ak-soldier', 'army-clerk'],
  },

  // PAKISTAN — POLICE
  {
    id: 'punjab-kp-police',
    name: 'Punjab, KP, Sindh & ICT Police',
    shortName: 'Provincial & ICT Police',
    region: 'Pakistan',
    category: 'police',
    description:
      'Constable (BPS-07), Lady Constable, Assistant Sub-Inspector (ASI BPS-11), and Sub-Inspector written examinations.',
    featuredPosts: ['Constable (BPS-07)', 'ASI (BPS-11)', 'Traffic Warden'],
    postIds: ['pak-police-constable', 'pak-police-asi'],
  },
  // AJK — POLICE
  {
    id: 'ajk-police',
    name: 'Azad Jammu & Kashmir Police',
    shortName: 'AJK Police',
    region: 'AJK',
    category: 'police',
    description:
      'AJK Police recruitment across Muzaffarabad, Mirpur, and Poonch divisions for Constable, Head Constable, and ASI cadres.',
    featuredPosts: ['AJK Police Constable', 'AJK Police ASI (BPS-11)'],
    postIds: ['ajk-police-constable', 'ajk-police-asi'],
  },

  // PAKISTAN — PUBLIC SERVICE COMMISSIONS
  {
    id: 'fpsc-ppsc',
    name: 'FPSC, PPSC, KPPSC, SPSC & BPSC',
    shortName: 'FPSC & Provincial PSC',
    region: 'Pakistan',
    category: 'psc',
    description:
      'Federal & Provincial competitive exams: CSS MPT Screening, Inspector FIA, Tehsildar, Assistant Director, and PMS general papers.',
    featuredPosts: ['FPSC Inspector / AD (BPS-16/17)', 'PPSC Tehsildar', 'CSS MPT Screening'],
    postIds: ['fpsc-inspector-ad', 'ppsc-tehsildar'],
  },
  // AJK — PUBLIC SERVICE COMMISSION
  {
    id: 'ajkpsc',
    name: 'AJK Public Service Commission (AJKPSC)',
    shortName: 'AJKPSC',
    region: 'AJK',
    category: 'psc',
    description:
      'Competitive Civil Service and Gazetted officer examinations for Azad Jammu & Kashmir Secretariat, Judiciary, and Administration.',
    featuredPosts: ['Assistant Commissioner / Section Officer', 'AJKPSC Lecturer (BPS-17)'],
    postIds: ['ajkpsc-ac-so', 'ajkpsc-lecturer'],
  },

  // PAKISTAN — TEACHING JOBS
  {
    id: 'pak-teaching',
    name: 'FDE, Punjab Educators & KP ESEA',
    shortName: 'Federal & Provincial Teaching',
    region: 'Pakistan',
    category: 'teaching',
    description:
      'Elementary School Teacher (EST), Secondary School Teacher (SST), and Subject Specialist (BPS-17) pedagogy & subject tests.',
    featuredPosts: ['EST / PST General', 'SST Science & Arts'],
    postIds: ['pak-teaching-est', 'pak-teaching-sst'],
  },
  // AJK — TEACHING JOBS
  {
    id: 'ajk-teaching',
    name: 'AJK Elementary & Secondary Education',
    shortName: 'AJK Education Dept',
    region: 'AJK',
    category: 'teaching',
    description:
      'AJK NTS/PSC Teacher recruitment for Junior Teacher (JT), Senior Teacher (ST), and Secondary School Teacher across 10 districts.',
    featuredPosts: ['AJK Junior Teacher (BPS-14)', 'AJK Senior Teacher (BPS-16)'],
    postIds: ['ajk-teaching-jt', 'ajkpsc-lecturer'],
  },

  // PAKISTAN — TESTING SERVICES
  {
    id: 'pak-testing',
    name: 'NTS, ETEA, OTS, PTS & CTS',
    shortName: 'NTS / ETEA / OTS',
    region: 'Pakistan',
    category: 'testing',
    description:
      'Standardized screening tests including NTS NAT, GAT General, ETEA Medical/Engineering/Govt recruitment, and OTS clerical exams.',
    featuredPosts: ['NTS NAT / GAT General', 'ETEA Recruitment Screening'],
    postIds: ['nts-gat-general', 'etea-screening'],
  },
  // AJK — TESTING SERVICES
  {
    id: 'ajk-testing',
    name: 'AJK NTS & State Testing Cell',
    shortName: 'AJK Testing Cell',
    region: 'AJK',
    category: 'testing',
    description:
      'Official state-level screening assessments conducted by NTS AJK and Departmental Testing Committees for BPS-05 to BPS-16 posts.',
    featuredPosts: ['AJK NTS Combined Screening', 'AJK Ministerial Clerk Test'],
    postIds: ['ajk-nts-screening', 'army-clerk'],
  },

  // PAKISTAN — OTHER GOVT DEPARTMENTS & BANKING
  {
    id: 'pak-other-govt',
    name: 'FIA, IB, FBR, WAPDA, Railways & Bank Jobs',
    shortName: 'FIA / IB / WAPDA / Railways / Banks',
    region: 'Pakistan',
    category: 'other_govt',
    description:
      'Federal & semi-government recruitment including FIA, Intelligence Bureau (IB), FBR, WAPDA, Pakistan Railways, NADRA, and State Bank / National Bank Officer Grade exams.',
    featuredPosts: [
      'FIA Constable / UDC',
      'IB Inspector / GD (BPS-11 to 16)',
      'Bank Officer (SBP / NBP OG-II)',
      'WAPDA Junior Engineer / LDC',
      'Pakistan Railways ASI / Clerk',
    ],
    postIds: [
      'fia-udc-constable',
      'fbr-inspector-ir',
      'ib-gd-inspector',
      'bank-officer-og',
      'wapda-junior-engineer-ldc',
      'pak-railways-asi-clerk',
    ],
  },
  // AJK — OTHER GOVT DEPARTMENTS
  {
    id: 'ajk-other-govt',
    name: 'AJK Electricity, Works & Local Govt',
    shortName: 'AJK Civil & Power Dept',
    region: 'AJK',
    category: 'other_govt',
    description:
      'AJK Electricity Department, Communication & Works (C&W), Forest Department, and Board of Revenue recruitment tests.',
    featuredPosts: ['AJK Electricity Meter Reader / LDC', 'AJK Patwari / Revenue Clerk'],
    postIds: ['ajk-electricity-ldc', 'ajk-revenue-clerk'],
  },
];

export const POST_SYLLABI: Record<string, PostSyllabus> = {
  'army-soldier': {
    id: 'army-soldier',
    orgId: 'pak-army',
    orgName: 'Pakistan Army',
    region: 'Pakistan',
    category: 'defence',
    title: 'Soldier (Sepoy — General Duty)',
    bpsOrRank: 'Soldier / Sepoy',
    eligibility: 'Matric (Min 50% Marks), Age 17.5–23 Years, Height 5 ft 6 in',
    totalMarks: 100,
    durationMinutes: 60,
    passingCriteria: '50% Written + Intelligence + Physical Standards',
    units: [
      {
        id: 'u-pak',
        title: 'Pakistan Studies & Geography',
        weightagePercent: 25,
        topics: [
          'Pakistan Movement (1857–1947) & Two-Nation Theory',
          'Quaid-e-Azam & Allama Iqbal key milestones',
          'Rivers, Mountain Ranges (K2, Nanga Parbat), Passes & Borders',
          'Provinces, Capitals & National Symbols of Pakistan',
        ],
        studyMaterial: {
          summary:
            'Covers foundational events from the War of Independence 1857 to the Lahore Resolution 1940 and Independence on 14 August 1947, alongside physical geography of Pakistan.',
          keyPoints: [
            'Lahore Resolution was presented on 23 March 1940 by A.K. Fazlul Huq.',
            'K2 (8,611 m) in the Karakoram range is Pakistan’s highest peak.',
            'Indus River is the longest river of Pakistan (~3,180 km).',
            'Durand Line separates Pakistan and Afghanistan (approx. 2,611 km).',
          ],
        },
      },
      {
        id: 'u-isl',
        title: 'Islamiat & Ethics',
        weightagePercent: 25,
        topics: [
          'Five Pillars of Islam & Articles of Faith',
          'Makki & Madni Surahs, Ghazwat (Badr, Uhud, Khandaq)',
          'Khulafa-e-Rashideen administration and major battles',
          'Basic Quranic & Hadith general knowledge',
        ],
        studyMaterial: {
          summary:
            'Focuses on essential Islamic beliefs, Seerat-un-Nabi (PBUH), major Ghazwat dates in Hijri calendar, and Quranic facts frequently tested in Army Selection Centres.',
          keyPoints: [
            'Battle of Badr took place in 2 Hijri (624 CE) with 313 Muslims.',
            'Total Surahs in the Holy Quran: 114 (86 Makki, 28 Madni).',
            'First Caliph of Islam: Hazrat Abu Bakr Siddique (RA).',
            'Zakat became obligatory in 2 Hijri.',
          ],
        },
      },
      {
        id: 'u-eng-math',
        title: 'Basic English & Matric Mathematics',
        weightagePercent: 25,
        topics: [
          'Parts of Speech, Articles, Prepositions & Active/Passive',
          'Synonyms, Antonyms & Correct Sentence Structure',
          'Percentage, Ratio & Proportion, Averages',
          'Basic Algebra, Area & Perimeter',
        ],
        studyMaterial: {
          summary:
            'Tests Matric-level English grammar accuracy and rapid arithmetic calculations required for field duties.',
          keyPoints: [
            'Percentage formula: (Part / Whole) × 100.',
            'Use "an" before vowel sounds (e.g., an honest officer, an M.A.).',
            'Area of rectangle = length × width; Sum of triangle angles = 180°.',
          ],
        },
      },
      {
        id: 'u-intel',
        title: 'Verbal & Non-Verbal Intelligence',
        weightagePercent: 25,
        topics: [
          'Number & Alphabetical Series',
          'Analogies & Odd-One-Out classification',
          'Direction Sense & Coding-Decoding',
          'Matrix & Mirror Image pattern recognition',
        ],
        studyMaterial: {
          summary:
            'Army Selection Centres evaluate logical speed using 84 verbal and 64 non-verbal timed MCQs before the academic paper.',
          keyPoints: [
            'Check difference, ratio, or alternating squares/cubes in number series.',
            'Remember North-East-South-West clockwise rotation for direction questions.',
            'Eliminate choices systematically in odd-one-out problems.',
          ],
        },
      },
    ],
  },

  'army-clerk': {
    id: 'army-clerk',
    orgId: 'pak-army',
    orgName: 'Pakistan Army',
    region: 'Pakistan',
    category: 'defence',
    title: 'Clerk (LDC / UDC — Army Clerical Cadre)',
    bpsOrRank: 'Havildar / Naik Clerk',
    eligibility: 'Intermediate (FA/FSc/ICS Min C-Grade), Typing 30 WPM',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '60% Written + Typing & MS Office Practical',
    units: [
      {
        id: 'u-eng',
        title: 'English Grammar, Précis & Official Correspondence',
        weightagePercent: 30,
        topics: [
          'Tenses, Direct/Indirect Narration & Conditional Sentences',
          'Official Memo, Application & Office Drafting conventions',
          'Vocabulary, Idioms & Prepositional Verbs',
        ],
        studyMaterial: {
          summary:
            'Army Clerks handle official correspondence, service dossiers, and unit orders. Precision in grammar and formal phrasing carries the highest marks.',
          keyPoints: [
            'Conditional Type 3: If + Past Perfect, would have + Past Participle.',
            '"Comply with", "abide by", "concur in/with" are standard official prepositions.',
            'Subject-verb agreement follows the head noun before prepositional phrases.',
          ],
        },
      },
      {
        id: 'u-comp',
        title: 'Computer Science, MS Office & Typing',
        weightagePercent: 30,
        topics: [
          'MS Word, Excel Formulas (SUM, AVERAGE, IF, VLOOKUP) & PowerPoint',
          'Windows Shortcuts (Ctrl+C, Ctrl+Shift+N, Alt+Tab)',
          'Hardware, RAM/ROM, Networking & Cyber Hygiene',
        ],
        studyMaterial: {
          summary:
            'Covers daily clerical computer proficiency, Excel spreadsheet logic, and keyboard shortcuts tested in both MCQ and practical phases.',
          keyPoints: [
            'Ctrl + H opens Find and Replace in MS Word.',
            'In MS Excel, every formula begins with an equals (=) sign.',
            '1 Kilobyte (KB) = 1,024 Bytes; RAM is volatile primary memory.',
          ],
        },
      },
      {
        id: 'u-pak-gk',
        title: 'Pakistan Affairs & General Knowledge',
        weightagePercent: 20,
        topics: [
          'Constitution of Pakistan 1973 (Key Articles)',
          'Administrative divisions, Capitals & Current Federal Cabinet',
          'International Organizations (UN, OIC, SCO, SAARC)',
        ],
        studyMaterial: {
          summary:
            'Essential national and international administrative facts required for office documentation.',
          keyPoints: [
            'Constitution of 1973 was enforced on 14 August 1973.',
            'UN Headquarters is in New York; OIC Headquarters is in Jeddah.',
            'Pakistan joined the UN on 30 September 1947.',
          ],
        },
      },
      {
        id: 'u-math',
        title: 'Arithmetic & Accounts Basics',
        weightagePercent: 20,
        topics: [
          'Pay & Allowance percentages, Profit/Loss & Simple Interest',
          'Time & Work, Speed-Distance-Time',
          'Mean, Median & Data Tabulation',
        ],
        studyMaterial: {
          summary:
            'Focuses on fast numerical accuracy for pay rolls, ration accounting, and ledger verification.',
          keyPoints: [
            'Simple Interest = (Principal × Rate × Time) / 100.',
            'Speed = Distance / Time; 1 km/h = 5/18 m/s.',
          ],
        },
      },
    ],
  },

  'army-captain-entry': {
    id: 'army-captain-entry',
    orgId: 'pak-army',
    orgName: 'Pakistan Army',
    region: 'Pakistan',
    category: 'defence',
    title: 'Captain Entry (PMA Long Course / DSSC / TCC)',
    bpsOrRank: 'Commissioned Officer (BPS-17 Equivalent)',
    eligibility: 'FA/FSc (60%) for PMA LC or BS/BE/MBBS for Direct Short Service',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: 'ASRC Initial Academic & Intelligence + ISSB Selection',
    units: [
      {
        id: 'u-intel',
        title: 'Officer Intelligence (Verbal & Non-Verbal)',
        weightagePercent: 25,
        topics: [
          'Complex Alphabet/Number Patterns & Logical Deductions',
          'Spatial Rotation, Sequence Matrices & Embedded Figures',
          'Time-pressured Mental Agility Drills (30 mins / 84 MCQs)',
        ],
        studyMaterial: {
          summary:
            'Every officer candidate at ASRC must pass both Verbal and Non-Verbal Intelligence modules before unlocking the Academic test.',
          keyPoints: [
            'Aim for < 20 seconds per verbal question to reserve time for multi-step coding.',
            'Track rotation direction (45°/90° CW/CCW) and shading alternation in non-verbal grids.',
          ],
        },
      },
      {
        id: 'u-pak',
        title: 'Pakistan Studies, Constitutional History & Defence GK',
        weightagePercent: 25,
        topics: [
          '1906 Simla Deputation to 1973 Constitution',
          'Pak-China CPEC, Kashmir Issue & Regional Geopolitics',
          'Pakistan Armed Forces Ranks, Nishan-e-Haider & Strategic Geography',
        ],
        studyMaterial: {
          summary:
            'Officer academic tests emphasize analytical Pakistan history, Kashmir history, and defence leadership milestones.',
          keyPoints: [
            '11 military heroes have received Nishan-e-Haider (Capt. Muhammad Sarwar was first, 1948).',
            'Major Aziz Bhatti Shaheed received Nishan-e-Haider in the 1965 War (Barki sector).',
            'UN Security Council Resolution 47 (1948) called for a plebiscite in Jammu & Kashmir.',
          ],
        },
      },
      {
        id: 'u-eng',
        title: 'Academic English & Comprehension',
        weightagePercent: 25,
        topics: [
          'Advanced Grammar, Prepositions & Error Spotting',
          'Contextual Vocabulary & Idiomatic Expressions',
          'Paragraph Inference & Précis Logic',
        ],
        studyMaterial: {
          summary:
            'Evaluates officer-level clarity of expression and reading precision required for ISSB and PMA Kakul.',
          keyPoints: [
            'Distinguish "affect" (verb) vs "effect" (noun/verb to bring about).',
            'Check parallel structure in compound clauses.',
          ],
        },
      },
      {
        id: 'u-math-isl',
        title: 'Intermediate Math, Physics & Islamiat',
        weightagePercent: 25,
        topics: [
          'Trigonometry, Logarithms, Quadratic Equations & Matrices',
          'Laws of Motion, Vectors & Energy Fundamentals',
          'Islamic Jurisprudence, Quranic Milestones & Seerah',
        ],
        studyMaterial: {
          summary:
            'Academic test section tailored for PMA Long Course & Technical Cadet Course candidates.',
          keyPoints: [
            'sin²θ + cos²θ = 1; log₁₀(100) = 2.',
            'Determinant of 2×2 matrix [[a,b],[c,d]] is ad − bc.',
            'Treaty of Hudaybiyyah took place in 6 Hijri.',
          ],
        },
      },
    ],
  },

  'army-medical-assistant': {
    id: 'army-medical-assistant',
    orgId: 'pak-army',
    orgName: 'Pakistan Army',
    region: 'Pakistan',
    category: 'defence',
    title: 'Medical Assistant (Army Medical Corps — AMC)',
    bpsOrRank: 'Sepoy / Nursing Assistant (AMC)',
    eligibility: 'Matric Science (Biology, Chemistry, Physics) Min 55%',
    totalMarks: 100,
    durationMinutes: 60,
    passingCriteria: '55% Written + Biology/First-Aid Screening',
    units: [
      {
        id: 'u-bio',
        title: 'Human Biology, Anatomy & First Aid',
        weightagePercent: 40,
        topics: [
          'Human Circulatory, Respiratory & Nervous Systems',
          'Blood Groups (ABO, Rh factor), Hemoglobin & Immunity',
          'Vitamins, Deficiency Diseases & Field First Aid',
        ],
        studyMaterial: {
          summary:
            'Army Medical Corps (AMC) candidates are evaluated heavily on Matric Biology, human physiology, blood compatibility, and emergency first aid.',
          keyPoints: [
            'Universal Blood Donor: O Negative; Universal Recipient: AB Positive.',
            'Normal human body temperature: 37°C (98.6°F); Normal BP: 120/80 mmHg.',
            'Vitamin D deficiency causes Rickets; Vitamin C deficiency causes Scurvy.',
          ],
        },
      },
      {
        id: 'u-chem-phy',
        title: 'Everyday Chemistry & Physics',
        weightagePercent: 25,
        topics: [
          'pH Scale, Acids/Bases & Common Medical Compounds',
          'Units of Measurement (SI Units), Heat & Optics',
        ],
        studyMaterial: {
          summary:
            'Tests foundational science laws relevant to sterilization, pharmaceuticals, and clinical instruments.',
          keyPoints: [
            'Neutral pH is 7.0; human blood pH is slightly alkaline (7.35–7.45).',
            'SI unit of Force is Newton; SI unit of Energy is Joule.',
          ],
        },
      },
      {
        id: 'u-eng',
        title: 'English & Medical Terminology',
        weightagePercent: 15,
        topics: [
          'Medical Prefixes/Suffixes (-itis, -ectomy, cardio-, neuro-)',
          'Grammar, Spellings & Comprehension',
        ],
        studyMaterial: {
          summary:
            'Accurate reading of prescriptions, patient charts, and military medical directives.',
          keyPoints: [
            'Prefix "hemo-" relates to blood; suffix "-itis" means inflammation.',
            'Correct spelling: "Pneumonia", "Hemorrhage", "Diarrhea".',
          ],
        },
      },
      {
        id: 'u-pak-isl',
        title: 'Pakistan Studies & Islamiat',
        weightagePercent: 20,
        topics: [
          'Key dates of Pakistan Movement & Geography',
          'Pillars of Islam & Islamic Medical Ethics',
        ],
        studyMaterial: {
          summary: 'Core national and ethical knowledge included in all AMC induction exams.',
          keyPoints: [
            'Pakistan’s national flower is Jasmine; national animal is Markhor.',
            'Saving one human life is equated in the Quran to saving all of humanity (Surah Al-Maidah 5:32).',
          ],
        },
      },
    ],
  },

  'army-technical-trade': {
    id: 'army-technical-trade',
    orgId: 'pak-army',
    orgName: 'Pakistan Army',
    region: 'Pakistan',
    category: 'defence',
    title: 'Technical Trade (EME, Signals & Aviation Tech)',
    bpsOrRank: 'Technician / Craftsman (BPS-07 to 11)',
    eligibility: 'Matric Science or DAE (Electrical / Mechanical / Electronics)',
    totalMarks: 100,
    durationMinutes: 75,
    passingCriteria: '55% Written + Trade Aptitude Test',
    units: [
      {
        id: 'u-phy-elec',
        title: 'Applied Physics, Electricity & Electronics',
        weightagePercent: 35,
        topics: [
          'Ohm’s Law, Series/Parallel Circuits, Transformers & AC/DC',
          'Mechanics: Work, Power, Torque & Simple Machines',
          'Semiconductors, Diodes & Radio Wave Propagation',
        ],
        studyMaterial: {
          summary:
            'EME and Corps of Signals trades require strong command over circuit calculations, mechanical advantage, and communication physics.',
          keyPoints: [
            'Ohm’s Law: V = I × R; Electrical Power: P = V × I (Watts).',
            'In Pakistan, standard domestic AC frequency is 50 Hz at 220V.',
            'Step-up transformer increases voltage and decreases current proportionally.',
          ],
        },
      },
      {
        id: 'u-math',
        title: 'Technical Mathematics & Geometry',
        weightagePercent: 25,
        topics: [
          'Simultaneous Equations, Ratios & Mensuration (Cylinders/Circles)',
          'Right-Angle Trigonometry & Unit Conversions',
        ],
        studyMaterial: {
          summary: 'Essential workshop calculations for tolerances, gear ratios, and power metrics.',
          keyPoints: [
            'Circumference of circle = 2πr; Area = πr².',
            'Pythagoras Theorem: a² + b² = c².',
          ],
        },
      },
      {
        id: 'u-comp',
        title: 'Digital Systems & Computing Basics',
        weightagePercent: 20,
        topics: [
          'Binary/Decimal Conversions, Logic Gates (AND, OR, NOT)',
          'Network Topologies, IP Addressing & Hardware Diagnostics',
        ],
        studyMaterial: {
          summary: 'Signals and modern EME systems rely on digital telemetry and binary logic.',
          keyPoints: [
            'Binary 1010 equals Decimal 10.',
            'AND gate outputs 1 only when all inputs are 1.',
          ],
        },
      },
      {
        id: 'u-eng-pak',
        title: 'Technical English & Pakistan Affairs',
        weightagePercent: 20,
        topics: [
          'Workshop Manual Comprehension & Prepositions',
          'Pakistan Industrial & Energy Projects',
        ],
        studyMaterial: {
          summary: 'Understanding technical manuals and national infrastructure milestones.',
          keyPoints: [
            'Tarbela Dam (on Indus River) is Pakistan’s largest earth-filled hydroelectric dam.',
            'Mangla Dam is located on the Jhelum River in Mirpur, AJK.',
          ],
        },
      },
    ],
  },

  // AJK REGIMENT SOLDIER
  'ajk-ak-soldier': {
    id: 'ajk-ak-soldier',
    orgId: 'ajk-regiment-mujahid',
    orgName: 'Azad Kashmir Regiment & Mujahid Force',
    region: 'AJK',
    category: 'defence',
    title: 'Sepoy (Azad Kashmir Regiment & Mujahid Force)',
    bpsOrRank: 'Sepoy / Mujahid',
    eligibility: 'Matric (50% Marks), State Subject / Domicile of AJK',
    totalMarks: 100,
    durationMinutes: 60,
    passingCriteria: '50% Written + Intelligence + Physical Fitness',
    units: [
      {
        id: 'u-ajk-pak',
        title: 'AJK History, Geography & Pakistan Studies',
        weightagePercent: 35,
        topics: [
          '24 October 1947 Liberation & Founding of Azad Jammu & Kashmir',
          'AJK 10 Districts, Rivers (Neelum, Jhelum, Poonch) & Line of Control',
          'Pakistan Movement & Constitution 1973',
        ],
        studyMaterial: {
          summary:
            'Focuses on Azad Kashmir’s liberation heritage, the 10 administrative districts, and Pakistan’s national geography.',
          keyPoints: [
            'Azad Kashmir Government was established on 24 October 1947 with Sardar Ibrahim Khan as first President.',
            'Muzaffarabad is the capital of AJK; Neelum River joins Jhelum River at Domel.',
            'AJK has 3 divisions (Muzaffarabad, Mirpur, Poonch) and 10 districts.',
          ],
        },
      },
      {
        id: 'u-isl',
        title: 'Islamiat & Seerah',
        weightagePercent: 25,
        topics: ['Pillars of Islam', 'Ghazwat & Khulafa-e-Rashideen'],
        studyMaterial: {
          summary: 'Core Islamic knowledge tested across all defence inductions.',
          keyPoints: [
            'Treaty of Hudaybiyyah was signed in 6 AH.',
            'Hazrat Khalid bin Walid (RA) was titled Saifullah (Sword of Allah).',
          ],
        },
      },
      {
        id: 'u-eng-math',
        title: 'Basic English & Arithmetic',
        weightagePercent: 20,
        topics: ['Grammar, Prepositions, Percentages & Averages'],
        studyMaterial: {
          summary: 'Matric-level comprehension and numerical accuracy.',
          keyPoints: ['Average = Sum of observations / Number of observations.'],
        },
      },
      {
        id: 'u-intel',
        title: 'Verbal & Non-Verbal Intelligence',
        weightagePercent: 20,
        topics: ['Series, Analogies, Coding-Decoding'],
        studyMaterial: {
          summary: 'Standard ASRC timed reasoning drills.',
          keyPoints: ['Look for prime numbers, squares, and alternating patterns.'],
        },
      },
    ],
  },

  // PAK NAVY & PAF
  'navy-sailor-cadet': {
    id: 'navy-sailor-cadet',
    orgId: 'pak-navy',
    orgName: 'Pakistan Navy & PAF',
    region: 'Pakistan',
    category: 'defence',
    title: 'Pakistan Navy Sailor / PN Cadet',
    bpsOrRank: 'Marine / Technical Sailor / Cadet',
    eligibility: 'Matric / FSc Science (60% Marks)',
    totalMarks: 100,
    durationMinutes: 60,
    passingCriteria: '60% E-Testing Academic + Intelligence',
    units: [
      {
        id: 'u-phy-math',
        title: 'Physics & Mathematics',
        weightagePercent: 45,
        topics: ['Buoyancy, Archimedes Principle, Optics & Waves', 'Trigonometry, Algebra & Vectors'],
        studyMaterial: {
          summary: 'Naval e-tests focus on fluid mechanics, navigation geometry, and electricity.',
          keyPoints: [
            'Archimedes Principle explains buoyant force equal to weight of displaced fluid.',
            '1 Nautical Mile ≈ 1.852 km.',
          ],
        },
      },
      {
        id: 'u-eng-gk',
        title: 'English & Maritime GK',
        weightagePercent: 30,
        topics: ['Grammar, Prepositions, Pakistan Coastal Geography (Gwadar, Ormara, Karachi)'],
        studyMaterial: {
          summary: 'Covers Pakistan’s 1,046 km coastline and Makran ports.',
          keyPoints: ['Gwadar Port sits on the Arabian Sea in Balochistan.'],
        },
      },
      {
        id: 'u-intel',
        title: 'Naval Intelligence Test',
        weightagePercent: 25,
        topics: ['Verbal Series, Spatial Figures'],
        studyMaterial: {
          summary: 'Timed computer-based intelligence assessment.',
          keyPoints: ['Keep steady pace of ~20 seconds per question.'],
        },
      },
    ],
  },

  'paf-aero-trade': {
    id: 'paf-aero-trade',
    orgId: 'pak-navy',
    orgName: 'Pakistan Navy & PAF',
    region: 'Pakistan',
    category: 'defence',
    title: 'PAF Aero Trade & Provos / Sportsman',
    bpsOrRank: 'Airman (Aero Trade)',
    eligibility: 'Matric Science (60% Marks, Physics/Math/English)',
    totalMarks: 100,
    durationMinutes: 60,
    passingCriteria: '60% Computer-Based Test',
    units: [
      {
        id: 'u-phy',
        title: 'Physics & Aerodynamics Basics',
        weightagePercent: 40,
        topics: ['Bernoulli Principle, Kinematics, Electromagnetism'],
        studyMaterial: {
          summary: 'Core Matric/FSc physics concepts governing lift, thrust, and electronics.',
          keyPoints: ['Bernoulli’s principle relates fluid speed inversely to static pressure.'],
        },
      },
      {
        id: 'u-eng',
        title: 'English Comprehension & Grammar',
        weightagePercent: 30,
        topics: ['Tenses, Prepositions, Vocabulary'],
        studyMaterial: {
          summary: 'Aviation orders require unambiguous English comprehension.',
          keyPoints: ['Practice active/passive voice and modal verbs.'],
        },
      },
      {
        id: 'u-math-intel',
        title: 'Mathematics & Intelligence',
        weightagePercent: 30,
        topics: ['Algebra, Geometry, Verbal Reasoning'],
        studyMaterial: {
          summary: 'Speed-based numerical & intelligence drills.',
          keyPoints: ['Verify unit conversions (m/s to km/h) carefully.'],
        },
      },
    ],
  },

  // POLICE — PAKISTAN
  'pak-police-constable': {
    id: 'pak-police-constable',
    orgId: 'punjab-kp-police',
    orgName: 'Punjab, KP, Sindh & ICT Police',
    region: 'Pakistan',
    category: 'police',
    title: 'Police Constable (BPS-07)',
    bpsOrRank: 'BPS-07',
    eligibility: 'Matric (Min 50%), Height 5 ft 7 in (Male) / 5 ft 2 in (Female)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Written + Physical Endurance (1.6 km Run)',
    units: [
      {
        id: 'u-eng-urdu',
        title: 'English & Urdu Comprehension',
        weightagePercent: 30,
        topics: ['English Grammar, Translation, Urdu Muhavarat & Grammar'],
        studyMaterial: {
          summary: 'Covers bilingual report clarity needed for Roznamcha and FIR documentation.',
          keyPoints: ['Practice Urdu to English simple tense translations and common idioms.'],
        },
      },
      {
        id: 'u-pak-isl',
        title: 'Pakistan Studies, Islamiat & Ethics',
        weightagePercent: 35,
        topics: ['Pakistan History, Fundamental Rights, Pillars of Islam'],
        studyMaterial: {
          summary: 'Constitutional citizen rights and ethical policing principles.',
          keyPoints: ['Articles 8–28 of the 1973 Constitution guarantee Fundamental Rights.'],
        },
      },
      {
        id: 'u-gk-math',
        title: 'General Knowledge & Basic Math',
        weightagePercent: 35,
        topics: ['Provincial Geography, Current Affairs, Percentage & Ratios'],
        studyMaterial: {
          summary: 'Everyday awareness and rapid numeric problem solving.',
          keyPoints: ['Know all provincial capitals, IGPs/departments, and major highways (M1, M2, GT Road).'],
        },
      },
    ],
  },

  'pak-police-asi': {
    id: 'pak-police-asi',
    orgId: 'punjab-kp-police',
    orgName: 'Punjab, KP, Sindh & ICT Police',
    region: 'Pakistan',
    category: 'police',
    title: 'Assistant Sub-Inspector (ASI — BPS-11)',
    bpsOrRank: 'BPS-11',
    eligibility: 'BA / BSc / BS (2nd Division)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% PPSC/KPPSC/SPSC Written Test',
    units: [
      {
        id: 'u-law',
        title: 'Police Rules 1934, PPC & CrPC Basics',
        weightagePercent: 30,
        topics: ['FIR Section 154 CrPC, Arrest & Bail Basics, Police Order 2002'],
        studyMaterial: {
          summary: 'Foundational criminal procedure sections tested in ASI & Sub-Inspector exams.',
          keyPoints: [
            'Section 154 CrPC governs recording of First Information Report (FIR) in cognizable offences.',
            'Section 174 CrPC relates to inquest report in unnatural deaths.',
          ],
        },
      },
      {
        id: 'u-eng',
        title: 'English Grammar, Composition & Précis',
        weightagePercent: 25,
        topics: ['Idioms, Pair of Words, Active/Passive, Synonyms'],
        studyMaterial: {
          summary: 'High-accuracy English MCQs modeled on PPSC/FPSC patterns.',
          keyPoints: ['Master commonly confused pairs like "stationary/stationery", "compliment/complement".'],
        },
      },
      {
        id: 'u-gk-pak',
        title: 'Pakistan Affairs, Islamiat & Current Affairs',
        weightagePercent: 30,
        topics: ['Post-1947 History, International Organizations, Current National Events'],
        studyMaterial: {
          summary: 'Comprehensive GK covering Pakistan and regional developments.',
          keyPoints: ['Pakistan became a Republic on 23 March 1956.'],
        },
      },
      {
        id: 'u-comp-math',
        title: 'Computer & Quantitative Reasoning',
        weightagePercent: 15,
        topics: ['MS Office, Cybercrime Act PECA Basics, Ratios & Percentages'],
        studyMaterial: {
          summary: 'Digital literacy and analytical math.',
          keyPoints: ['PECA 2016 regulates electronic crimes in Pakistan.'],
        },
      },
    ],
  },

  // POLICE — AJK
  'ajk-police-constable': {
    id: 'ajk-police-constable',
    orgId: 'ajk-police',
    orgName: 'Azad Jammu & Kashmir Police',
    region: 'AJK',
    category: 'police',
    title: 'AJK Police Constable (BPS-07)',
    bpsOrRank: 'BPS-07',
    eligibility: 'Matric, AJK State Subject Class I/II/III',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% NTS/Departmental Written + Physical Test',
    units: [
      {
        id: 'u-ajk',
        title: 'AJK Geography, Districts & Administration',
        weightagePercent: 30,
        topics: ['10 Districts of AJK, Tourist Valleys (Neelum, Leepa, Rawalakot), High Court & Assembly'],
        studyMaterial: {
          summary: 'Essential state-specific knowledge for AJK Police candidates.',
          keyPoints: [
            'AJK Legislative Assembly has 53 seats total.',
            'Banjosa Lake is in Poonch (Rawalakot); Ratti Gali Lake is in Neelum Valley.',
          ],
        },
      },
      {
        id: 'u-eng-urdu',
        title: 'English & Urdu Language',
        weightagePercent: 30,
        topics: ['Basic Grammar, Translation, Comprehension'],
        studyMaterial: {
          summary: 'Clear reporting and bilingual comprehension.',
          keyPoints: ['Focus on prepositions, tenses, and Urdu grammar rules.'],
        },
      },
      {
        id: 'u-isl-gk',
        title: 'Islamiat, Pakistan Studies & Math',
        weightagePercent: 40,
        topics: ['Pillars of Islam, Pakistan Movement, Percentage & Averages'],
        studyMaterial: {
          summary: 'Balanced academic screening syllabus.',
          keyPoints: ['Shimla Agreement was signed in July 1972.'],
        },
      },
    ],
  },

  'ajk-police-asi': {
    id: 'ajk-police-asi',
    orgId: 'ajk-police',
    orgName: 'Azad Jammu & Kashmir Police',
    region: 'AJK',
    category: 'police',
    title: 'AJK Police Assistant Sub-Inspector (ASI — BPS-11)',
    bpsOrRank: 'BPS-11',
    eligibility: 'Bachelor’s Degree (BA/BSc/BS), AJK Domicile',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% AJKPSC / NTS Written Examination',
    units: [
      {
        id: 'u-ajk-law',
        title: 'AJK Interim Constitution 1974 & Criminal Law Basics',
        weightagePercent: 30,
        topics: ['AJK Interim Constitution 1974, APC/CrPC FIR & Investigation Basics'],
        studyMaterial: {
          summary: 'Covers Azad Kashmir constitutional governance and investigative procedure.',
          keyPoints: [
            'AJK Interim Constitution Act 1974 introduced the Parliamentary system in AJK.',
            'AJK Supreme Court is headquartered in Muzaffarabad.',
          ],
        },
      },
      {
        id: 'u-eng',
        title: 'English Composition & Vocabulary',
        weightagePercent: 25,
        topics: ['Synonyms, Antonyms, Idioms, Sentence Correction'],
        studyMaterial: {
          summary: 'Graduate-level English proficiency.',
          keyPoints: ['Verify subject-verb concord and conditional clauses.'],
        },
      },
      {
        id: 'u-gk-isl',
        title: 'General Knowledge, Pakistan & Kashmir Studies, Islamiat',
        weightagePercent: 30,
        topics: ['Kashmir Dispute History, UN Resolutions, World Capitals & Islamiat'],
        studyMaterial: {
          summary: 'High-yield Kashmir, Pakistan, and international GK.',
          keyPoints: ['Treaty of Amritsar was signed on 16 March 1846.'],
        },
      },
      {
        id: 'u-comp-math',
        title: 'Computer & Analytical Reasoning',
        weightagePercent: 15,
        topics: ['MS Office, Data Interpretation, Ratios'],
        studyMaterial: {
          summary: 'Quantitative and computer proficiency.',
          keyPoints: ['1 GB = 1,024 MB.'],
        },
      },
    ],
  },

  // PSC — PAKISTAN
  'fpsc-inspector-ad': {
    id: 'fpsc-inspector-ad',
    orgId: 'fpsc-ppsc',
    orgName: 'FPSC, PPSC, KPPSC, SPSC & BPSC',
    region: 'Pakistan',
    category: 'psc',
    title: 'FPSC Inspector FIA / Assistant Director (BPS-16/17)',
    bpsOrRank: 'BPS-16 / BPS-17',
    eligibility: 'Bachelor’s / Master’s Degree (2nd Division)',
    totalMarks: 100,
    durationMinutes: 100,
    passingCriteria: 'One-Paper MCQ Screening (Min 50% + Top Merit)',
    units: [
      {
        id: 'u-eng',
        title: 'Part I: English (20 Marks)',
        weightagePercent: 20,
        topics: ['Vocabulary, Grammar Usage, Sentence Structuring, Idioms'],
        studyMaterial: {
          summary: 'FPSC Part-I strictly allocates 20 MCQs to advanced English usage.',
          keyPoints: ['Focus on formal prepositions, phrasal verbs, and contextual antonyms.'],
        },
      },
      {
        id: 'u-gk-pak',
        title: 'Part II: Pakistan Affairs, Current Affairs & Everyday Science (40 Marks)',
        weightagePercent: 40,
        topics: ['Constitutional Amendments (18th, 25th), CPEC, Vitamins/Astronomy/Physics, World Bodies'],
        studyMaterial: {
          summary: 'Combines national politics, recent global summits, and Everyday Science.',
          keyPoints: [
            '18th Amendment (2010) devolved major powers to provinces and renamed NWFP to Khyber Pakhtunkhwa.',
            'Light year is a unit of distance, not time.',
          ],
        },
      },
      {
        id: 'u-isl-math',
        title: 'Islamiat, Basic Math & FIA Act 1974 (40 Marks)',
        weightagePercent: 40,
        topics: ['FIA Act 1974 Sections, Quantitative Arithmetic, Islamic History'],
        studyMaterial: {
          summary: 'Departmental Act knowledge paired with FPSC quantitative problem solving.',
          keyPoints: ['FIA was established under the FIA Act 1974 (came into force Jan 1975).'],
        },
      },
    ],
  },

  'ppsc-tehsildar': {
    id: 'ppsc-tehsildar',
    orgId: 'fpsc-ppsc',
    orgName: 'FPSC, PPSC, KPPSC, SPSC & BPSC',
    region: 'Pakistan',
    category: 'psc',
    title: 'PPSC Tehsildar / Naib Tehsildar (BPS-16/14)',
    bpsOrRank: 'BPS-16 / BPS-14',
    eligibility: 'Graduate (BA/BSc/BS)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: 'One-Paper MCQ + Revenue Law Screening',
    units: [
      {
        id: 'u-rev',
        title: 'Land Revenue Act 1967 & Tenancy Basics',
        weightagePercent: 30,
        topics: ['Khasra Girdawari, Jamabandi, Intiqal (Mutation), Hierarchy of Revenue Officers'],
        studyMaterial: {
          summary: 'Core Punjab Land Revenue terminology essential for Tehsildar merit.',
          keyPoints: ['Jamabandi (Record of Rights) is prepared every 4 years.'],
        },
      },
      {
        id: 'u-gk',
        title: 'PPSC General Knowledge & Pakistan Studies',
        weightagePercent: 40,
        topics: ['World Geography, Rivers/Barrages of Punjab, Important Dates'],
        studyMaterial: {
          summary: 'Classic PPSC one-paper GK facts.',
          keyPoints: ['Head Taunsa, Chashma, Sukkur, and Guddu are major barrages on the Indus.'],
        },
      },
      {
        id: 'u-eng-comp',
        title: 'English, Urdu & Computer Science',
        weightagePercent: 30,
        topics: ['MS Excel, Urdu Adab, English Idioms'],
        studyMaterial: {
          summary: 'Multi-disciplinary PPSC finishing marks.',
          keyPoints: ['Allama Iqbal’s Bang-e-Dra was published in 1924.'],
        },
      },
    ],
  },

  // PSC — AJKPSC
  'ajkpsc-ac-so': {
    id: 'ajkpsc-ac-so',
    orgId: 'ajkpsc',
    orgName: 'AJK Public Service Commission (AJKPSC)',
    region: 'AJK',
    category: 'psc',
    title: 'Assistant Commissioner / Section Officer (BPS-17)',
    bpsOrRank: 'BPS-17 (AJK Civil Service)',
    eligibility: 'Bachelor’s Degree (2nd Division), AJK State Subject',
    totalMarks: 100,
    durationMinutes: 100,
    passingCriteria: 'AJKPSC Screening MCQ + Written Competitive Exam',
    units: [
      {
        id: 'u-kashmir',
        title: 'Kashmir History, AJK Constitution & Governance',
        weightagePercent: 30,
        topics: [
          '1846 Treaty of Amritsar to 1947 Liberation Movement',
          'AJK Interim Constitution 1974 & 13th Amendment (2018)',
          'UN Resolutions on Kashmir & Indus Waters Treaty 1960',
        ],
        studyMaterial: {
          summary:
            'High-weightage AJKPSC paper covering constitutional amendments, Kashmir legal status, and AJK governance institutions.',
          keyPoints: [
            '13th Constitutional Amendment (2018) transferred legislative & financial powers from Kashmir Council to AJK Assembly.',
            'Indus Waters Treaty was signed on 19 September 1960 in Karachi.',
            'Mangla Dam Reservoir serves Mirpur District in AJK.',
          ],
        },
      },
      {
        id: 'u-pak-ca',
        title: 'Pakistan Affairs & International Current Affairs',
        weightagePercent: 25,
        topics: ['1973 Constitution, Foreign Policy, Regional Organizations (SCO, OIC, BRICS)'],
        studyMaterial: {
          summary: 'Analytical current affairs and diplomatic milestones.',
          keyPoints: ['Pakistan became a full member of SCO in June 2017.'],
        },
      },
      {
        id: 'u-eng',
        title: 'English Précis, Grammar & Analytical Usage',
        weightagePercent: 25,
        topics: ['Sentence Correction, Idioms, Analogies, Reading Comprehension'],
        studyMaterial: {
          summary: 'Officer-grade English usage for administrative drafting.',
          keyPoints: ['Eliminate redundancy and misplaced modifiers in correction items.'],
        },
      },
      {
        id: 'u-isl-sci',
        title: 'Islamiat & Everyday Science / Quantitative',
        weightagePercent: 20,
        topics: ['Islamic Political Thought, Everyday Science Laws, Data Interpretation'],
        studyMaterial: {
          summary: 'Breadth scoring across Islamiat and Science.',
          keyPoints: ['Charter of Madinah is considered the first written constitution in Islamic history.'],
        },
      },
    ],
  },

  'ajkpsc-lecturer': {
    id: 'ajkpsc-lecturer',
    orgId: 'ajkpsc',
    orgName: 'AJK Public Service Commission (AJKPSC)',
    region: 'AJK',
    category: 'psc',
    title: 'AJKPSC Lecturer (BPS-17 — Colleges Cadre)',
    bpsOrRank: 'BPS-17',
    eligibility: 'Master’s / BS 4-Year (2nd Division) in Relevant Subject',
    totalMarks: 100,
    durationMinutes: 100,
    passingCriteria: '80% Subject Specialization + 20% GK/Pedagogy',
    units: [
      {
        id: 'u-subj',
        title: 'Subject Mastery & Research Methodology',
        weightagePercent: 80,
        topics: ['Core Postgraduate Concepts, Curriculum Theory, Assessment & Research Design'],
        studyMaterial: {
          summary: 'AJKPSC Lecturer exams weigh 80% on core academic discipline mastery.',
          keyPoints: ['Bloom’s Taxonomy orders cognitive skills from Remember to Create.'],
        },
      },
      {
        id: 'u-gk-ped',
        title: 'General Knowledge, Kashmir Studies & Teaching Ethics',
        weightagePercent: 20,
        topics: ['AJK Education Policy, Pakistan Affairs, Classroom Pedagogy'],
        studyMaterial: {
          summary: '20% general assessment testing academic communication and state awareness.',
          keyPoints: ['Formative assessment monitors ongoing learning; summative evaluates end-of-term outcomes.'],
        },
      },
    ],
  },

  // TEACHING JOBS
  'pak-teaching-est': {
    id: 'pak-teaching-est',
    orgId: 'pak-teaching',
    orgName: 'FDE, Punjab Educators & KP ESEA',
    region: 'Pakistan',
    category: 'teaching',
    title: 'Elementary School Teacher (EST / PST — BPS-14)',
    bpsOrRank: 'BPS-14',
    eligibility: 'Bachelor’s / BS + B.Ed (or as notified)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Written Screening (Pedagogy + Core Subjects)',
    units: [
      {
        id: 'u-ped',
        title: 'Pedagogy & Educational Psychology',
        weightagePercent: 30,
        topics: ['Bloom’s Taxonomy, Piaget Stages, Formative vs Summative Assessment, Lesson Planning'],
        studyMaterial: {
          summary: 'Pedagogy carries decisive weightage in every federal and provincial teaching test.',
          keyPoints: [
            'Jean Piaget defined 4 stages: Sensorimotor, Preoperational, Concrete Operational, Formal Operational.',
            'Solo Taxonomy was developed by Biggs and Collis.',
          ],
        },
      },
      {
        id: 'u-eng-math',
        title: 'English & Mathematics Content',
        weightagePercent: 40,
        topics: ['Grammar, Comprehension, Fractions, Algebra & Geometry'],
        studyMaterial: {
          summary: 'School curriculum mastery up to Grade 8–10.',
          keyPoints: ['Prime numbers have exactly two distinct divisors (1 and itself).'],
        },
      },
      {
        id: 'u-sci-gk',
        title: 'General Science, Islamiat & Pakistan Studies',
        weightagePercent: 30,
        topics: ['Photosynthesis, Human Organ Systems, Pakistan History'],
        studyMaterial: {
          summary: 'Integrated general science and national studies.',
          keyPoints: ['Chlorophyll enables plants to convert sunlight into chemical energy.'],
        },
      },
    ],
  },

  'pak-teaching-sst': {
    id: 'pak-teaching-sst',
    orgId: 'pak-teaching',
    orgName: 'FDE, Punjab Educators & KP ESEA',
    region: 'Pakistan',
    category: 'teaching',
    title: 'Secondary School Teacher (SST — BPS-16)',
    bpsOrRank: 'BPS-16',
    eligibility: 'Master’s / BS (16 Years) + B.Ed',
    totalMarks: 100,
    durationMinutes: 100,
    passingCriteria: '50% Subject + Pedagogy Test',
    units: [
      {
        id: 'u-ped',
        title: 'Secondary Curriculum & Classroom Assessment',
        weightagePercent: 25,
        topics: ['Curriculum Design, Item Analysis, Guidance & Counseling'],
        studyMaterial: {
          summary: 'Evaluates secondary-level instructional leadership and testing standards.',
          keyPoints: ['Reliability measures consistency; Validity measures whether a test measures what it claims.'],
        },
      },
      {
        id: 'u-core',
        title: 'Core Secondary Subjects (Science / Humanities)',
        weightagePercent: 55,
        topics: ['Physics, Chemistry, Biology, Mathematics / English & Social Studies'],
        studyMaterial: {
          summary: 'High-school Grade 9–12 conceptual depth.',
          keyPoints: ['Newton’s Second Law: F = ma.'],
        },
      },
      {
        id: 'u-gk',
        title: 'English & Pakistan Affairs',
        weightagePercent: 20,
        topics: ['Academic English, Constitutional Studies'],
        studyMaterial: {
          summary: 'Mandatory general section.',
          keyPoints: ['Article 25-A of the Constitution guarantees free & compulsory education (ages 5–16).'],
        },
      },
    ],
  },

  'ajk-teaching-jt': {
    id: 'ajk-teaching-jt',
    orgId: 'ajk-teaching',
    orgName: 'AJK Elementary & Secondary Education',
    region: 'AJK',
    category: 'teaching',
    title: 'AJK Junior Teacher (JT) & Senior Teacher (ST)',
    bpsOrRank: 'BPS-14 / BPS-16',
    eligibility: 'BA/BSc/BS + B.Ed, AJK State Subject',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% NTS AJK Written Screening',
    units: [
      {
        id: 'u-ped',
        title: 'Teaching Methodology & Educational Foundations',
        weightagePercent: 30,
        topics: ['Teaching Strategies, Classroom Management, Assessment'],
        studyMaterial: {
          summary: 'Pedagogical competency required across AJK Elementary & Secondary Education.',
          keyPoints: ['Inductive method moves from specific examples to general rules.'],
        },
      },
      {
        id: 'u-subj',
        title: 'English, Mathematics & General Science',
        weightagePercent: 50,
        topics: ['Grammar, Arithmetic, Basic Science Concepts'],
        studyMaterial: {
          summary: 'Core school teaching subjects up to Matric.',
          keyPoints: ['Mitochondria is known as the powerhouse of the cell.'],
        },
      },
      {
        id: 'u-ajk-isl',
        title: 'AJK Studies & Islamiat',
        weightagePercent: 20,
        topics: ['AJK Districts, Kashmir History, Pillars of Islam'],
        studyMaterial: {
          summary: 'State-specific cultural and historical awareness.',
          keyPoints: ['University of Azad Jammu & Kashmir (UAJK) was established in 1980 in Muzaffarabad.'],
        },
      },
    ],
  },

  // TESTING SERVICES
  'nts-gat-general': {
    id: 'nts-gat-general',
    orgId: 'pak-testing',
    orgName: 'NTS, ETEA, OTS, PTS & CTS',
    region: 'Pakistan',
    category: 'testing',
    title: 'NTS NAT / GAT General & Recruitment Screening',
    bpsOrRank: 'Standardized Screening (50–100 Scale)',
    eligibility: 'FA/FSc (NAT) or 16-Year Degree (GAT General)',
    totalMarks: 100,
    durationMinutes: 120,
    passingCriteria: '50% Standard Pass (60%+ Competitive)',
    units: [
      {
        id: 'u-verbal',
        title: 'Verbal Reasoning (English)',
        weightagePercent: 35,
        topics: ['Sentence Completion, Analogies, Synonyms/Antonyms, Reading Comprehension'],
        studyMaterial: {
          summary: 'Tests logical vocabulary relationships and contextual reading inference.',
          keyPoints: ['In analogies, identify the exact relationship bridge (cause-effect, part-whole, degree).'],
        },
      },
      {
        id: 'u-quant',
        title: 'Quantitative Reasoning (Mathematics)',
        weightagePercent: 35,
        topics: ['Arithmetic, Word Problems, Geometry, Percentages, Ratios & Algebra'],
        studyMaterial: {
          summary: 'High-speed problem solving without calculators.',
          keyPoints: ['Memorize fraction-to-percentage equivalents (1/8 = 12.5%, 1/6 ≈ 16.67%).'],
        },
      },
      {
        id: 'u-analyt',
        title: 'Analytical Reasoning',
        weightagePercent: 30,
        topics: ['Seating Arrangements, Grouping Puzzles, Conditional Logic'],
        studyMaterial: {
          summary: 'Scenario-based logical deduction games unique to NTS/GAT.',
          keyPoints: ['Draw quick slot/grid diagrams before answering scenario constraints.'],
        },
      },
    ],
  },

  'etea-screening': {
    id: 'etea-screening',
    orgId: 'pak-testing',
    orgName: 'NTS, ETEA, OTS, PTS & CTS',
    region: 'Pakistan',
    category: 'testing',
    title: 'ETEA / OTS / PTS Departmental Recruitment Test',
    bpsOrRank: 'BPS-07 to BPS-17 Screening',
    eligibility: 'Matric to Master’s depending on advertised cadre',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Passing Threshold (Negative Marking Applicable in Select Papers)',
    units: [
      {
        id: 'u-eng',
        title: 'English & Comprehension',
        weightagePercent: 25,
        topics: ['Prepositions, Active/Passive, Vocabulary'],
        studyMaterial: {
          summary: 'Textbook-grounded English accuracy.',
          keyPoints: ['Check tense consistency across compound clauses.'],
        },
      },
      {
        id: 'u-pak-isl',
        title: 'Pakistan Studies, Islamiat & GK',
        weightagePercent: 45,
        topics: ['KPK/National Geography, Constitutional Milestones, Islamic History'],
        studyMaterial: {
          summary: 'High-yield factual MCQs drawn from board curricula.',
          keyPoints: ['Khyber Pass connects Peshawar with Kabul (Afghanistan).'],
        },
      },
      {
        id: 'u-sci-math',
        title: 'General Science & Quantitative Math',
        weightagePercent: 30,
        topics: ['Everyday Science, Arithmetic & Basic Computer'],
        studyMaterial: {
          summary: 'Conceptual science and arithmetic.',
          keyPoints: ['Speed of light in vacuum is approximately 3 × 10⁸ m/s.'],
        },
      },
    ],
  },

  'ajk-nts-screening': {
    id: 'ajk-nts-screening',
    orgId: 'ajk-testing',
    orgName: 'AJK NTS & State Testing Cell',
    region: 'AJK',
    category: 'testing',
    title: 'AJK NTS Combined Screening Test',
    bpsOrRank: 'BPS-05 to BPS-16',
    eligibility: 'AJK State Subject (Matric / Intermediate / Graduate)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Written Screening Score',
    units: [
      {
        id: 'u-ajk-gk',
        title: 'AJK Studies & General Knowledge',
        weightagePercent: 35,
        topics: ['AJK Districts, Dams & Hydropower (Mangla, Neelum-Jhelum), Cultural Heritage'],
        studyMaterial: {
          summary: 'Focused state-level GK prepared for AJK NTS testing.',
          keyPoints: ['Neelum-Jhelum Hydropower Project has an installed capacity of 969 MW.'],
        },
      },
      {
        id: 'u-eng-analyt',
        title: 'English & Analytical Reasoning',
        weightagePercent: 35,
        topics: ['Grammar, Prepositions, Logic Puzzles'],
        studyMaterial: {
          summary: 'Standard NTS analytical and verbal structure.',
          keyPoints: ['Always double-check negative qualifiers like "EXCEPT" or "NOT".'],
        },
      },
      {
        id: 'u-comp-isl',
        title: 'Computer Literacy & Islamiat',
        weightagePercent: 30,
        topics: ['MS Office, Quranic Facts, Seerah'],
        studyMaterial: {
          summary: 'Core office IT and Islamic fundamentals.',
          keyPoints: ['Ctrl + Z undoes the previous action; Ctrl + Y redoes it.'],
        },
      },
    ],
  },

  // OTHER GOVT DEPARTMENTS
  'fia-udc-constable': {
    id: 'fia-udc-constable',
    orgId: 'pak-other-govt',
    orgName: 'FIA, FBR, NAB, WAPDA & NADRA',
    region: 'Pakistan',
    category: 'other_govt',
    title: 'FIA Constable / UDC / LDC & NADRA Junior Executive',
    bpsOrRank: 'BPS-07 to BPS-11',
    eligibility: 'Matric / Intermediate + Computer Knowledge',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% CBT Screening',
    units: [
      {
        id: 'u-comp',
        title: 'Computer, Data Entry & MS Office',
        weightagePercent: 30,
        topics: ['Databases, MS Excel, Shortcuts, Cyber Security Basics'],
        studyMaterial: {
          summary: 'Practical IT questions tested in FIA and NADRA CBT exams.',
          keyPoints: ['SQL stands for Structured Query Language; Primary Key uniquely identifies a record.'],
        },
      },
      {
        id: 'u-eng-gk',
        title: 'English, Pakistan Affairs & Islamiat',
        weightagePercent: 50,
        topics: ['Grammar, Federal Agencies, Constitutional Articles, Pillars of Islam'],
        studyMaterial: {
          summary: 'Core general paper.',
          keyPoints: ['NADRA was established in 2000 for national identity & civil registration.'],
        },
      },
      {
        id: 'u-math',
        title: 'Basic Quantitative & IQ',
        weightagePercent: 20,
        topics: ['Percentages, Number Series, Averages'],
        studyMaterial: {
          summary: 'Logical and arithmetic readiness.',
          keyPoints: ['Verify percentage increase: ((New - Old) / Old) × 100.'],
        },
      },
    ],
  },

  'fbr-inspector-ir': {
    id: 'fbr-inspector-ir',
    orgId: 'pak-other-govt',
    orgName: 'FIA, FBR, NAB, WAPDA & NADRA',
    region: 'Pakistan',
    category: 'other_govt',
    title: 'FBR Inspector Inland Revenue / Customs',
    bpsOrRank: 'BPS-16',
    eligibility: 'Bachelor’s Degree (Economics / Commerce / Statistics / General)',
    totalMarks: 100,
    durationMinutes: 100,
    passingCriteria: 'FPSC MCQ Screening',
    units: [
      {
        id: 'u-tax',
        title: 'Fiscal Functions, Income Tax Ordinance 2001 & Sales Tax Act 1990',
        weightagePercent: 50,
        topics: ['Direct vs Indirect Taxes, Tax Year Definitions, Input/Output GST'],
        studyMaterial: {
          summary: 'Core statutory tax framework tested by FPSC for FBR Inspectors.',
          keyPoints: ['Normal Tax Year in Pakistan runs from 1 July to 30 June.'],
        },
      },
      {
        id: 'u-eng',
        title: 'English Grammar & Vocabulary',
        weightagePercent: 20,
        topics: ['Prepositions, Sentence Correction, Synonyms'],
        studyMaterial: {
          summary: 'Standard FPSC 20-mark English section.',
          keyPoints: ['Watch for collective noun agreement.'],
        },
      },
      {
        id: 'u-math-gk',
        title: 'Pakistan Economy & Quantitative Math',
        weightagePercent: 30,
        topics: ['Fiscal Deficit, GDP vs GNP, Percentages & Ratios'],
        studyMaterial: {
          summary: 'Applied economic literacy and numerical accuracy.',
          keyPoints: ['Direct tax falls on income/wealth; Indirect tax (GST) is shifted to consumers.'],
        },
      },
    ],
  },

  'ajk-electricity-ldc': {
    id: 'ajk-electricity-ldc',
    orgId: 'ajk-other-govt',
    orgName: 'AJK Electricity, Works & Local Govt',
    region: 'AJK',
    category: 'other_govt',
    title: 'AJK Electricity Dept LDC / Meter Reader / Technical',
    bpsOrRank: 'BPS-07 to BPS-11',
    eligibility: 'Matric / Intermediate, AJK Domicile',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Departmental / NTS Written Test',
    units: [
      {
        id: 'u-elec-comp',
        title: 'Electricity Units, Billing Math & MS Office',
        weightagePercent: 40,
        topics: ['kWh Units Calculation, Ohm’s Law, MS Excel & Word Shortcuts'],
        studyMaterial: {
          summary: 'Covers practical utility billing calculations and clerical IT skills.',
          keyPoints: ['1 Unit of electricity = 1 Kilowatt-hour (kWh) = 1,000 Watts used for 1 hour.'],
        },
      },
      {
        id: 'u-ajk-pak',
        title: 'AJK Hydropower, Geography & Pakistan Studies',
        weightagePercent: 30,
        topics: ['Mangla, Neelum-Jhelum, Kohala Projects, AJK Districts'],
        studyMaterial: {
          summary: 'State power infrastructure and geography.',
          keyPoints: ['Mangla Dam was completed in 1967 under the Indus Waters Treaty.'],
        },
      },
      {
        id: 'u-eng-isl',
        title: 'English & Islamiat',
        weightagePercent: 30,
        topics: ['Basic Grammar, Pillars of Islam'],
        studyMaterial: {
          summary: 'Essential clerical language and Islamic basics.',
          keyPoints: ['Practice active/passive conversion and basic prepositions.'],
        },
      },
    ],
  },

  'ajk-revenue-clerk': {
    id: 'ajk-revenue-clerk',
    orgId: 'ajk-other-govt',
    orgName: 'AJK Electricity, Works & Local Govt',
    region: 'AJK',
    category: 'other_govt',
    title: 'AJK Patwari / Revenue Clerk & C&W Assistant',
    bpsOrRank: 'BPS-09 / BPS-11',
    eligibility: 'Intermediate / Graduate + Land Measurement Basics',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Written + Land Mensuration Exam',
    units: [
      {
        id: 'u-mens',
        title: 'Land Measurement (Kanal, Marla) & Revenue Terms',
        weightagePercent: 40,
        topics: ['Marla, Kanal, Acre Conversions, Girdawari & Mutation'],
        studyMaterial: {
          summary: 'Accurate area conversions and revenue record rules used in AJK Tehsils.',
          keyPoints: ['1 Kanal = 20 Marlas; 8 Kanals = 1 Acre (160 Marlas).'],
        },
      },
      {
        id: 'u-eng-comp',
        title: 'English, Urdu & Computer Basics',
        weightagePercent: 30,
        topics: ['Official Drafting, Excel Tables'],
        studyMaterial: {
          summary: 'Digital record keeping and drafting.',
          keyPoints: ['F2 edits the active cell in MS Excel.'],
        },
      },
      {
        id: 'u-ajk-isl',
        title: 'AJK History, Geography & Islamiat',
        weightagePercent: 30,
        topics: ['AJK Divisions, Rivers, Islamic Heritage'],
        studyMaterial: {
          summary: 'Regional administration and ethical governance.',
          keyPoints: ['Mirpur, Muzaffarabad, and Poonch are the 3 administrative divisions of AJK.'],
        },
      },
    ],
  },

  'ib-gd-inspector': {
    id: 'ib-gd-inspector',
    orgId: 'pak-other-govt',
    orgName: 'FIA, IB, FBR, WAPDA, Railways & Bank Jobs',
    region: 'Pakistan',
    category: 'other_govt',
    title: 'Intelligence Bureau (IB) GD / Assistant Sub-Inspector & OM',
    bpsOrRank: 'BPS-11 / BPS-14 / BPS-16',
    eligibility: 'Intermediate to Bachelor’s Degree (Pakistani National)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Written Screening + Analytical & Intelligence Test',
    units: [
      {
        id: 'u-eng-gk',
        title: 'Pakistan Affairs, Current Affairs & Security Awareness',
        weightagePercent: 40,
        topics: ['National Security Institutions, Regional Geopolitics, Constitution 1973'],
        studyMaterial: {
          summary: 'Tests candidate awareness of internal affairs, regional geography, and constitutional governance.',
          keyPoints: ['Pakistan shares its longest border (Durand Line) with Afghanistan and eastern border with India.'],
        },
      },
      {
        id: 'u-eng',
        title: 'English Grammar, Comprehension & Report Writing',
        weightagePercent: 30,
        topics: ['Synonyms, Prepositions, Précis & Sentence Correction'],
        studyMaterial: {
          summary: 'Essential accuracy for intelligence reporting and official briefs.',
          keyPoints: ['Focus on formal verb tense consistency and exact prepositions.'],
        },
      },
      {
        id: 'u-iq-comp',
        title: 'Analytical IQ, Everyday Science & Computer',
        weightagePercent: 30,
        topics: ['Logical Sequences, Cyber Basics, Islamiat'],
        studyMaterial: {
          summary: 'Quantitative reasoning paired with digital literacy.',
          keyPoints: ['Encryption protects confidentiality of sensitive communications.'],
        },
      },
    ],
  },

  'bank-officer-og': {
    id: 'bank-officer-og',
    orgId: 'pak-other-govt',
    orgName: 'FIA, IB, FBR, WAPDA, Railways & Bank Jobs',
    region: 'Pakistan',
    category: 'other_govt',
    title: 'Bank Jobs — SBP OG-I/OG-II, NBP & ZTBL Officer Cadre',
    bpsOrRank: 'OG-I / OG-II / MTO',
    eligibility: '16-Year Bachelor’s / Master’s in Commerce, Economics, Finance, or CS',
    totalMarks: 100,
    durationMinutes: 100,
    passingCriteria: 'NTS / IBP Written Test (Min 50% + Interview)',
    units: [
      {
        id: 'u-quant-fin',
        title: 'Quantitative Reasoning, Banking Math & Pakistan Economy',
        weightagePercent: 40,
        topics: ['Interest & Markup, Ratios, Monetary Policy, SBP Act & Islamic Banking'],
        studyMaterial: {
          summary: 'Covers SBP monetary policy tools, inflation metrics, and commercial banking ratios.',
          keyPoints: ['State Bank of Pakistan was inaugurated on 1 July 1948 by Quaid-e-Azam.'],
        },
      },
      {
        id: 'u-verbal',
        title: 'English Verbal Reasoning & Business Communication',
        weightagePercent: 35,
        topics: ['Reading Comprehension, Vocabulary, Grammar Correction'],
        studyMaterial: {
          summary: 'IBP/NTS style analytical reading and vocabulary.',
          keyPoints: ['Always infer meaning strictly from passage evidence in comprehension MCQs.'],
        },
      },
      {
        id: 'u-gk-it',
        title: 'Current Affairs, Digital Banking & MS Excel',
        weightagePercent: 25,
        topics: ['RAAST, IBFT, Financial Regulations, Spreadsheet Formulas'],
        studyMaterial: {
          summary: 'Modern digital payments infrastructure and office productivity.',
          keyPoints: ['RAAST is Pakistan’s instant payment system launched by the State Bank of Pakistan.'],
        },
      },
    ],
  },

  'wapda-junior-engineer-ldc': {
    id: 'wapda-junior-engineer-ldc',
    orgId: 'pak-other-govt',
    orgName: 'FIA, IB, FBR, WAPDA, Railways & Bank Jobs',
    region: 'Pakistan',
    category: 'other_govt',
    title: 'WAPDA & DISCOs (IESCO/LESCO/MEPCO) Assistant / LDC / Sub-Engineer',
    bpsOrRank: 'BPS-09 to BPS-17',
    eligibility: 'Matric / Intermediate / DAE / B.Sc Engineering',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: 'PTS / CTS / NTS Screening (50%+)',
    units: [
      {
        id: 'u-power',
        title: 'Power Sector Basics, Dams & Electrical Concepts',
        weightagePercent: 40,
        topics: ['Tarbela, Mangla, Diamer-Bhasha, Ohm’s Law & Transformers'],
        studyMaterial: {
          summary: 'National hydropower dams, grid transmission, and core electrical science.',
          keyPoints: ['Tarbela Dam on River Indus is the largest earth-filled dam in the world.'],
        },
      },
      {
        id: 'u-eng-comp',
        title: 'English & MS Office (Word/Excel)',
        weightagePercent: 30,
        topics: ['Office Correspondence, Spreadsheet Formulas, Grammar'],
        studyMaterial: {
          summary: 'Clerical and administrative proficiency for DISCOs and WAPDA offices.',
          keyPoints: ['1 kWh equals 3.6 megajoules of energy.'],
        },
      },
      {
        id: 'u-pak-isl',
        title: 'Pakistan Studies, Islamiat & Quantitative Math',
        weightagePercent: 30,
        topics: ['Indus Basin Geography, Percentages, Pillars of Islam'],
        studyMaterial: {
          summary: 'General academic paper for WAPDA & DISCOs.',
          keyPoints: ['WAPDA was established in 1958 for integrated water and power development.'],
        },
      },
    ],
  },

  'pak-railways-asi-clerk': {
    id: 'pak-railways-asi-clerk',
    orgId: 'pak-other-govt',
    orgName: 'FIA, IB, FBR, WAPDA, Railways & Bank Jobs',
    region: 'Pakistan',
    category: 'other_govt',
    title: 'Pakistan Railways Police ASI / Guard / Commercial Clerk',
    bpsOrRank: 'BPS-07 to BPS-14',
    eligibility: 'Matric / Intermediate / Bachelor’s (Nationwide Merit)',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria: '50% Written Test + Medical / Physical (for Guard & Police)',
    units: [
      {
        id: 'u-rail-gk',
        title: 'Pakistan Geography, Railway Network (ML-1) & General Knowledge',
        weightagePercent: 35,
        topics: ['Major Junctions (Lahore, Rohri, Khanewal, Quetta), ML-1 CPEC Corridor'],
        studyMaterial: {
          summary: 'Essential Pakistan transport geography and public-sector GK.',
          keyPoints: ['The first railway line in present-day Pakistan opened in 1861 between Karachi and Kotri.'],
        },
      },
      {
        id: 'u-eng-urdu',
        title: 'English & Urdu Composition',
        weightagePercent: 35,
        topics: ['Grammar, Active/Passive, Official Drafting'],
        studyMaterial: {
          summary: 'Bilingual comprehension and clear administrative writing.',
          keyPoints: ['Master basic verb forms and preposition pairs.'],
        },
      },
      {
        id: 'u-math-isl',
        title: 'Basic Mathematics, Everyday Science & Islamiat',
        weightagePercent: 30,
        topics: ['Speed-Time-Distance Math, Islamiat, Science Basics'],
        studyMaterial: {
          summary: 'Speed-distance-time arithmetic and general Islamic knowledge.',
          keyPoints: ['Distance = Speed × Time.'],
        },
      },
    ],
  },
  'asf-corporal': {
    id: 'asf-corporal',
    orgId: 'pak-asf',
    orgName: 'Airports Security Force (ASF)',
    region: 'Pakistan',
    category: 'defence',
    title: 'ASF Corporal (BPS-07) — Full Syllabus & Physical Guide',
    bpsOrRank: 'BPS-07 (Uniformed)',
    eligibility:
      'Matric (Min 50%), Age 18–30 Years | Male Height 5 ft 6 in (Chest 32¾"–34¾") · Female Height 5 ft 2 in',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria:
      'Step 1: Physical (1 Mile in 7.5 min Male / 10 min Female, 22 Push-ups & 22 Sit-ups) → Step 2: Medical → Step 3: Written Screening (50%+) → Step 4: Final Interview',
    units: [
      {
        id: 'u-asf-corp-act',
        title: 'ASF Act 1975, Aviation Security & General Knowledge',
        weightagePercent: 25,
        topics: [
          'Airports Security Force Act 1975 (Act LXXVII of 1975): Mandate, Jurisdiction & Ranks',
          'Civil Aviation Authority (CAA), ICAO Annex 17 & International Aviation Security Protocols',
          'Major International & Domestic Airports of Pakistan (Karachi, Islamabad, Lahore, Peshawar, Quetta, Skardu, Gwadar)',
          'ASF Selection Stages, Duties at Screening Gates, Apron Security & Hijacking Prevention',
        ],
        studyMaterial: {
          summary:
            'Covers the legal authority of ASF under the ASF Act 1975, aviation security fundamentals, major Pakistani airports, and full selection guidance from online registration at joinasf.gov.pk to final merit.',
          keyPoints: [
            'ASF was established under the Airports Security Force Act, 1975 (enforced to safeguard civil aviation & airports across Pakistan).',
            'ASF operates as an attached department under the Cabinet Secretariat / Aviation Division with Headquarters near Jinnah International Airport, Karachi.',
            'Corporal Physical Standards: Male 1 Mile (1.6 km) run in 7 min 30 sec, 22 Push-ups (2 min), 22 Sit-ups (2 min); Female 1 Mile run in 10 minutes.',
            'Apply only via official portal joinasf.gov.pk (no fee challan for initial ASF Corporal/ASI online registration); download Physical/Medical Slip from portal.',
            'ICAO (International Civil Aviation Organization) is headquartered in Montreal, Canada and governs global aviation safety & security standards.',
          ],
        },
      },
      {
        id: 'u-asf-corp-eng',
        title: 'English Grammar, Prepositions & Vocabulary',
        weightagePercent: 25,
        topics: [
          'Tenses, Active / Passive Voice & Direct / Indirect Narration',
          'Prepositions, Articles, Subject-Verb Agreement & Sentence Correction',
          'High-Frequency Synonyms, Antonyms & Idioms',
          'Short Comprehension Passages (ASF & NTS Pattern)',
        ],
        studyMaterial: {
          summary:
            'English carries 25% weightage in ASF Corporal written tests with focus on prepositions, tenses, active/passive voice, and common vocabulary.',
          keyPoints: [
            'Verbs like comply, abide, excel, and refrain take fixed prepositions (comply with, abide by, excel in, refrain from).',
            'In conditional sentences, match tense pairs accurately (If + Past Perfect → would have + V3).',
            'Always read all 4 options carefully to avoid near-synonym traps.',
          ],
        },
      },
      {
        id: 'u-asf-corp-pak',
        title: 'Pakistan Studies, Geography & Current Affairs',
        weightagePercent: 20,
        topics: [
          'Pakistan Movement (1857–1947), Lahore Resolution 1940 & Constitutional Milestones',
          'Rivers, Mountain Passes, Dams, Deserts & Border Lengths of Pakistan',
          '1973 Constitution Fundamental Rights & National Symbols',
          'Pakistan Aviation Milestones, CPEC Airports (New Gwadar) & Current Federal Structure',
        ],
        studyMaterial: {
          summary:
            'Focuses on essential historical dates from the Pakistan Movement, national geography, rivers/dams, and key constitutional facts regularly repeated in ASF Corporal papers.',
          keyPoints: [
            'Lahore Resolution: 23 March 1940; Objectives Resolution: 12 March 1949; 1973 Constitution enforced: 14 August 1973.',
            'Jinnah International Airport (Karachi) is Pakistan’s oldest major international hub; New Islamabad International Airport opened in May 2018.',
            'Pakistan’s largest province by area is Balochistan (~44%), and largest by population is Punjab.',
          ],
        },
      },
      {
        id: 'u-asf-corp-isl',
        title: 'Islamiat & Ethics',
        weightagePercent: 15,
        topics: [
          'Five Pillars of Islam, Quranic Facts (Surahs, Makki/Madani, Sajdah) & Hadith',
          'Seerat-un-Nabi (PBUH): Makkah Period, Hijrah & Major Ghazwat (Badr, Uhud, Khandaq, Hunayn)',
          'Khulafa-e-Rashideen (RA) Administration & Key Companions',
          'Zakat, Ushr Rates & Civic Ethics for Security Personnel',
        ],
        studyMaterial: {
          summary:
            'Standard Matric-level Islamiat MCQs covering Quranic knowledge, major Ghazwat dates, Khulafa-e-Rashideen milestones, and Islamic obligations.',
          keyPoints: [
            'Holy Quran contains 114 Surahs (86 Makki, 28 Madani) and 14 Sajdah-e-Tilawat.',
            'Surah At-Tawbah (Chapter 9) does not start with Bismillah; Surah An-Naml has Bismillah twice.',
            'Battle of Badr occurred in 2 AH (313 Muslims); Treaty of Hudaybiyyah in 6 AH; Conquest of Makkah in 8 AH.',
          ],
        },
      },
      {
        id: 'u-asf-corp-math',
        title: 'Basic Mathematics, Everyday Science & IQ',
        weightagePercent: 15,
        topics: [
          'Percentages, Ratios, Averages, Profit & Loss & Time-Speed-Distance',
          'Number Series, Coding-Decoding & Verbal / Analytical Reasoning',
          'Everyday Science: Vitamins, Human Blood Groups, SI Units & Atmospheric Layers',
          'Basic Computer Abbreviations (CPU, RAM, HTTPS, URL)',
        ],
        studyMaterial: {
          summary:
            'Covers quick mental arithmetic, IQ sequence patterns, and everyday science principles required to score above 80% in the ASF written screening test.',
          keyPoints: [
            'Distance = Speed × Time; Percentage = (Part / Whole) × 100.',
            'Normal human body temperature is 37°C (98.6°F); universal RBC donor is O Negative.',
            'Troposphere holds weather while the Stratosphere contains the protective Ozone (O₃) layer.',
          ],
        },
      },
    ],
  },
  'asf-asi': {
    id: 'asf-asi',
    orgId: 'pak-asf',
    orgName: 'Airports Security Force (ASF)',
    region: 'Pakistan',
    category: 'defence',
    title: 'ASF Assistant Sub-Inspector — ASI (BPS-11)',
    bpsOrRank: 'BPS-11 (Uniformed Supervisory)',
    eligibility:
      'Intermediate (FA / FSc / ICS / DAE — 2nd Div), Age 18–30 Years | Male 5 ft 6 in · Female 5 ft 2 in',
    totalMarks: 100,
    durationMinutes: 90,
    passingCriteria:
      'Physical (7.5 min Mile, 22 Push-ups/Sit-ups Male) + Medical → 100-MCQ Written Screening (55%+ Competitive Merit) → Panel Interview',
    units: [
      {
        id: 'u-asf-asi-act',
        title: 'ASF Act 1975, Aviation Security & World GK',
        weightagePercent: 25,
        topics: [
          'ASF Act 1975 Sections, Powers of Search/Arrest, Baggage & Passenger Screening Rules',
          'ICAO Security Standards, IATA Codes & Counter-Hijacking Procedures',
          'International Organizations (UN, OIC, SCO, FATF, SAARC) & World Capitals/Currencies',
          'Complete ASF ASI Recruitment Guidance: Roll No Slips, Merit Formula & Training at ASF Academy Karachi',
        ],
        studyMaterial: {
          summary:
            'Specifically structured for BPS-11 Assistant Sub-Inspector candidates covering supervisory security procedures, ASF Act 1975 jurisdiction, and world general knowledge.',
          keyPoints: [
            'After clearing Physical, Medical, Written, and Interview stages, selected ASI & Corporal recruits train at the ASF Academy in Karachi.',
            'Under the ASF Act 1975, officers are empowered to search passengers, baggage, and cargo within airport limits without warrant where security threat exists.',
            'Major Pakistani Airport IATA Codes: KHI (Karachi), ISB (Islamabad), LHE (Lahore), PEW (Peshawar), UET (Quetta), MUX (Multan), SKT (Sialkot).',
          ],
        },
      },
      {
        id: 'u-asf-asi-eng',
        title: 'English Composition, Grammar & Comprehension',
        weightagePercent: 25,
        topics: [
          'Sentence Structure, Error Spotting, Tenses & Conditional Clauses',
          'Voice, Narration & Formal Incident Report Vocabulary',
          'Synonyms, Antonyms, One-Word Substitutions & Analogies',
          'Reading Comprehension & Contextual Inference',
        ],
        studyMaterial: {
          summary:
            'Intermediate-level English screening focus covering grammar correction, idioms, active/passive conversions, and supervisory report-writing vocabulary.',
          keyPoints: [
            'Distinguish transitive vs intransitive verb usage when converting to passive voice.',
            'Learn high-frequency ASF/FPSC vocabulary pairs (Pragmatic, Vigilant, Mitigate, Meticulous, Candor).',
            'Practice 100-MCQ randomized English sets to improve reading speed under timed pressure.',
          ],
        },
      },
      {
        id: 'u-asf-asi-pak',
        title: 'Pakistan Studies, Constitutional Law & Current Affairs',
        weightagePercent: 20,
        topics: [
          'Constitutional History (1949 Objectives Resolution, 1956, 1962, 1973 & 18th/25th/26th Amendments)',
          'Fundamental Rights (Articles 8–28) & Federal Division Structure',
          'Pakistan Geography, Border Treaties (Indus Waters 1960, Simla 1972) & CPEC Aviation Corridors',
          'Recent National & Regional Security Developments',
        ],
        studyMaterial: {
          summary:
            'Covers Pakistan’s constitutional provisions, fundamental rights, border geography, and current affairs tested in Intermediate-level BPS-11 security posts.',
          keyPoints: [
            'Article 10-A guarantees the right to a fair trial and due process; Article 14 safeguards dignity of person.',
            'Indus Waters Treaty (1960) allocated Indus, Jhelum, and Chenab to Pakistan.',
            '26th Constitutional Amendment (Oct 2024) established Constitutional Benches in Supreme and High Courts.',
          ],
        },
      },
      {
        id: 'u-asf-asi-isl',
        title: 'Islamiat, Seerah & Administrative Ethics',
        weightagePercent: 15,
        topics: [
          'Quranic Sciences (Wahi, Makki/Madani Surahs, Compilation under Hazrat Abu Bakr & Uthman RA)',
          'Hadith Collections (Sihah-e-Sittah) & Islamic Jurisprudence Basics',
          'Major Treaties & Expeditions (Hudaybiyyah, Khaybar, Tabuk, Hajjat-ul-Wida)',
          'Justice, Amanah & Accountability in Public Duty',
        ],
        studyMaterial: {
          summary:
            'Intermediate-standard Islamiat emphasizing Quranic compilation history, Sihah-e-Sittah, treaties, and moral duties of uniformed supervisory officers.',
          keyPoints: [
            'Hazrat Uthman Ghani (RA) holds the title Jami-ul-Quran for distributing standardized Mushaf copies.',
            'The Treaty of Hudaybiyyah (6 AH) is termed Fath-e-Mubeen in Surah Al-Fath.',
            'Ushr is 10% on rain-fed (Barani) agricultural produce and 5% on artificially irrigated crops.',
          ],
        },
      },
      {
        id: 'u-asf-asi-quant',
        title: 'Quantitative Math, Computer IT & Analytical IQ',
        weightagePercent: 15,
        topics: [
          'Ratios, Percentages, Simple Interest, Profit/Loss & Linear Equations',
          'Series Completion, Logical Deduction & Spatial Direction Sense',
          'Computer Fundamentals: MS Office Shortcuts, Networking (HTTP/DNS/VPN) & Binary Conversions',
          'Everyday Science: Energy, Optics, Human Biology & Atmospheric Layers',
        ],
        studyMaterial: {
          summary:
            'Combines intermediate arithmetic, logical reasoning, and essential IT/MS Office literacy expected from ASF ASI (BPS-11) candidates.',
          keyPoints: [
            '1 Gigabyte (GB) equals 1,024 Megabytes (MB); 1 Byte equals 8 Bits.',
            'Simple Interest formula: SI = (P × R × T) / 100.',
            'DNS resolves human-readable domain names into numerical IP addresses.',
          ],
        },
      },
    ],
  },
  'asf-inspector-ministerial': {
    id: 'asf-inspector-ministerial',
    orgId: 'pak-asf',
    orgName: 'Airports Security Force (ASF)',
    region: 'Pakistan',
    category: 'defence',
    title: 'ASF Inspector (BPS-16) & Ministerial (Assistant / UDC / LDC)',
    bpsOrRank: 'BPS-09 / 11 / 15 / 16',
    eligibility:
      'Inspector BPS-16 (FPSC): Bachelor’s + Physical | Assistant (BPS-15): Bachelor’s | UDC (BPS-11): Inter | LDC (BPS-09): Matric + 30 wpm Typing',
    totalMarks: 100,
    durationMinutes: 100,
    passingCriteria:
      'Inspector: FPSC 100-MCQ Screening + Physical/Interview | UDC/LDC: ASF Written Test + Computer Typing Skill Test',
    units: [
      {
        id: 'u-asf-insp-law',
        title: 'ASF Act 1975, FPSC Screening & Aviation Administration',
        weightagePercent: 25,
        topics: [
          'ASF Act 1975 Complete Clauses, Inspector Authority & Aviation Rules',
          'Civil Aviation Division Administration, Government Secretariat Rules & Office Procedures',
          'FPSC / Departmental Inspector & Assistant Past Paper Patterns',
          'Global Aviation Bodies (ICAO, IATA) & International Security Protocols',
        ],
        studyMaterial: {
          summary:
            'Tailored for graduate Inspector (BPS-16 via FPSC) and departmental Assistant/UDC/LDC applicants covering statutory ASF rules and office administration.',
          keyPoints: [
            'ASF Inspector (BPS-16) recruitment is typically advertised via FPSC Consolidated Advertisements, while Assistant (BPS-15), UDC (BPS-11), and LDC (BPS-09) open directly on joinasf.gov.pk.',
            'Ministerial (Assistant, UDC, LDC) positions do NOT require military running/push-up endurance tests—typing and MS Office skills are prioritized instead.',
            'Understanding Secretariat noting, drafting, and establishment rules is vital for Assistant and UDC screenings.',
          ],
        },
      },
      {
        id: 'u-asf-insp-eng',
        title: 'English Grammar, Official Drafting & Vocabulary',
        weightagePercent: 25,
        topics: [
          'Advanced Sentence Correction, Conditionals & Prepositional Idioms',
          'Official Correspondence Vocabulary, Synonyms & Antonyms',
          'Active/Passive Voice & Direct/Indirect Speech',
          'Précis & Passage Comprehension Skills',
        ],
        studyMaterial: {
          summary:
            'Builds high accuracy in graduate-level English grammar, sentence correction, and vocabulary tested across FPSC Inspector and ASF Ministerial exams.',
          keyPoints: [
            'Watch subject-verb agreement with collective nouns and "each/every" constructions.',
            'Master common phrasal verbs and prepositional pairs tested by FPSC & ASF.',
          ],
        },
      },
      {
        id: 'u-asf-insp-comp',
        title: 'Computer Science, MS Office & E-Governance',
        weightagePercent: 20,
        topics: [
          'MS Word, Excel Formulas/Shortcuts & PowerPoint Presentation Skills',
          'Computer Hardware, Operating Systems, Binary/Storage Units & Networks',
          'Cybersecurity Basics, HTTPS, VPN & Database Fundamentals (SQL)',
          'Typing Speed Preparation (30 WPM Standard for LDC)',
        ],
        studyMaterial: {
          summary:
            'Core IT & Office Automation syllabus essential for ASF LDC, UDC, Stenotypist, Data Entry, and Assistant written + practical examinations.',
          keyPoints: [
            'Excel formulas always start with "="; Ctrl+H opens Find & Replace; Ctrl+S saves document.',
            'HTTPS secures web communication via TLS/SSL encryption.',
          ],
        },
      },
      {
        id: 'u-asf-insp-pak',
        title: 'Pakistan Studies, Islamiat & Current Affairs',
        weightagePercent: 15,
        topics: [
          'Constitutional Milestones (1956, 1962, 1973, 18th & 26th Amendments)',
          'Pakistan Geography, Economy, SIFC & CPEC Infrastructure',
          'Islamiat: Quran, Seerah, Khulafa-e-Rashideen & Islamic Governance',
        ],
        studyMaterial: {
          summary:
            'Consolidated national history, constitutional law, current affairs, and Islamic studies notes for graduate and clerical ASF cadres.',
          keyPoints: [
            'Objectives Resolution (12 March 1949) became substantive part of the 1973 Constitution via Article 2-A.',
            'Gwadar Port and New Gwadar International Airport are flagship CPEC maritime-aviation links.',
          ],
        },
      },
      {
        id: 'u-asf-insp-math',
        title: 'Mathematics, Statistics & Everyday Science',
        weightagePercent: 15,
        topics: [
          'Percentages, Ratios, Linear Algebra, Averages & Interest Calculations',
          'Analytical Intelligence & Number Sequences',
          'Everyday Science: Chemistry Elements, Physics Units & Human Biology',
        ],
        studyMaterial: {
          summary:
            'High-scoring quantitative and everyday science drills matching FPSC Inspector & ASF clerical written exam standards.',
          keyPoints: [
            'Ohms (Ω) measure electrical resistance; Light Year measures astronomical distance.',
            'Simple Interest = (P × R × T)/100; Area of rectangle = length × width.',
          ],
        },
      },
    ],
  },
};

export const LATEST_UPDATES: LatestUpdateItem[] = [
  {
    id: 'upd-asf-2026',
    title: 'Airports Security Force (ASF) Corporal (BPS-07), ASI (BPS-11) & UDC/LDC Recruitment',
    department: 'Airports Security Force (joinasf.gov.pk)',
    region: 'Pakistan',
    dateLabel: 'Nov 2026',
    deadlineLabel: 'Registration Open',
    summary:
      'Complete ASF syllabus, ASF Act 1975 notes, Male/Female Physical & Medical standards (1 Mile Run, 22 Push-ups/Sit-ups), online apply steps & 100-MCQ practice tests.',
    targetOrgId: 'pak-asf',
    targetPostId: 'asf-corporal',
  },
  {
    id: 'upd-1',
    title: 'Pakistan Army Soldier, Clerk, Medical Assistant & Technical Trade Induction',
    department: 'Pakistan Army Selection & Recruitment Centres',
    region: 'Pakistan',
    dateLabel: 'Nov 2026',
    deadlineLabel: 'Registration Open',
    summary:
      'Complete academic & intelligence syllabus updated for Soldier, LDC/UDC Clerk, AMC Medical Assistant, and EME/Signals Technical Trade entries.',
    targetOrgId: 'pak-army',
    targetPostId: 'army-soldier',
  },
  {
    id: 'upd-2',
    title: 'AJKPSC Assistant Commissioner / Section Officer & Lecturer Competitive Exam',
    department: 'Azad Jammu & Kashmir Public Service Commission',
    region: 'AJK',
    dateLabel: 'Nov 2026',
    deadlineLabel: 'Apply by 18 Dec 2026',
    summary:
      'Updated screening syllabus incorporating AJK Interim Constitution 1974 (13th Amendment), Kashmir Studies, and 100-mark MCQ mock practice.',
    targetOrgId: 'ajkpsc',
    targetPostId: 'ajkpsc-ac-so',
  },
  {
    id: 'upd-3',
    title: 'AJK Police Constable & ASI (BPS-11) Written Screening Schedule',
    department: 'AJK Police Headquarters Muzaffarabad',
    region: 'AJK',
    dateLabel: 'Nov 2026',
    deadlineLabel: 'Tests Starting Dec 2026',
    summary:
      'District-wise written assessment preparation covering AJK geography, APC/CrPC basics, Urdu, English, and general intelligence.',
    targetOrgId: 'ajk-police',
    targetPostId: 'ajk-police-asi',
  },
  {
    id: 'upd-4',
    title: 'FPSC Consolidated Advertisement — Inspector FIA & Assistant Director',
    department: 'Federal Public Service Commission',
    region: 'Pakistan',
    dateLabel: 'Nov 2026',
    deadlineLabel: 'Apply by 22 Dec 2026',
    summary:
      'One-paper 100-mark MCQ screening breakdown: 20% English, 40% Pak/Current Affairs & Everyday Science, 40% FIA Act & Math.',
    targetOrgId: 'fpsc-ppsc',
    targetPostId: 'fpsc-inspector-ad',
  },
  {
    id: 'upd-5',
    title: 'PMA Long Course / Captain Entry Initial Academic & ISSB Preparation',
    department: 'Pakistan Army ASRC',
    region: 'Pakistan',
    dateLabel: 'Nov 2026',
    deadlineLabel: 'Batch Active',
    summary:
      'Practice Verbal & Non-Verbal Intelligence alongside Intermediate Mathematics, Physics, Pakistan Studies, and Defence GK.',
    targetOrgId: 'pak-army',
    targetPostId: 'army-captain-entry',
  },
];

export const PARAGRAPH_LESSONS: ParagraphLesson[] = [
  {
    id: 'para-indus',
    title: 'The Indus Basin & Mangla-Tarbela Water Lifeline',
    subject: 'Pakistan & AJK Geography',
    readingTime: '3 min read',
    passage:
      'Pakistan’s agricultural and hydroelectric economy depends overwhelmingly on the Indus Basin Irrigation System, the largest contiguous irrigation network in the world. Originating near Lake Mansarovar in the Tibetan Plateau, the Indus River enters Pakistan through Gilgit-Baltistan and traverses the length of the country before emptying into the Arabian Sea near Thatta. Under the Indus Waters Treaty brokered by the World Bank on 19 September 1960, Pakistan retained exclusive rights to the three western rivers—the Indus, Jhelum, and Chenab—while India received the eastern rivers (Ravi, Beas, and Sutlej). To store water and regulate seasonal flows, two monumental reservoirs were constructed: Mangla Dam on the Jhelum River in Mirpur District, Azad Jammu & Kashmir (completed in 1967), and Tarbela Dam on the Indus River in Haripur District, Khyber Pakhtunkhwa (completed in 1976). Today, Tarbela remains the world’s largest earth-filled dam by structural volume, while Mangla and the Neelum-Jhelum Hydropower Project (969 MW) supply crucial clean energy from AJK to the national grid.',
    keyTakeaways: [
      'Indus Waters Treaty signed on 19 September 1960 in Karachi, brokered by the World Bank.',
      'Western Rivers allocated to Pakistan: Indus, Jhelum, Chenab.',
      'Mangla Dam (1967) stands on the Jhelum River in Mirpur, AJK.',
      'Tarbela Dam (1976) stands on the Indus River and is the largest earth-filled dam globally.',
    ],
    vocabulary: [
      { term: 'Contiguous', meaning: 'Sharing a common border or forming an unbroken connected network.' },
      { term: 'Brokered', meaning: 'Negotiated and arranged between parties by an impartial mediator.' },
      { term: 'Traverse', meaning: 'To travel across or extend through a region.' },
    ],
    questions: [
      {
        id: 'pq-indus-1',
        question: 'Which organization brokered the Indus Waters Treaty of 1960?',
        options: ['United Nations', 'World Bank', 'Asian Development Bank', 'IMF'],
        correctIndex: 1,
        explanation: 'The World Bank mediated and signed as a witness to the Indus Waters Treaty on 19 September 1960.',
        subject: 'Pakistan & AJK Geography',
      },
      {
        id: 'pq-indus-2',
        question: 'Which three western rivers were allocated to Pakistan under the 1960 treaty?',
        options: [
          'Ravi, Sutlej, Beas',
          'Indus, Ravi, Jhelum',
          'Indus, Jhelum, Chenab',
          'Jhelum, Chenab, Sutlej',
        ],
        correctIndex: 2,
        explanation: 'Pakistan received exclusive rights over the three western rivers: Indus, Jhelum, and Chenab.',
        subject: 'Pakistan & AJK Geography',
      },
      {
        id: 'pq-indus-3',
        question: 'Where is Mangla Dam located and on which river is it built?',
        options: [
          'Haripur on Indus River',
          'Mirpur (AJK) on Jhelum River',
          'Muzaffarabad on Neelum River',
          'Chashma on Chenab River',
        ],
        correctIndex: 1,
        explanation: 'Mangla Dam was completed in 1967 on the Jhelum River in Mirpur District, Azad Jammu & Kashmir.',
        subject: 'Pakistan & AJK Geography',
      },
      {
        id: 'pq-indus-4',
        question: 'What is the installed generation capacity of the Neelum-Jhelum Hydropower Project mentioned in the passage?',
        options: ['650 MW', '969 MW', '1,450 MW', '3,478 MW'],
        correctIndex: 1,
        explanation: 'The passage explicitly states that Neelum-Jhelum Hydropower Project has an installed capacity of 969 MW.',
        subject: 'Pakistan & AJK Geography',
      },
      {
        id: 'pq-indus-5',
        question: 'In the context of the passage, what does the word "contiguous" mean?',
        options: [
          'Divided into islands',
          'Seasonal and dry',
          'Forming an unbroken connected network',
          'Privately owned',
        ],
        correctIndex: 2,
        explanation: 'Contiguous means connected together in an unbroken sequence or network.',
        subject: 'English Comprehension',
      },
    ],
  },
  {
    id: 'para-constitution',
    title: 'Constitutional Evolution: 1956, 1962, 1973 & AJK Interim Act 1974',
    subject: 'Constitutional History',
    readingTime: '3 min read',
    passage:
      'Following independence in 1947, Pakistan functioned initially under the adapted Government of India Act 1935 until the Objective Resolution of 12 March 1949 established the guiding principles for future constitution-making. Pakistan’s first constitution took effect on 23 March 1956, declaring the country an Islamic Republic with a parliamentary system. After its abrogation in 1958, a second presidential constitution was promulgated in June 1962. Finally, the unanimously adopted Constitution of 1973 came into force on 14 August 1973, establishing a bicameral Parliament (National Assembly and Senate) and guaranteeing Fundamental Rights under Articles 8 to 28. Notably, the 18th Constitutional Amendment in April 2010 strengthened provincial autonomy and introduced Article 25-A, making free and compulsory education for children aged 5 to 16 a fundamental right. Parallel to this, Azad Jammu & Kashmir is governed under the AJK Interim Constitution Act 1974, which established a parliamentary government in Muzaffarabad; its 13th Amendment in 2018 devolved substantial legislative and fiscal authority directly to the AJK Legislative Assembly.',
    keyTakeaways: [
      'Objectives Resolution was passed on 12 March 1949.',
      '1956 Constitution (23 March 1956) declared Pakistan an Islamic Republic.',
      '1973 Constitution (14 August 1973) established a bicameral legislature.',
      '18th Amendment (2010) added Article 25-A (Free Education ages 5–16).',
      'AJK Interim Constitution Act 1974 (13th Amendment 2018) empowered the AJK Assembly.',
    ],
    vocabulary: [
      { term: 'Promulgated', meaning: 'Officially put into effect by public proclamation.' },
      { term: 'Bicameral', meaning: 'Having two legislative chambers (National Assembly and Senate).' },
      { term: 'Devolved', meaning: 'Transferred or delegated power from a central authority to a regional assembly.' },
    ],
    questions: [
      {
        id: 'pq-const-1',
        question: 'When was the Objectives Resolution passed by the Constituent Assembly of Pakistan?',
        options: ['14 August 1947', '12 March 1949', '23 March 1956', '14 August 1973'],
        correctIndex: 1,
        explanation: 'The Objectives Resolution was passed on 12 March 1949.',
        subject: 'Constitutional History',
      },
      {
        id: 'pq-const-2',
        question: 'Which Article of the 1973 Constitution guarantees free and compulsory education for children aged 5 to 16?',
        options: ['Article 10-A', 'Article 19', 'Article 25-A', 'Article 62'],
        correctIndex: 2,
        explanation: 'Article 25-A was inserted through the 18th Constitutional Amendment in 2010.',
        subject: 'Constitutional History',
      },
      {
        id: 'pq-const-3',
        question: 'What kind of legislature was introduced by the Constitution of 1973?',
        options: ['Unicameral', 'Bicameral', 'Tricameral', 'Monarchical Council'],
        correctIndex: 1,
        explanation: 'The 1973 Constitution introduced a bicameral Parliament consisting of the National Assembly and the Senate.',
        subject: 'Constitutional History',
      },
      {
        id: 'pq-const-4',
        question: 'Which amendment in 2018 devolved major legislative and fiscal powers to the AJK Legislative Assembly?',
        options: ['8th Amendment', '13th Amendment', '18th Amendment', '25th Amendment'],
        correctIndex: 1,
        explanation: 'The 13th Amendment (2018) to the AJK Interim Constitution Act 1974 devolved powers to the AJK Assembly.',
        subject: 'AJK Studies',
      },
      {
        id: 'pq-const-5',
        question: 'Under which pre-1956 legal framework did Pakistan initially govern after 1947?',
        options: [
          'Indus Waters Treaty',
          'Adapted Government of India Act 1935',
          '1962 Constitution',
          'Simla Pact',
        ],
        correctIndex: 1,
        explanation: 'Until March 1956, Pakistan functioned under the adapted Government of India Act 1935.',
        subject: 'Constitutional History',
      },
    ],
  },
  {
    id: 'para-science',
    title: 'Atmosphere, Greenhouse Balance & Renewable Energy Transition',
    subject: 'Everyday Science',
    readingTime: '3 min read',
    passage:
      'Earth’s atmosphere is composed predominantly of nitrogen (78%) and oxygen (21%), with argon (0.93%) and carbon dioxide (approximately 0.04%) comprising the remainder alongside variable water vapour. The troposphere—the lowest layer extending roughly 8 to 15 km above Earth’s surface—contains nearly all weather phenomena, whereas the stratosphere above it houses the ozone layer (O₃), which absorbs harmful ultraviolet (UV-B and UV-C) radiation from the Sun. Trace gases such as carbon dioxide and methane act like glass in a greenhouse: they allow incoming short-wave solar radiation to warm the planet’s surface while trapping outgoing long-wave infrared heat. While a natural greenhouse effect keeps Earth’s average temperature habitable around 15°C instead of −18°C, excessive fossil-fuel combustion intensifies warming. Expanding hydroelectric, solar photovoltaic, and wind corridors—such as Gharo-Jhimpir in Sindh and Mangla-Neelum hydro in AJK—reduces carbon emissions per kilowatt-hour generated.',
    keyTakeaways: [
      'Atmospheric composition: Nitrogen 78%, Oxygen 21%, Argon 0.93%, CO₂ ~0.04%.',
      'Troposphere hosts weather; Stratosphere contains the protective Ozone (O₃) layer.',
      'Ozone absorbs harmful solar ultraviolet (UV) radiation.',
      'Gharo-Jhimpir wind corridor is located in Sindh, Pakistan.',
    ],
    vocabulary: [
      { term: 'Predominantly', meaning: 'Mainly or for the most part.' },
      { term: 'Photovoltaic', meaning: 'Generating electric current directly from sunlight.' },
      { term: 'Combustion', meaning: 'The chemical process of burning a fuel in oxygen.' },
    ],
    questions: [
      {
        id: 'pq-sci-1',
        question: 'Which gas makes up approximately 78% of Earth’s dry atmosphere?',
        options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
        correctIndex: 2,
        explanation: 'Nitrogen constitutes about 78% of Earth’s atmosphere, followed by Oxygen at 21%.',
        subject: 'Everyday Science',
      },
      {
        id: 'pq-sci-2',
        question: 'In which atmospheric layer is the protective Ozone (O₃) layer located?',
        options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Exosphere'],
        correctIndex: 1,
        explanation: 'The ozone layer lies in the stratosphere, above the weather-bearing troposphere.',
        subject: 'Everyday Science',
      },
      {
        id: 'pq-sci-3',
        question: 'Greenhouse gases primarily trap which type of outgoing radiation from Earth’s surface?',
        options: ['X-rays', 'Ultraviolet rays', 'Long-wave infrared heat', 'Gamma rays'],
        correctIndex: 2,
        explanation: 'Greenhouse gases allow short-wave solar light in and trap outgoing long-wave infrared radiation.',
        subject: 'Everyday Science',
      },
      {
        id: 'pq-sci-4',
        question: 'Without the natural greenhouse effect, Earth’s average surface temperature would be approximately:',
        options: ['15°C', '0°C', '−18°C', '45°C'],
        correctIndex: 2,
        explanation: 'As noted in the passage, Earth would average around −18°C instead of 15°C.',
        subject: 'Everyday Science',
      },
      {
        id: 'pq-sci-5',
        question: 'Where is the Gharo-Jhimpir wind energy corridor situated?',
        options: ['Balochistan', 'Sindh', 'Gilgit-Baltistan', 'AJK'],
        correctIndex: 1,
        explanation: 'The Gharo-Jhimpir wind corridor is located in Thatta/Jamshoro belt of Sindh.',
        subject: 'Pakistan Geography',
      },
    ],
  },
];
