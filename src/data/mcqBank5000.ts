import type { MCQ } from '../types/exam.ts';
import { getExpandedTopicPool, shuffleQuestionsAndOptions } from './topicBank100.ts';

export { shuffleQuestionsAndOptions };

export const TOTAL_MCQ_SETS = 50;
export const QUESTIONS_PER_SET = 100;
export const PASSING_PERCENTAGE = 100;
export const POINTS_PER_CORRECT_MCQ = 1;

export const PRACTICE_SUBJECTS = [
  'Pakistan Studies',
  'AJK & Kashmir Studies',
  'Islamiat',
  'English',
  'General Knowledge',
  'Everyday Science',
  'Computer Science',
  'Mathematics & IQ',
] as const;

export type PracticeSubject = (typeof PRACTICE_SUBJECTS)[number];

// Curated Core High-Yield Competitive Exam MCQs
const CORE_CURATED_MCQS: Omit<MCQ, 'id'>[] = [
  // Pakistan Studies
  {
    subject: 'Pakistan Studies',
    question: 'Who presented the historic Lahore Resolution on 23 March 1940 at Minto Park?',
    options: ['Allama Muhammad Iqbal', 'A.K. Fazlul Huq', 'Liaquat Ali Khan', 'Chaudhry Rehmat Ali'],
    correctIndex: 1,
    explanation: 'A.K. Fazlul Huq (Sher-e-Bengal) moved the Lahore Resolution on 23 March 1940.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Which constitution declared Pakistan an Islamic Republic on 23 March 1956?',
    options: ['1956 Constitution', '1962 Constitution', '1973 Constitution', 'Act of 1935'],
    correctIndex: 0,
    explanation: 'Pakistan’s first constitution came into effect on 23 March 1956, naming the state the Islamic Republic of Pakistan.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Which mountain pass connects Peshawar in Pakistan with Kabul in Afghanistan?',
    options: ['Bolan Pass', 'Khunjerab Pass', 'Khyber Pass', 'Lowari Pass'],
    correctIndex: 2,
    explanation: 'The Khyber Pass traverses the Spin Ghar mountains linking Peshawar and Kabul.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Who was the first recipient of Nishan-e-Haider, Pakistan’s highest military gallantry award?',
    options: ['Major Tufail Muhammad', 'Captain Muhammad Sarwar', 'Major Raja Aziz Bhatti', 'Rashid Minhas'],
    correctIndex: 1,
    explanation: 'Captain Muhammad Sarwar Shaheed received the first Nishan-e-Haider for his bravery in the 1948 Kashmir operations.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Which constitutional amendment (2010) inserted Article 25-A guaranteeing free compulsory education for ages 5 to 16?',
    options: ['14th Amendment', '17th Amendment', '18th Amendment', '21st Amendment'],
    correctIndex: 2,
    explanation: 'The 18th Constitutional Amendment passed in April 2010 added Article 25-A.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'In which province is the Keenjhar (Kalri) Lake, Pakistan’s largest artificial freshwater lake, situated?',
    options: ['Punjab', 'Sindh', 'Balochistan', 'Khyber Pakhtunkhwa'],
    correctIndex: 1,
    explanation: 'Keenjhar Lake is located in Thatta District, Sindh.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Which desert spans Bahawalpur Division in southern Punjab and adjoins the Thar Desert?',
    options: ['Kharan Desert', 'Thal Desert', 'Cholistan Desert', 'Katpana Desert'],
    correctIndex: 2,
    explanation: 'The Cholistan (Rohi) Desert lies in southern Punjab around Bahawalpur.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'When did Pakistan formally join the United Nations?',
    options: ['14 August 1947', '30 September 1947', '24 October 1947', '11 September 1948'],
    correctIndex: 1,
    explanation: 'Pakistan became a member of the United Nations on 30 September 1947.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Which peak in the Karakoram Range is the second highest mountain in the world at 8,611 metres?',
    options: ['Nanga Parbat', 'Gasherbrum I', 'K2 (Mount Godwin-Austen)', 'Tirich Mir'],
    correctIndex: 2,
    explanation: 'K2 stands at 8,611 metres in Gilgit-Baltistan, second only to Mount Everest.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'The Objectives Resolution was adopted by the Constituent Assembly of Pakistan on:',
    options: ['14 August 1947', '12 March 1949', '16 October 1951', '23 March 1956'],
    correctIndex: 1,
    explanation: 'Prime Minister Liaquat Ali Khan moved the Objectives Resolution, passed on 12 March 1949.',
  },

  // AJK & Kashmir Studies
  {
    subject: 'AJK & Kashmir Studies',
    question: 'On which date was the Azad Government of the State of Jammu & Kashmir founded?',
    options: ['14 August 1947', '24 October 1947', '27 October 1947', '1 January 1949'],
    correctIndex: 1,
    explanation: 'Azad Jammu & Kashmir was proclaimed on 24 October 1947.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'Who served as the founding President of Azad Jammu & Kashmir in October 1947?',
    options: [
      'Chaudhry Ghulam Abbas',
      'Sardar Muhammad Ibrahim Khan',
      'K.H. Khurshid',
      'Sardar Abdul Qayyum Khan',
    ],
    correctIndex: 1,
    explanation: 'Sardar Muhammad Ibrahim Khan became the first President of Azad Jammu & Kashmir.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'How many administrative districts currently comprise Azad Jammu & Kashmir?',
    options: ['7', '8', '10', '12'],
    correctIndex: 2,
    explanation: 'AJK consists of 10 districts grouped under 3 divisions: Muzaffarabad, Mirpur, and Poonch.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'At which point in Muzaffarabad does the Neelum River merge into the Jhelum River?',
    options: ['Kohala', 'Domel', 'Chakothi', 'Athmuqam'],
    correctIndex: 1,
    explanation: 'The Neelum (Kishanganga) joins the Jhelum River at Domel in Muzaffarabad.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'Which district of Azad Kashmir hosts the Mangla Dam reservoir?',
    options: ['Kotli', 'Bhimber', 'Mirpur', 'Bagh'],
    correctIndex: 2,
    explanation: 'Mangla Dam is located on the Jhelum River in Mirpur District, AJK.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'Banjosa Lake, a prominent tourist attraction at 1,981 metres altitude, is located in which AJK district?',
    options: ['Poonch (Rawalakot)', 'Neelum', 'Sudhanoti', 'Haveli'],
    correctIndex: 0,
    explanation: 'Banjosa Lake is situated near Rawalakot in Poonch District.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'Which constitutional amendment (2018) transferred major legislative powers from the Kashmir Council to the AJK Assembly?',
    options: ['8th Amendment', '11th Amendment', '13th Amendment', '15th Amendment'],
    correctIndex: 2,
    explanation: 'The 13th Amendment (2018) to the AJK Interim Constitution Act 1974 expanded the authority of the AJK Assembly.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'In which district of AJK is the scenic Ratti Gali alpine glacial lake located?',
    options: ['Hattian Bala', 'Neelum Valley', 'Mirpur', 'Kotli'],
    correctIndex: 1,
    explanation: 'Ratti Gali Lake sits at 3,700 metres in Neelum Valley, AJK.',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'What is the total number of seats in the Azad Jammu & Kashmir Legislative Assembly?',
    options: ['41', '49', '53', '60'],
    correctIndex: 2,
    explanation: 'After the 2020 expansion, the AJK Legislative Assembly comprises 53 seats (45 general + 8 reserved).',
  },
  {
    subject: 'AJK & Kashmir Studies',
    question: 'What is the installed hydroelectric generation capacity of the Neelum-Jhelum Hydropower Project in AJK?',
    options: ['480 MW', '720 MW', '969 MW', '1,410 MW'],
    correctIndex: 2,
    explanation: 'Neelum-Jhelum Hydropower Project generates 969 MW across four turbines.',
  },

  // Islamiat
  {
    subject: 'Islamiat',
    question: 'In which Hijri year was the Battle of Badr fought?',
    options: ['1 AH', '2 AH', '3 AH', '5 AH'],
    correctIndex: 1,
    explanation: 'Ghazwa-e-Badr occurred on 17 Ramadan, 2 AH (624 CE).',
  },
  {
    subject: 'Islamiat',
    question: 'Which Surah of the Holy Quran does NOT begin with Bismillah-ir-Rahman-ir-Rahim?',
    options: ['Surah Al-Baqarah', 'Surah At-Tawbah', 'Surah An-Naml', 'Surah Al-Kahf'],
    correctIndex: 1,
    explanation: 'Surah At-Tawbah (Chapter 9) is the only Surah without Bismillah at its opening.',
  },
  {
    subject: 'Islamiat',
    question: 'Which Sahabi was bestowed the title "Saifullah" (Sword of Allah)?',
    options: [
      'Hazrat Umar ibn Al-Khattab (RA)',
      'Hazrat Khalid bin Walid (RA)',
      'Hazrat Saad bin Abi Waqqas (RA)',
      'Hazrat Hamza (RA)',
    ],
    correctIndex: 1,
    explanation: 'Prophet Muhammad (PBUH) titled Hazrat Khalid bin Walid (RA) Saifullah after the Battle of Mutah.',
  },
  {
    subject: 'Islamiat',
    question: 'How many total Surahs (chapters) are there in the Holy Quran?',
    options: ['110', '112', '114', '120'],
    correctIndex: 2,
    explanation: 'The Holy Quran contains 114 Surahs (86 Makki and 28 Madni).',
  },
  {
    subject: 'Islamiat',
    question: 'The Treaty of Hudaybiyyah was concluded between the Muslims of Madinah and Quraysh in:',
    options: ['4 AH', '5 AH', '6 AH', '8 AH'],
    correctIndex: 2,
    explanation: 'Sulh-e-Hudaybiyyah took place in Dhul-Qi’dah, 6 AH.',
  },
  {
    subject: 'Islamiat',
    question: 'Which Surah is known as "Aroos-ul-Quran" (Bride of the Quran)?',
    options: ['Surah Yasin', 'Surah Ar-Rahman', 'Surah Al-Mulk', 'Surah Al-Ikhlas'],
    correctIndex: 1,
    explanation: 'Surah Ar-Rahman (Chapter 55) is famously referred to as Aroos-ul-Quran.',
  },
  {
    subject: 'Islamiat',
    question: 'Which Caliph compiled the standardized official script (Mushaf) of the Holy Quran?',
    options: [
      'Hazrat Abu Bakr (RA)',
      'Hazrat Umar (RA)',
      'Hazrat Uthman Ghani (RA)',
      'Hazrat Ali (RA)',
    ],
    correctIndex: 2,
    explanation: 'Hazrat Uthman ibn Affan (RA) commissioned the standardized Mushaf distributed across the Caliphate.',
  },
  {
    subject: 'Islamiat',
    question: 'How many Makki Surahs are in the Holy Quran?',
    options: ['28', '76', '86', '92'],
    correctIndex: 2,
    explanation: 'There are 86 Makki Surahs and 28 Madni Surahs in the Holy Quran.',
  },

  // Everyday Science
  {
    subject: 'Everyday Science',
    question: 'Which vitamin deficiency is the primary cause of Scurvy (bleeding gums)?',
    options: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'],
    correctIndex: 2,
    explanation: 'Vitamin C (Ascorbic acid) deficiency impairs collagen synthesis and causes Scurvy.',
  },
  {
    subject: 'Everyday Science',
    question: 'Which blood group is universally accepted as the Red Blood Cell donor in emergencies?',
    options: ['AB Positive', 'O Negative', 'O Positive', 'AB Negative'],
    correctIndex: 1,
    explanation: 'O Negative RBCs lack A, B, and Rh antigens, making them safe for universal emergency transfusion.',
  },
  {
    subject: 'Everyday Science',
    question: 'What is the SI unit of electrical resistance?',
    options: ['Ampere', 'Volt', 'Ohm', 'Watt'],
    correctIndex: 2,
    explanation: 'Electrical resistance is measured in Ohms (Ω), named after Georg Simon Ohm.',
  },
  {
    subject: 'Everyday Science',
    question: 'A "Light Year" is a unit used in astronomy to measure:',
    options: ['Time', 'Luminosity', 'Distance', 'Mass'],
    correctIndex: 2,
    explanation: 'A light year is the distance light travels in vacuum in one Julian year (~9.46 trillion km).',
  },
  {
    subject: 'Everyday Science',
    question: 'Which organ in the human body produces insulin to regulate blood glucose?',
    options: ['Liver', 'Kidney', 'Pancreas', 'Spleen'],
    correctIndex: 2,
    explanation: 'Beta cells in the Islets of Langerhans within the pancreas secrete insulin.',
  },
  {
    subject: 'Everyday Science',
    question: 'Which gas is used in fire extinguishers because it displaces oxygen and does not support combustion?',
    options: ['Hydrogen', 'Carbon Dioxide', 'Methane', 'Nitrous Oxide'],
    correctIndex: 1,
    explanation: 'Carbon dioxide (CO₂) is denser than air and smothers flames by cutting off oxygen.',
  },

  // Computer Science
  {
    subject: 'Computer Science',
    question: 'In MS Word and Windows applications, which shortcut key opens the "Find and Replace" dialog?',
    options: ['Ctrl + F', 'Ctrl + H', 'Ctrl + R', 'Ctrl + K'],
    correctIndex: 1,
    explanation: 'Ctrl + H directly opens the Find and Replace dialog box.',
  },
  {
    subject: 'Computer Science',
    question: 'Which protocol is responsible for reliably delivering web pages over encrypted HTTP connections?',
    options: ['FTP', 'SMTP', 'HTTPS', 'SNMP'],
    correctIndex: 2,
    explanation: 'HTTPS (Hypertext Transfer Protocol Secure) uses TLS/SSL encryption for secure web traffic.',
  },
  {
    subject: 'Computer Science',
    question: 'How many bits make up one single Byte?',
    options: ['4 bits', '8 bits', '16 bits', '32 bits'],
    correctIndex: 1,
    explanation: 'One Byte consists of 8 binary bits (capable of representing 256 values).',
  },
  {
    subject: 'Computer Science',
    question: 'In MS Excel, which symbol MUST begin every formula or function?',
    options: ['#', '@', '=', '$'],
    correctIndex: 2,
    explanation: 'All Excel formulas must start with an equals (=) sign.',
  },

  // English
  {
    subject: 'English',
    question: 'Choose the correct preposition: "The officer must abide _____ the service regulations."',
    options: ['with', 'by', 'to', 'on'],
    correctIndex: 1,
    explanation: '"Abide by" is the standard idiomatic phrasal verb meaning to obey or comply with a rule.',
  },
  {
    subject: 'English',
    question: 'Select the synonym most nearly similar in meaning to "PRAGMATIC":',
    options: ['Idealistic', 'Practical', 'Reckless', 'Obscure'],
    correctIndex: 1,
    explanation: 'Pragmatic means dealing with things sensibly and realistically in a practical manner.',
  },
  {
    subject: 'English',
    question: 'Select the antonym most opposite in meaning to "EPHEMERAL":',
    options: ['Brief', 'Permanent', 'Fragile', 'Sudden'],
    correctIndex: 1,
    explanation: 'Ephemeral means lasting for a very short time; its opposite is permanent or enduring.',
  },
  {
    subject: 'English',
    question: 'Identify the correctly punctuated conditional sentence:',
    options: [
      'If he worked hard, he will pass.',
      'If he had worked hard, he would have passed.',
      'If he works hard, he would pass.',
      'If he has worked hard, he would passed.',
    ],
    correctIndex: 1,
    explanation: 'Third conditional requires "If + Past Perfect, would have + Past Participle".',
  },

  // General Knowledge
  {
    subject: 'General Knowledge',
    question: 'Where is the permanent headquarters of the Organisation of Islamic Cooperation (OIC) located?',
    options: ['Riyadh', 'Cairo', 'Jeddah', 'Islamabad'],
    correctIndex: 2,
    explanation: 'The OIC General Secretariat is headquartered in Jeddah, Saudi Arabia.',
  },
  {
    subject: 'General Knowledge',
    question: 'Which strait separates Asia from North America across the Bering Sea?',
    options: ['Strait of Malacca', 'Strait of Hormuz', 'Bering Strait', 'Strait of Gibraltar'],
    correctIndex: 2,
    explanation: 'The Bering Strait lies between eastern Russia (Asia) and Alaska (North America).',
  },
  {
    subject: 'General Knowledge',
    question: 'In which city is the headquarters of the International Court of Justice (ICJ) situated?',
    options: ['Geneva', 'Vienna', 'The Hague', 'Brussels'],
    correctIndex: 2,
    explanation: 'The ICJ sits at the Peace Palace in The Hague, Netherlands.',
  },

  // Airports Security Force (ASF) & Aviation Security
  {
    subject: 'General Knowledge',
    question: 'Under which federal legislation was the Airports Security Force (ASF) established in Pakistan?',
    options: [
      'Civil Aviation Ordinance 1960',
      'Airports Security Force Act 1975',
      'Anti-Terrorism Act 1997',
      'Police Order 2002',
    ],
    correctIndex: 1,
    explanation: 'ASF was raised under the Airports Security Force Act, 1975 (Act LXXVII of 1975) to protect civil airports and aviation.',
  },
  {
    subject: 'General Knowledge',
    question: 'Where is the Headquarters of the Airports Security Force (ASF) Pakistan located?',
    options: ['Islamabad', 'Lahore', 'Karachi', 'Rawalpindi'],
    correctIndex: 2,
    explanation: 'ASF Headquarters and the ASF Academy are situated near Jinnah International Airport, Karachi.',
  },
  {
    subject: 'General Knowledge',
    question: 'Who acts as the executive head of the Airports Security Force (ASF)?',
    options: ['Inspector General', 'Director General (DG ASF)', 'Air Commodore Chief', 'Federal Ombudsman'],
    correctIndex: 1,
    explanation: 'ASF is commanded by the Director General (DG ASF), typically a senior officer seconded from the Pakistan Armed Forces.',
  },
  {
    subject: 'General Knowledge',
    question: 'What is the official online recruitment portal for Airports Security Force (ASF) Corporal, ASI, and Ministerial vacancies?',
    options: ['fpsc.gov.pk only', 'joinasf.gov.pk', 'joinpakarmy.gov.pk', 'ppsc.gop.pk'],
    correctIndex: 1,
    explanation: 'ASF publishes recruitment notices and roll number slips on its official portal joinasf.gov.pk.',
  },
  {
    subject: 'General Knowledge',
    question: 'Which International Civil Aviation Organization (ICAO) Annex specifically sets global standards for Aviation Security (AVSEC)?',
    options: ['Annex 9', 'Annex 14', 'Annex 17', 'Annex 19'],
    correctIndex: 2,
    explanation: 'ICAO Annex 17 governs Security — Safeguarding International Civil Aviation Against Acts of Unlawful Interference.',
  },
  {
    subject: 'General Knowledge',
    question: 'In which city is the permanent headquarters of the International Civil Aviation Organization (ICAO) located?',
    options: ['Geneva', 'Montreal', 'Vienna', 'Paris'],
    correctIndex: 1,
    explanation: 'ICAO is a specialized UN agency headquartered in Montreal, Canada.',
  },
  {
    subject: 'General Knowledge',
    question: 'What is the minimum running time requirement for male candidates in the ASF Corporal and ASI 1-Mile physical test?',
    options: ['10 minutes', '7 minutes 30 seconds', '5 minutes', '12 minutes'],
    correctIndex: 1,
    explanation: 'Male candidates must complete the 1-Mile (1.6 km) run within 7 minutes 30 seconds (10 minutes for female candidates).',
  },
  {
    subject: 'General Knowledge',
    question: 'How many push-ups and sit-ups are required for male candidates in the ASF Corporal / ASI physical endurance test?',
    options: [
      '10 Push-ups & 10 Sit-ups in 1 minute',
      '22 Push-ups & 22 Sit-ups in 2 minutes each',
      '35 Push-ups & 35 Sit-ups in 5 minutes',
      '15 Chin-ups & 40 Squats',
    ],
    correctIndex: 1,
    explanation: 'Standard ASF male physical criteria include 22 push-ups in 2 minutes and 22 sit-ups in 2 minutes.',
  },
  {
    subject: 'General Knowledge',
    question: 'What is the minimum height requirement for female candidates applying for ASF Corporal (BPS-07) and ASI (BPS-11)?',
    options: ['5 feet 0 inches', '5 feet 2 inches', '5 feet 4 inches', '5 feet 6 inches'],
    correctIndex: 1,
    explanation: 'Minimum height for female ASF uniformed candidates is 5 ft 2 in (157 cm), whereas for male candidates it is 5 ft 6 in (168 cm).',
  },
  {
    subject: 'Pakistan Studies',
    question: 'What is the official IATA three-letter airport code for Jinnah International Airport, Karachi?',
    options: ['KRC', 'KHI', 'JIA', 'KAR'],
    correctIndex: 1,
    explanation: 'Jinnah International Airport (Karachi), Pakistan’s largest hub, carries the IATA code KHI.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Which city is served by Bacha Khan International Airport (IATA: PEW)?',
    options: ['Quetta', 'Peshawar', 'Mardan', 'Dera Ismail Khan'],
    correctIndex: 1,
    explanation: 'Bacha Khan International Airport serves Peshawar, the provincial capital of Khyber Pakhtunkhwa.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Allama Iqbal International Airport (IATA: LHE) is situated in which city of Pakistan?',
    options: ['Sialkot', 'Lahore', 'Faisalabad', 'Multan'],
    correctIndex: 1,
    explanation: 'Allama Iqbal International Airport serves Lahore, Punjab.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'New Islamabad International Airport (IATA: ISB) replaced the former Benazir Bhutto International Airport (Chaklala) in which year?',
    options: ['2014', '2016', '2018', '2021'],
    correctIndex: 2,
    explanation: 'New Islamabad International Airport near Fateh Jang commenced full commercial operations in May 2018.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'What is the IATA code for Skardu International Airport in Gilgit-Baltistan?',
    options: ['SKD', 'KDU', 'SRU', 'GBS'],
    correctIndex: 1,
    explanation: 'Skardu International Airport holds the IATA code KDU.',
  },
  {
    subject: 'General Knowledge',
    question: 'Which pay scale (BPS) is assigned to the uniformed rank of Corporal in Airports Security Force (ASF)?',
    options: ['BPS-05', 'BPS-07', 'BPS-09', 'BPS-11'],
    correctIndex: 1,
    explanation: 'ASF Corporal is recruited in BPS-07, while Assistant Sub-Inspector (ASI) is in BPS-11.',
  },
  {
    subject: 'General Knowledge',
    question: 'What does IATA stand for in global civil aviation?',
    options: [
      'International Air Traffic Authority',
      'International Air Transport Association',
      'Intercontinental Aviation Transit Agency',
      'Internal Airport Terminal Alliance',
    ],
    correctIndex: 1,
    explanation: 'IATA stands for International Air Transport Association, representing airlines worldwide.',
  },
  {
    subject: 'General Knowledge',
    question: 'Which device is primarily used at airport security checkpoints to detect concealed metallic weapons on passengers?',
    options: [
      'Barometer',
      'Walk-Through Metal Detector (WTMD) & Hand-Held Scanner',
      'Anemometer',
      'Seismograph',
    ],
    correctIndex: 1,
    explanation: 'ASF screeners use Walk-Through Metal Detectors (WTMD), X-Ray baggage scanners, and Hand-Held Metal Detectors.',
  },
  {
    subject: 'Pakistan Studies',
    question: 'Which deep-sea coastal city in Balochistan houses Pakistan’s newest international airport built under CPEC?',
    options: ['Pasni', 'Gwadar', 'Ormara', 'Jiwani'],
    correctIndex: 1,
    explanation: 'New Gwadar International Airport in Balochistan was developed as a flagship CPEC aviation infrastructure project.',
  },
  {
    subject: 'General Knowledge',
    question: 'Under the Airports Security Force Act 1975, what is the maximum upper age limit (including general relaxation) commonly notified for ASF Corporal & ASI open merit posts?',
    options: ['22 Years', '25 Years', '30 Years', '35 Years'],
    correctIndex: 2,
    explanation: 'Standard ASF Corporal and ASI advertisements specify 18 to 30 years (including 5 years federal upper age relaxation).',
  },
  {
    subject: 'General Knowledge',
    question: 'Which authority regulates civil aviation licensing, airspace, and airports infrastructure in Pakistan alongside ASF’s security mandate?',
    options: [
      'WAPDA',
      'Pakistan Civil Aviation Authority (PCAA / CAA)',
      'PEMRA',
      'OGRA',
    ],
    correctIndex: 1,
    explanation: 'Pakistan Civil Aviation Authority (PCAA) manages civil aviation operations while ASF safeguards security.',
  },
];

// Parametric Knowledge Corpora for 5,000+ Unique Non-Repeated Questions
const COUNTRY_FACTS: [string, string, string][] = [
  ['Turkey', 'Ankara', 'Turkish Lira'],
  ['Egypt', 'Cairo', 'Egyptian Pound'],
  ['Saudi Arabia', 'Riyadh', 'Saudi Riyal'],
  ['Iran', 'Tehran', 'Iranian Rial'],
  ['China', 'Beijing', 'Renminbi (Yuan)'],
  ['Japan', 'Tokyo', 'Japanese Yen'],
  ['Malaysia', 'Kuala Lumpur', 'Malaysian Ringgit'],
  ['Indonesia', 'Jakarta', 'Indonesian Rupiah'],
  ['South Korea', 'Seoul', 'South Korean Won'],
  ['Germany', 'Berlin', 'Euro'],
  ['France', 'Paris', 'Euro'],
  ['United Kingdom', 'London', 'Pound Sterling'],
  ['Switzerland', 'Bern', 'Swiss Franc'],
  ['Canada', 'Ottawa', 'Canadian Dollar'],
  ['Australia', 'Canberra', 'Australian Dollar'],
  ['Brazil', 'Brasilia', 'Brazilian Real'],
  ['Argentina', 'Buenos Aires', 'Argentine Peso'],
  ['Russia', 'Moscow', 'Russian Ruble'],
  ['Norway', 'Oslo', 'Norwegian Krone'],
  ['Sweden', 'Stockholm', 'Swedish Krona'],
  ['Denmark', 'Copenhagen', 'Danish Krone'],
  ['Poland', 'Warsaw', 'Polish Zloty'],
  ['Thailand', 'Bangkok', 'Thai Baht'],
  ['Vietnam', 'Hanoi', 'Vietnamese Dong'],
  ['Bangladesh', 'Dhaka', 'Bangladeshi Taka'],
  ['Sri Lanka', 'Sri Jayawardenepura Kotte', 'Sri Lankan Rupee'],
  ['Nepal', 'Kathmandu', 'Nepalese Rupee'],
  ['Afghanistan', 'Kabul', 'Afghan Afghani'],
  ['Uzbekistan', 'Tashkent', 'Uzbekistani Som'],
  ['Kazakhstan', 'Astana', 'Kazakhstani Tenge'],
  ['Azerbaijan', 'Baku', 'Azerbaijani Manat'],
  ['Qatar', 'Doha', 'Qatari Riyal'],
  ['Kuwait', 'Kuwait City', 'Kuwaiti Dinar'],
  ['Oman', 'Muscat', 'Omani Rial'],
  ['Jordan', 'Amman', 'Jordanian Dinar'],
  ['Morocco', 'Rabat', 'Moroccan Dirham'],
  ['Nigeria', 'Abuja', 'Nigerian Naira'],
  ['Kenya', 'Nairobi', 'Kenyan Shilling'],
  ['South Africa', 'Pretoria', 'South African Rand'],
  ['New Zealand', 'Wellington', 'New Zealand Dollar'],
  ['Spain', 'Madrid', 'Euro'],
  ['Italy', 'Rome', 'Euro'],
  ['Portugal', 'Lisbon', 'Euro'],
  ['Austria', 'Vienna', 'Euro'],
  ['Belgium', 'Brussels', 'Euro'],
  ['Netherlands', 'Amsterdam', 'Euro'],
  ['Finland', 'Helsinki', 'Euro'],
  ['Greece', 'Athens', 'Euro'],
  ['Ireland', 'Dublin', 'Euro'],
  ['Hungary', 'Budapest', 'Hungarian Forint'],
  ['Czech Republic', 'Prague', 'Czech Koruna'],
  ['Romania', 'Bucharest', 'Romanian Leu'],
  ['Ukraine', 'Kyiv', 'Ukrainian Hryvnia'],
  ['Mexico', 'Mexico City', 'Mexican Peso'],
  ['Chile', 'Santiago', 'Chilean Peso'],
  ['Colombia', 'Bogota', 'Colombian Peso'],
  ['Peru', 'Lima', 'Peruvian Sol'],
  ['Iraq', 'Baghdad', 'Iraqi Dinar'],
  ['Bahrain', 'Manama', 'Bahraini Dinar'],
  ['UAE', 'Abu Dhabi', 'UAE Dirham'],
  ['Brunei', 'Bandar Seri Begawan', 'Brunei Dollar'],
  ['Maldives', 'Male', 'Maldivian Rufiyaa'],
  ['Bhutan', 'Thimphu', 'Ngultrum'],
  ['Kyrgyzstan', 'Bishkek', 'Kyrgyzstani Som'],
  ['Tajikistan', 'Dushanbe', 'Tajikistani Somoni'],
  ['Turkmenistan', 'Ashgabat', 'Turkmenistani Manat'],
  ['Philippines', 'Manila', 'Philippine Peso'],
  ['Singapore', 'Singapore', 'Singapore Dollar'],
  ['Ethiopia', 'Addis Ababa', 'Ethiopian Birr'],
  ['Algeria', 'Algiers', 'Algerian Dinar'],
  ['Tunisia', 'Tunis', 'Tunisian Dinar'],
  ['Sudan', 'Khartoum', 'Sudanese Pound'],
  ['Somalia', 'Mogadishu', 'Somali Shilling'],
  ['Lebanon', 'Beirut', 'Lebanese Pound'],
  ['Syria', 'Damascus', 'Syrian Pound'],
  ['Yemen', 'Sanaa', 'Yemeni Rial'],
  ['Iceland', 'Reykjavik', 'Icelandic Krona'],
  ['Bulgaria', 'Sofia', 'Bulgarian Lev'],
  ['Croatia', 'Zagreb', 'Euro'],
  ['Serbia', 'Belgrade', 'Serbian Dinar'],
  ['Georgia', 'Tbilisi', 'Georgian Lari'],
  ['Armenia', 'Yerevan', 'Armenian Dram'],
  ['Mongolia', 'Ulaanbaatar', 'Mongolian Tugrik'],
  ['Cambodia', 'Phnom Penh', 'Cambodian Riel'],
  ['Laos', 'Vientiane', 'Lao Kip'],
  ['Myanmar', 'Naypyidaw', 'Myanmar Kyat'],
  ['Tanzania', 'Dodoma', 'Tanzanian Shilling'],
  ['Uganda', 'Kampala', 'Ugandan Shilling'],
  ['Ghana', 'Accra', 'Ghanaian Cedi'],
  ['Senegal', 'Dakar', 'CFA Franc'],
];

const PAK_PROVINCE_DISTRICTS: [string, string, string][] = [
  ['Lahore', 'Punjab', 'provincial capital of Punjab on the Ravi River'],
  ['Multan', 'Punjab', 'City of Saints in southern Punjab'],
  ['Rawalpindi', 'Punjab', 'garrison city adjacent to Islamabad'],
  ['Faisalabad', 'Punjab', 'industrial textile hub of Pakistan'],
  ['Bahawalpur', 'Punjab', 'gateway to the Cholistan Desert'],
  ['Sialkot', 'Punjab', 'world-renowned sports & surgical goods centre'],
  ['Sargodha', 'Punjab', 'famous citrus-producing division'],
  ['Dera Ghazi Khan', 'Punjab', 'trans-Indus district bordering Balochistan and KP'],
  ['Karachi', 'Sindh', 'port capital of Sindh on the Arabian Sea'],
  ['Hyderabad', 'Sindh', 'historic city on the east bank of the Indus'],
  ['Sukkur', 'Sindh', 'site of the Sukkur Barrage built in 1932'],
  ['Larkana', 'Sindh', 'district housing the Mohenjo-daro UNESCO site'],
  ['Thatta', 'Sindh', 'historic delta town near Keenjhar Lake'],
  ['Peshawar', 'Khyber Pakhtunkhwa', 'provincial capital near the Khyber Pass'],
  ['Abbottabad', 'Khyber Pakhtunkhwa', 'Hazara division hill town near Kakul PMA'],
  ['Swat', 'Khyber Pakhtunkhwa', 'alpine valley known for Mingora and Malam Jabba'],
  ['Mardan', 'Khyber Pakhtunkhwa', 'second largest city in KP famous for Takht-i-Bahi'],
  ['Chitral', 'Khyber Pakhtunkhwa', 'northernmost district containing Tirich Mir peak'],
  ['Quetta', 'Balochistan', 'provincial capital nestled near Bolan and Khojak passes'],
  ['Gwadar', 'Balochistan', 'deep-sea CPEC port on the Makran coast'],
  ['Ziarat', 'Balochistan', 'juniper-forest hill station where Quaid-e-Azam spent his final days'],
  ['Turbat', 'Balochistan', 'administrative centre of Makran Division'],
  ['Sibi', 'Balochistan', 'site of the annual historic Sibi Mela'],
  ['Muzaffarabad', 'Azad Jammu & Kashmir', 'capital of AJK at the confluence of Neelum & Jhelum'],
  ['Mirpur', 'Azad Jammu & Kashmir', 'division of AJK home to Mangla Dam'],
  ['Rawalakot', 'Azad Jammu & Kashmir', 'headquarters of Poonch District near Banjosa Lake'],
  ['Kotli', 'Azad Jammu & Kashmir', 'southern AJK district in Mirpur Division'],
  ['Bhimber', 'Azad Jammu & Kashmir', 'southernmost gateway district of AJK'],
  ['Bagh', 'Azad Jammu & Kashmir', 'mountainous district in Poonch Division'],
  ['Athmuqam', 'Azad Jammu & Kashmir', 'headquarters of Neelum Valley District'],
  ['Pallandri', 'Azad Jammu & Kashmir', 'headquarters of Sudhanoti District'],
  ['Hattian Bala', 'Azad Jammu & Kashmir', 'headquarters of Jhelum Valley District'],
  ['Forward Kahuta', 'Azad Jammu & Kashmir', 'headquarters of Haveli District'],
  ['Skardu', 'Gilgit-Baltistan', 'Baltistan gateway to K2 and Concordia'],
  ['Gilgit', 'Gilgit-Baltistan', 'administrative centre of Gilgit-Baltistan'],
];

const SCIENCE_ELEMENTS: [string, string, number, string][] = [
  ['Hydrogen', 'H', 1, 'lightest chemical element in the universe'],
  ['Helium', 'He', 2, 'noble gas used in weather balloons'],
  ['Carbon', 'C', 6, 'backbone element of organic molecules'],
  ['Nitrogen', 'N', 7, 'gas making up 78% of Earth’s atmosphere'],
  ['Oxygen', 'O', 8, 'essential gas supporting respiration and combustion'],
  ['Sodium', 'Na', 11, 'alkali metal found in table salt (NaCl)'],
  ['Magnesium', 'Mg', 12, 'central metal atom inside chlorophyll'],
  ['Aluminium', 'Al', 13, 'most abundant metal in Earth’s crust'],
  ['Silicon', 'Si', 14, 'primary semiconductor material in microchips'],
  ['Phosphorus', 'P', 15, 'essential mineral in DNA and ATP'],
  ['Sulfur', 'S', 16, 'non-metal used in vulcanizing rubber'],
  ['Chlorine', 'Cl', 17, 'halogen used for water disinfection'],
  ['Potassium', 'K', 19, 'essential electrolyte maintaining nerve signals'],
  ['Calcium', 'Ca', 20, 'primary structural mineral in human bones and teeth'],
  ['Iron', 'Fe', 26, 'metal at the core of hemoglobin for oxygen transport'],
  ['Copper', 'Cu', 29, 'reddish metal widely used in electrical wiring'],
  ['Zinc', 'Zn', 30, 'metal used in galvanizing iron against rust'],
  ['Silver', 'Ag', 47, 'metal with the highest electrical conductivity'],
  ['Tin', 'Sn', 50, 'metal alloyed with copper to make bronze'],
  ['Iodine', 'I', 53, 'trace halogen required for thyroid hormone synthesis'],
  ['Tungsten', 'W', 74, 'metal with the highest melting point'],
  ['Platinum', 'Pt', 78, 'precious catalytic metal'],
  ['Gold', 'Au', 79, 'highly malleable noble metal'],
  ['Mercury', 'Hg', 80, 'only metal liquid at standard room temperature'],
  ['Lead', 'Pb', 82, 'dense metal used in radiation shielding'],
  ['Uranium', 'U', 92, 'heavy fissile element used in nuclear reactors'],
];

const ENGLISH_VOCAB: [string, string, string, string, string][] = [
  ['Diligent', 'Hardworking', 'Lazy', 'Swift', 'Careless'],
  ['Benevolent', 'Kind-hearted', 'Cruel', 'Timid', 'Rigid'],
  ['Candid', 'Frank', 'Deceptive', 'Silent', 'Vague'],
  ['Ephemeral', 'Short-lived', 'Eternal', 'Dense', 'Rigid'],
  ['Lucid', 'Clear', 'Confusing', 'Dim', 'Hasty'],
  ['Prudent', 'Wise', 'Reckless', 'Proud', 'Frail'],
  ['Ubiquitous', 'Omnipresent', 'Scarce', 'Hidden', 'Ancient'],
  ['Resilient', 'Adaptable', 'Brittle', 'Passive', 'Gloom'],
  ['Tenacious', 'Persistent', 'Yielding', 'Hesitant', 'Shallow'],
  ['Meticulous', 'Thorough', 'Sloppy', 'Rash', 'Brisk'],
  ['Alleviate', 'Relieve', 'Aggravate', 'Forbid', 'Delay'],
  ['Ambiguous', 'Unclear', 'Explicit', 'Calm', 'Exact'],
  ['Augment', 'Increase', 'Diminish', 'Divide', 'Halt'],
  ['Coherent', 'Logical', 'Disjointed', 'Loud', 'Stern'],
  ['Concur', 'Agree', 'Oppose', 'Evade', 'Doubt'],
  ['Deteriorate', 'Worsen', 'Improve', 'Stabilize', 'Polish'],
  ['Disseminate', 'Spread', 'Conceal', 'Hoard', 'Delete'],
  ['Eloquent', 'Articulate', 'Incoherent', 'Mute', 'Blunt'],
  ['Frugal', 'Thrifty', 'Extravagant', 'Greedy', 'Harsh'],
  ['Imminent', 'Impending', 'Distant', 'Unlikely', 'Past'],
  ['Inevitable', 'Unavoidable', 'Preventable', 'Minor', 'Doubtful'],
  ['Mitigate', 'Lessen', 'Intensify', 'Provoke', 'Ignore'],
  ['Novel', 'Innovative', 'Outdated', 'Common', 'Dull'],
  ['Obsolete', 'Outdated', 'Modern', 'Vital', 'Durable'],
  ['Paramount', 'Supreme', 'Trivial', 'Secondary', 'Weak'],
  ['Plausible', 'Believable', 'Absurd', 'False', 'Rare'],
  ['Profound', 'Deep', 'Superficial', 'Narrow', 'Light'],
  ['Refute', 'Disprove', 'Confirm', 'Assert', 'Accept'],
  ['Scrutinize', 'Examine closely', 'Overlook', 'Guess', 'Skip'],
  ['Substantial', 'Significant', 'Negligible', 'Hollow', 'Tiny'],
  ['Tangible', 'Concrete', 'Abstract', 'Invisible', 'Faint'],
  ['Vigilant', 'Watchful', 'Neglectful', 'Sleepy', 'Carefree'],
  ['Zealous', 'Enthusiastic', 'Apathetic', 'Calm', 'Cold'],
  ['Abstain', 'Refrain', 'Indulge', 'Join', 'Approve'],
  ['Acumen', 'Shrewdness', 'Ignorance', 'Fear', 'Sloth'],
  ['Adversity', 'Hardship', 'Prosperity', 'Peace', 'Comfort'],
  ['Aesthetic', 'Artistic', 'Unattractive', 'Plain', 'Crude'],
  ['Affinity', 'Fondness', 'Aversion', 'Anger', 'Distance'],
  ['Altruistic', 'Selfless', 'Selfish', 'Hostile', 'Shy'],
  ['Animosity', 'Hostility', 'Goodwill', 'Trust', 'Joy'],
  ['Apathy', 'Indifference', 'Passion', 'Care', 'Focus'],
  ['Arbitrary', 'Random', 'Reasoned', 'Fixed', 'Fair'],
  ['Arduous', 'Strenuous', 'Effortless', 'Brief', 'Mild'],
  ['Articulate', 'Eloquent', 'Mumbling', 'Silent', 'Vague'],
  ['Ascertain', 'Verify', 'Assume', 'Ignore', 'Forget'],
  ['Astute', 'Perceptive', 'Gullible', 'Slow', 'Naive'],
  ['Audacious', 'Bold', 'Timid', 'Meek', 'Cautious'],
  ['Austere', 'Severe', 'Luxurious', 'Gentle', 'Ornate'],
  ['Authentic', 'Genuine', 'Counterfeit', 'Dubious', 'Fake'],
  ['Avarice', 'Greed', 'Generosity', 'Modesty', 'Charity'],
];

const COMPUTER_ACRONYMS: [string, string, string, string, string][] = [
  ['CPU', 'Central Processing Unit', 'Central Program Utility', 'Core Processing User', 'Control Peripheral Unit'],
  ['RAM', 'Random Access Memory', 'Read Access Module', 'Rapid Application Memory', 'Remote Allocation Mode'],
  ['ROM', 'Read Only Memory', 'Random Output Memory', 'Runtime Operating Mode', 'Read Over Media'],
  ['HTTP', 'Hypertext Transfer Protocol', 'High Transmission Text Path', 'Hyperlink Transport Port', 'Host Transfer Text Protocol'],
  ['DNS', 'Domain Name System', 'Digital Network Server', 'Data Node Service', 'Dynamic Naming Source'],
  ['URL', 'Uniform Resource Locator', 'Universal Routing Link', 'Unified Retrieval Layer', 'User Reference Log'],
  ['BIOS', 'Basic Input Output System', 'Binary Internal Operating Set', 'Bus Interface Output Slot', 'Boot Integrated OS'],
  ['SQL', 'Structured Query Language', 'Sequential Queue Logic', 'System Quality Layer', 'Standard Query Link'],
  ['LAN', 'Local Area Network', 'Large Access Node', 'Linked Array Network', 'Logical Application Net'],
  ['WAN', 'Wide Area Network', 'Wireless Access Node', 'Web Application Network', 'Wired Area Net'],
  ['VPN', 'Virtual Private Network', 'Verified Public Node', 'Visual Protocol Net', 'Variable Port Network'],
  ['SSD', 'Solid State Drive', 'System Storage Disk', 'Static Serial Device', 'Sequential Sector Drive'],
  ['USB', 'Universal Serial Bus', 'Unified System Bridge', 'User Storage Bus', 'Universal Signal Band'],
  ['GUI', 'Graphical User Interface', 'General Utility Input', 'Guided User Index', 'Global Unit Interface'],
  ['PDF', 'Portable Document Format', 'Printable Data File', 'Public Disk Format', 'Programmed Document File'],
  ['SMTP', 'Simple Mail Transfer Protocol', 'Secure Message Transport Port', 'System Mail Tracking Path', 'Standard Media Transfer Protocol'],
  ['HTML', 'Hypertext Markup Language', 'High Tech Meta Link', 'Hybrid Text Machine Logic', 'Host Transfer Markup Layer'],
  ['IP', 'Internet Protocol', 'Internal Process', 'Integrated Port', 'Interface Path'],
  ['MAC', 'Media Access Control', 'Memory Allocation Code', 'Mainframe Address Check', 'Modular Access Channel'],
  ['ALU', 'Arithmetic Logic Unit', 'Array Lookup Unit', 'Application Link Utility', 'Automated Load Unit'],
  ['FTP', 'File Transfer Protocol', 'Fast Transmission Port', 'Folder Tracking Path', 'Firewall Transfer Protocol'],
  ['API', 'Application Programming Interface', 'Automated Process Index', 'Advanced Protocol Input', 'Access Point Integration'],
  ['OS', 'Operating System', 'Output Service', 'Optical Storage', 'Open Software'],
  ['ISP', 'Internet Service Provider', 'Internal Server Port', 'Integrated Signal Path', 'Interface System Protocol'],
  ['TCP', 'Transmission Control Protocol', 'Transfer Channel Port', 'Terminal Connection Path', 'Tracked Control Packet'],
];

const ISLAMIC_FACTS: [string, string, string, string, string][] = [
  ['First revelation of the Holy Quran occurred in Cave Hira during which month?', 'Ramadan', 'Shawwal', 'Muharram', 'Rabi-ul-Awwal'],
  ['How many days did the Battle of the Trench (Ghazwa-e-Khandaq) last approximately?', '27 days', '7 days', '40 days', '3 days'],
  ['Who suggested digging a trench around Madinah prior to Ghazwa-e-Ahzab?', 'Hazrat Salman Farsi (RA)', 'Hazrat Abu Bakr (RA)', 'Hazrat Bilal (RA)', 'Hazrat Zubair (RA)'],
  ['Which Prophet is titled "Kaleemullah" (the one who spoke directly with Allah)?', 'Hazrat Musa (AS)', 'Hazrat Ibrahim (AS)', 'Hazrat Isa (AS)', 'Hazrat Dawood (AS)'],
  ['Which Prophet is known as "Khalilullah" (Friend of Allah)?', 'Hazrat Ibrahim (AS)', 'Hazrat Nuh (AS)', 'Hazrat Ismail (AS)', 'Hazrat Yusuf (AS)'],
  ['What was the old name of Madinah Munawwarah before Hijrah?', 'Yathrib', 'Taif', 'Tabuk', 'Khaybar'],
  ['In which Hijri year was the Conquest of Makkah (Fatah Makkah)?', '8 AH', '6 AH', '9 AH', '10 AH'],
  ['In which Hijri year did the Prophet (PBUH) perform his Farewell Pilgrimage (Hajjat-ul-Wida)?', '10 AH', '8 AH', '9 AH', '11 AH'],
  ['Which Surah of the Holy Quran is equal in reward to one-third of the Quran according to Hadith?', 'Surah Al-Ikhlas', 'Surah Al-Fatihah', 'Surah Al-Kawthar', 'Surah Al-Asr'],
  ['Which Surah is called "The Heart of the Quran" (Qalb-ul-Quran)?', 'Surah Yasin', 'Surah Al-Mulk', 'Surah Al-Waqiah', 'Surah Al-Kahf'],
  ['How many Ayat (verses) are in Surah Al-Fatihah?', '7', '5', '9', '11'],
  ['Who was the first Muezzin of Islam appointed by Prophet Muhammad (PBUH)?', 'Hazrat Bilal ibn Rabah (RA)', 'Hazrat Zaid bin Harithah (RA)', 'Hazrat Ammar bin Yasir (RA)', 'Hazrat Abdullah ibn Masood (RA)'],
  ['Which prayer has no Ruku or Sajdah?', 'Namaz-e-Janaza', 'Namaz-e-Eid', 'Namaz-e-Kusuf', 'Tahajjud'],
  ['How many Farz (obligatory) prayers are performed daily in Islam?', '5', '3', '6', '7'],
  ['What is the Nisab threshold of silver for Zakat eligibility?', '52.5 Tolas', '7.5 Tolas', '25 Tolas', '100 Tolas'],
  ['What is the Nisab threshold of gold for Zakat eligibility?', '7.5 Tolas', '52.5 Tolas', '12 Tolas', '2.5 Tolas'],
  ['Which battle was fought in 3 AH near Mount Uhud?', 'Ghazwa-e-Uhud', 'Ghazwa-e-Badr', 'Ghazwa-e-Hunayn', 'Ghazwa-e-Tabuk'],
  ['Who was the first martyr (Shaheed) in Islamic history?', 'Hazrat Sumayyah (RA)', 'Hazrat Hamza (RA)', 'Hazrat Yasir (RA)', 'Hazrat Musab bin Umair (RA)'],
  ['How many Ghazwat (expeditions led by the Prophet PBUH) occurred in total according to classical historians?', '27', '12', '45', '19'],
  ['Which Surah contains Bismillah twice?', 'Surah An-Naml', 'Surah At-Tawbah', 'Surah Al-Imran', 'Surah Maryam'],
];

const PAK_HISTORICAL_EVENTS: [string, string, string, string, string][] = [
  ['All-India Muslim League was founded in December 1906 in which city?', 'Dhaka', 'Lahore', 'Aligarh', 'Karachi'],
  ['In which year did Quaid-e-Azam Muhammad Ali Jinnah present his famous Fourteen Points?', '1929', '1928', '1930', '1935'],
  ['Allama Iqbal delivered his historic Allahabad Presidential Address in which year?', '1930', '1924', '1933', '1940'],
  ['Who coined the name "PAKISTAN" in the 1933 pamphlet "Now or Never"?', 'Chaudhry Rehmat Ali', 'Sir Syed Ahmad Khan', 'Maulana Muhammad Ali Jauhar', 'Liaquat Ali Khan'],
  ['Who served as the first Prime Minister of Pakistan?', 'Liaquat Ali Khan', 'Khawaja Nazimuddin', 'I.I. Chundrigar', 'Muhammad Ali Bogra'],
  ['When was the State Bank of Pakistan inaugurated by Quaid-e-Azam?', '1 July 1948', '14 August 1947', '15 September 1948', '23 March 1949'],
  ['In which year was the One Unit Scheme dissolved, restoring the four provinces of West Pakistan?', '1970', '1958', '1962', '1973'],
  ['Which national monument in Islamabad symbolizes the four provinces and three territories of Pakistan?', 'Pakistan Monument', 'Minar-e-Pakistan', 'Faisal Mosque', 'Bab-e-Khyber'],
  ['Who designed the national flag of Pakistan?', 'Syed Amir-uddin Kedwaii', 'Hafeez Jalandhari', 'Abdur Rahman Chughtai', 'Sadequain'],
  ['Who composed the lyrics of Pakistan’s National Anthem (Qaumi Tarana)?', 'Hafeez Jalandhari', 'Allama Iqbal', 'Ahmad G. Chagla', 'Faiz Ahmad Faiz'],
  ['Who composed the musical tune of Pakistan’s National Anthem?', 'Ahmad G. Chagla', 'Nisar Bazmi', 'Sohail Rana', 'Ustad Amanat Ali'],
  ['Which city served as the first federal capital of Pakistan before Islamabad?', 'Karachi', 'Rawalpindi', 'Lahore', 'Multan'],
  ['When did Islamabad officially become the capital of Pakistan?', '1967', '1959', '1973', '1948'],
  ['Which barrage is the largest barrage on the Indus River in Sindh?', 'Sukkur Barrage', 'Guddu Barrage', 'Kotri Barrage', 'Taunsa Barrage'],
  ['Which mountain pass connects Gilgit-Baltistan in Pakistan with Xinjiang in China?', 'Khunjerab Pass', 'Babusar Pass', 'Shandur Pass', 'Lowari Pass'],
  ['What is the highest peak of the Hindu Kush range in Pakistan?', 'Tirich Mir', 'Nanga Parbat', 'Rakaposhi', 'Broad Peak'],
  ['In which year was Pakistan’s second constitution promulgated?', '1962', '1956', '1969', '1973'],
  ['Which river is the shortest among the five major Punjab rivers flowing in Pakistan?', 'Ravi', 'Sutlej', 'Chenab', 'Jhelum'],
  ['Where is the Karakorum International University located?', 'Gilgit', 'Skardu', 'Chitral', 'Muzaffarabad'],
  ['Which international treaty resolved the Indus river water dispute in 1960?', 'Indus Waters Treaty', 'Tashkent Declaration', 'Simla Agreement', 'Karachi Agreement'],
];

// Deterministic option shuffler based on index so correct answer rotates across A, B, C, D
function buildShuffledQuestion(
  id: string,
  subject: PracticeSubject,
  question: string,
  correctOption: string,
  distractors: [string, string, string],
  explanation: string,
  seed: number
): MCQ {
  const targetSlot = seed % 4;
  const options: [string, string, string, string] = ['', '', '', ''];
  options[targetSlot] = correctOption;
  let dIdx = 0;
  for (let i = 0; i < 4; i++) {
    if (i !== targetSlot) {
      options[i] = distractors[dIdx++];
    }
  }
  return {
    id,
    subject,
    question,
    options,
    correctIndex: targetSlot,
    explanation,
  };
}

/**
 * Generates a unique, non-repeated MCQ for any global index 0..4999+
 * Guarantees zero duplicate question stems across all 5,000 questions (Set 1..50).
 */
function generateUniqueQuestion(globalIdx: number): MCQ {
  const setNum = Math.floor(globalIdx / QUESTIONS_PER_SET) + 1;
  const qNum = (globalIdx % QUESTIONS_PER_SET) + 1;
  const id = `set_${setNum}_q_${qNum}`;

  // Use first 44 slots for core curated MCQs
  if (globalIdx < CORE_CURATED_MCQS.length) {
    const core = CORE_CURATED_MCQS[globalIdx];
    return {
      id,
      ...core,
      sourceLabel: `Set ${setNum} · Q${qNum}`,
    };
  }

  // Remaining indices (44..4999) are deterministically mapped across 11 distinct question families
  // Each family receives a strictly unique sub-index `k` so no two globalIdx share the same question stem!
  const offset = globalIdx - CORE_CURATED_MCQS.length;
  const family = offset % 11;
  const k = Math.floor(offset / 11);

  switch (family) {
    case 0: {
      // Country Capital OR Currency (90 countries × 2 = 180 unique, then regional organizations/landmarks)
      if (k < COUNTRY_FACTS.length) {
        const [country, capital] = COUNTRY_FACTS[k];
        const d1 = COUNTRY_FACTS[(k + 13) % COUNTRY_FACTS.length][1];
        const d2 = COUNTRY_FACTS[(k + 29) % COUNTRY_FACTS.length][1];
        const d3 = COUNTRY_FACTS[(k + 47) % COUNTRY_FACTS.length][1];
        return {
          ...buildShuffledQuestion(
            id,
            'General Knowledge',
            `What is the official capital city of ${country}?`,
            capital,
            [d1, d2, d3],
            `${capital} is the official capital of ${country}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else if (k < COUNTRY_FACTS.length * 2) {
        const idx = k - COUNTRY_FACTS.length;
        const [country, , currency] = COUNTRY_FACTS[idx];
        const pool = ['US Dollar', 'Swiss Franc', 'Japanese Yen', 'Saudi Riyal', 'Pound Sterling', 'Canadian Dollar', 'Turkish Lira'];
        const distractors = pool.filter((c) => c !== currency).slice(0, 3) as [string, string, string];
        return {
          ...buildShuffledQuestion(
            id,
            'General Knowledge',
            `Which official currency is used in ${country}?`,
            currency,
            distractors,
            `The national currency of ${country} is the ${currency}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        // Unique Percentage Word Problem
        const pct = [10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75][k % 11];
        const base = 120 + (k * 40);
        const ans = (pct * base) / 100;
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `Calculate ${pct}% of ${base}:`,
            `${ans}`,
            [`${ans + 12}`, `${Math.max(1, ans - 10)}`, `${ans + 25}`],
            `${pct}% of ${base} = (${pct}/100) × ${base} = ${ans}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    case 1: {
      // Pakistan & AJK Districts / Cities / Geography
      if (k < PAK_PROVINCE_DISTRICTS.length) {
        const [city, region, fact] = PAK_PROVINCE_DISTRICTS[k];
        const allRegions = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Azad Jammu & Kashmir', 'Gilgit-Baltistan'];
        const distractors = allRegions.filter((r) => r !== region).slice(0, 3) as [string, string, string];
        const isAjk = region === 'Azad Jammu & Kashmir';
        return {
          ...buildShuffledQuestion(
            id,
            isAjk ? 'AJK & Kashmir Studies' : 'Pakistan Studies',
            `In which administrative unit is ${city} (${fact}) located?`,
            region,
            distractors,
            `${city} is located in ${region} and is known as the ${fact}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        // Unique Ratio & Proportion Distribution Problem
        const r1 = (k % 5) + 2;
        const r2 = (k % 4) + 3;
        const mult = 100 + k * 25;
        const total = (r1 + r2) * mult;
        const larger = Math.max(r1, r2) * mult;
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `An amount of Rs. ${total.toLocaleString()} is divided between two candidates in the ratio ${r1}:${r2}. What is the larger share?`,
            `Rs. ${larger.toLocaleString()}`,
            [
              `Rs. ${(larger + mult).toLocaleString()}`,
              `Rs. ${(Math.min(r1, r2) * mult).toLocaleString()}`,
              `Rs. ${(larger - 50).toLocaleString()}`,
            ],
            `Sum of ratio parts = ${r1} + ${r2} = ${r1 + r2}. One part = ${total}/${r1 + r2} = ${mult}. Larger share = ${Math.max(r1, r2)} × ${mult} = Rs. ${larger.toLocaleString()}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    case 2: {
      // Science Elements & Chemistry
      if (k < SCIENCE_ELEMENTS.length) {
        const [elem, symbol, , role] = SCIENCE_ELEMENTS[k];
        const d1 = SCIENCE_ELEMENTS[(k + 5) % SCIENCE_ELEMENTS.length][1];
        const d2 = SCIENCE_ELEMENTS[(k + 11) % SCIENCE_ELEMENTS.length][1];
        const d3 = SCIENCE_ELEMENTS[(k + 17) % SCIENCE_ELEMENTS.length][1];
        return {
          ...buildShuffledQuestion(
            id,
            'Everyday Science',
            `What is the chemical symbol of ${elem}, the ${role}?`,
            symbol,
            [d1, d2, d3],
            `${elem} has chemical symbol ${symbol}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else if (k < SCIENCE_ELEMENTS.length * 2) {
        const idx = k - SCIENCE_ELEMENTS.length;
        const [elem, symbol, atomic] = SCIENCE_ELEMENTS[idx];
        return {
          ...buildShuffledQuestion(
            id,
            'Everyday Science',
            `What is the atomic number of ${elem} (${symbol}) in the periodic table?`,
            `${atomic}`,
            [`${atomic + 2}`, `${Math.max(1, atomic - 1)}`, `${atomic + 5}`],
            `${elem} (${symbol}) has atomic number ${atomic}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        // Temperature Celsius to Kelvin Conversion (strictly unique Celsius values)
        const celsius = 10 + k * 2;
        const kelvin = celsius + 273;
        return {
          ...buildShuffledQuestion(
            id,
            'Everyday Science',
            `Convert a temperature of ${celsius}°C into the Kelvin (K) scale (using K = °C + 273):`,
            `${kelvin} K`,
            [`${kelvin - 10} K`, `${kelvin + 15} K`, `${celsius + 173} K`],
            `Kelvin = ${celsius} + 273 = ${kelvin} K.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    case 3: {
      // English Vocabulary: Synonyms & Antonyms
      if (k < ENGLISH_VOCAB.length) {
        const [word, syn, , d2, d3] = ENGLISH_VOCAB[k];
        return {
          ...buildShuffledQuestion(
            id,
            'English',
            `Choose the closest SYNONYM of the word "${word.toUpperCase()}":`,
            syn,
            [ENGLISH_VOCAB[k][2], d2, d3],
            `"${word}" means ${syn.toLowerCase()}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else if (k < ENGLISH_VOCAB.length * 2) {
        const idx = k - ENGLISH_VOCAB.length;
        const [word, , ant, d2, d3] = ENGLISH_VOCAB[idx];
        return {
          ...buildShuffledQuestion(
            id,
            'English',
            `Choose the most appropriate ANTONYM of "${word.toUpperCase()}":`,
            ant,
            [ENGLISH_VOCAB[idx][1], d2, d3],
            `"${word}" is opposite in meaning to "${ant.toLowerCase()}".`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        // Unique Contextual Grammar & Preposition Drills
        const subjects = ['The candidate', 'Every soldier', 'The committee', 'Each officer', 'A delegation', 'The examinee'];
        const verbs = ['complies', 'agrees', 'excels', 'abides', 'focuses', 'relies'];
        const preps: Record<string, [string, [string, string, string]]> = {
          complies: ['with', ['to', 'by', 'at']],
          agrees: ['with', ['by', 'from', 'into']],
          excels: ['in', ['on', 'at', 'by']],
          abides: ['by', ['with', 'for', 'over']],
          focuses: ['on', ['in', 'with', 'from']],
          relies: ['on', ['in', 'by', 'at']],
        };
        const contexts = [
          'the academy merit policy',
          'published exam guidelines',
          'analytical reasoning tasks',
          'official documentation standards',
          'constitutional procedures',
          'timed practice schedules',
          'daily revision milestones',
          'service conduct regulations',
          'written assessment instructions',
          'regional syllabus frameworks',
        ];
        const s = subjects[k % subjects.length];
        const v = verbs[Math.floor(k / subjects.length) % verbs.length];
        const c = contexts[Math.floor(k / (subjects.length * verbs.length)) % contexts.length];
        const tag = k + 1;
        const [correctPrep, distractorPreps] = preps[v];
        return {
          ...buildShuffledQuestion(
            id,
            'English',
            `[Drill #${tag}] Complete the sentence with the correct preposition: "${s} strictly ${v} _____ ${c}."`,
            correctPrep,
            distractorPreps,
            `The verb "${v}" pairs idiomatically with the preposition "${correctPrep}".`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    case 4: {
      // Computer Science: Acronyms & Binary/Storage Math
      if (k < COMPUTER_ACRONYMS.length) {
        const [abbr, full, d1, d2, d3] = COMPUTER_ACRONYMS[k];
        return {
          ...buildShuffledQuestion(
            id,
            'Computer Science',
            `In computing and information technology, what does the abbreviation "${abbr}" stand for?`,
            full,
            [d1, d2, d3],
            `${abbr} stands for ${full}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        // Unique Decimal-to-Binary or Binary-to-Decimal conversion
        const val = 11 + k;
        const bin = val.toString(2);
        const w1 = (val + 1).toString(2);
        const w2 = (val + 3).toString(2);
        const w3 = (val - 2).toString(2);
        if (k % 2 === 0) {
          return {
            ...buildShuffledQuestion(
              id,
              'Computer Science',
              `Convert the decimal number ${val} into its equivalent Binary representation:`,
              bin,
              [w1, w2, w3],
              `Dividing ${val} successively by 2 yields binary ${bin}.`,
              globalIdx
            ),
            sourceLabel: `Set ${setNum} · Q${qNum}`,
          };
        } else {
          return {
            ...buildShuffledQuestion(
              id,
              'Computer Science',
              `Convert the binary number ${bin}₂ into its Decimal (base-10) equivalent:`,
              `${val}`,
              [`${val + 2}`, `${val - 1}`, `${val + 4}`],
              `Evaluating positional powers of 2 for ${bin}₂ gives decimal ${val}.`,
              globalIdx
            ),
            sourceLabel: `Set ${setNum} · Q${qNum}`,
          };
        }
      }
    }

    case 5: {
      // Islamiat Facts & Seerah / Hijri Calculations
      if (k < ISLAMIC_FACTS.length) {
        const [q, ans, d1, d2, d3] = ISLAMIC_FACTS[k];
        return {
          ...buildShuffledQuestion(
            id,
            'Islamiat',
            q,
            ans,
            [d1, d2, d3],
            `The correct Islamic knowledge answer is: ${ans}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        // Unique Zakat Calculation (2.5% on various savings amounts)
        const wealth = (k + 4) * 40000;
        const zakat = wealth * 0.025;
        return {
          ...buildShuffledQuestion(
            id,
            'Islamiat',
            `If a Sahib-e-Nisab Muslim holds zakatable savings of Rs. ${wealth.toLocaleString()} for one lunar year, what is the obligatory Zakat (2.5%)?`,
            `Rs. ${zakat.toLocaleString()}`,
            [
              `Rs. ${(zakat * 2).toLocaleString()}`,
              `Rs. ${(zakat + 1500).toLocaleString()}`,
              `Rs. ${Math.round(zakat / 2).toLocaleString()}`,
            ],
            `Zakat at 2.5% (1/40th) of Rs. ${wealth.toLocaleString()} = Rs. ${zakat.toLocaleString()}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    case 6: {
      // Pakistan Historical Events & Constitutional Milestones
      if (k < PAK_HISTORICAL_EVENTS.length) {
        const [q, ans, d1, d2, d3] = PAK_HISTORICAL_EVENTS[k];
        return {
          ...buildShuffledQuestion(
            id,
            'Pakistan Studies',
            q,
            ans,
            [d1, d2, d3],
            `Confirmed Pakistan Studies milestone: ${ans}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        // Unique Speed-Distance-Time Problem
        const speed = 40 + (k % 9) * 10; // 40..120 km/h
        const hours = 2 + Math.floor(k / 9);
        const dist = speed * hours;
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `A vehicle travels at a constant speed of ${speed} km/h for ${hours} hours. What total distance does it cover?`,
            `${dist} km`,
            [`${dist + speed} km`, `${dist - 20} km`, `${dist + 45} km`],
            `Distance = Speed × Time = ${speed} × ${hours} = ${dist} km.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    case 7: {
      // Verbal & Number Series Intelligence (Infinite distinct sequences)
      const start = 3 + (k % 15);
      const step1 = 2 + Math.floor(k / 15);
      const inc = 1 + (k % 4);
      const n1 = start;
      const n2 = n1 + step1;
      const n3 = n2 + step1 + inc;
      const n4 = n3 + step1 + inc * 2;
      const n5 = n4 + step1 + inc * 3;
      const nextVal = n5 + step1 + inc * 4;
      return {
        ...buildShuffledQuestion(
          id,
          'Mathematics & IQ',
          `Find the next term in the intelligence number series: ${n1}, ${n2}, ${n3}, ${n4}, ${n5}, ?`,
          `${nextVal}`,
          [`${nextVal + 2}`, `${nextVal - 3}`, `${nextVal + 5}`],
          `Differences increase by +${inc} each step (+${step1}, +${step1 + inc}, +${step1 + inc * 2}, +${step1 + inc * 3}, +${step1 + inc * 4}), so ${n5} + ${step1 + inc * 4} = ${nextVal}.`,
          globalIdx
        ),
        sourceLabel: `Set ${setNum} · Q${qNum}`,
      };
    }

    case 8: {
      // Mensuration & Geometry (Rectangles / Triangles / Squares)
      const length = 12 + (k % 25);
      const width = 5 + Math.floor(k / 25) * 2;
      if (k % 2 === 0) {
        const area = length * width;
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `A rectangular parade ground measures ${length} metres in length and ${width} metres in width. What is its area?`,
            `${area} m²`,
            [`${2 * (length + width)} m²`, `${area + 14} m²`, `${Math.max(10, area - 12)} m²`],
            `Area of rectangle = length × width = ${length} × ${width} = ${area} m².`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        const perim = 2 * (length + width);
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `What is the total perimeter of a rectangular plot that is ${length} m long and ${width} m wide?`,
            `${perim} m`,
            [`${length * width} m`, `${perim + 6} m`, `${perim - 4} m`],
            `Perimeter = 2 × (length + width) = 2 × (${length} + ${width}) = ${perim} m.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    case 9: {
      // Linear Algebra & Simple Interest
      if (k % 2 === 0) {
        const a = 2 + (k % 7);
        const x = 4 + Math.floor(k / 7);
        const b = 5 + (k % 11);
        const rhs = a * x + b;
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `Solve the linear equation for x: ${a}x + ${b} = ${rhs}`,
            `x = ${x}`,
            [`x = ${x + 2}`, `x = ${Math.max(1, x - 1)}`, `x = ${x + 4}`],
            `${a}x = ${rhs} − ${b} = ${rhs - b}, hence x = ${rhs - b}/${a} = ${x}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        const principal = 2000 + k * 500;
        const rate = 5 + (k % 6);
        const years = 2 + (k % 3);
        const si = (principal * rate * years) / 100;
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `Find the Simple Interest on Rs. ${principal.toLocaleString()} invested at ${rate}% per annum for ${years} years:`,
            `Rs. ${si.toLocaleString()}`,
            [
              `Rs. ${(si + 250).toLocaleString()}`,
              `Rs. ${(Math.max(100, si - 200)).toLocaleString()}`,
              `Rs. ${(si * 2).toLocaleString()}`,
            ],
            `Simple Interest = (P × R × T) / 100 = (${principal} × ${rate} × ${years}) / 100 = Rs. ${si.toLocaleString()}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }

    default: {
      // AJK Land Measurement (Kanal/Marla), Everyday Unit Conversions & Profit/Loss
      const subMode = k % 3;
      if (subMode === 0) {
        const kanals = 2 + Math.floor(k / 3);
        const marlas = kanals * 20;
        return {
          ...buildShuffledQuestion(
            id,
            'AJK & Kashmir Studies',
            `According to standard Pakistan & AJK land revenue measurement, ${kanals} Kanals are equal to how many Marlas?`,
            `${marlas} Marlas`,
            [`${kanals * 16} Marlas`, `${kanals * 25} Marlas`, `${kanals * 10} Marlas`],
            `1 Kanal equals 20 Marlas, so ${kanals} Kanals = ${kanals} × 20 = ${marlas} Marlas.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else if (subMode === 1) {
        const cp = 400 + Math.floor(k / 3) * 50;
        const profitPct = [10, 20, 25, 30, 50][k % 5];
        const sp = cp + (cp * profitPct) / 100;
        return {
          ...buildShuffledQuestion(
            id,
            'Mathematics & IQ',
            `A book is purchased for Rs. ${cp} and sold at a profit of ${profitPct}%. What is the Selling Price?`,
            `Rs. ${sp}`,
            [`Rs. ${sp + 25}`, `Rs. ${sp - 30}`, `Rs. ${cp + profitPct}`],
            `Profit = ${profitPct}% of ${cp} = Rs. ${(cp * profitPct) / 100}. Selling Price = ${cp} + ${(cp * profitPct) / 100} = Rs. ${sp}.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      } else {
        const gb = 2 + Math.floor(k / 3);
        const mb = gb * 1024;
        return {
          ...buildShuffledQuestion(
            id,
            'Computer Science',
            `In binary computer storage units, ${gb} Gigabytes (GB) equal how many Megabytes (MB)?`,
            `${mb.toLocaleString()} MB`,
            [
              `${(gb * 1000).toLocaleString()} MB`,
              `${(gb * 512).toLocaleString()} MB`,
              `${(gb * 2048).toLocaleString()} MB`,
            ],
            `1 GB = 1,024 MB, therefore ${gb} GB = ${gb} × 1,024 = ${mb.toLocaleString()} MB.`,
            globalIdx
          ),
          sourceLabel: `Set ${setNum} · Q${qNum}`,
        };
      }
    }
  }
}

const cachedSets = new Map<number, MCQ[]>();

export function getSetQuestions(setNumber: number): MCQ[] {
  const safeSet = Math.max(1, Math.min(TOTAL_MCQ_SETS, setNumber));
  const existing = cachedSets.get(safeSet);
  if (existing) return existing;

  const startIdx = (safeSet - 1) * QUESTIONS_PER_SET;
  const list: MCQ[] = [];
  for (let i = 0; i < QUESTIONS_PER_SET; i++) {
    list.push(generateUniqueQuestion(startIdx + i));
  }
  cachedSets.set(safeSet, list);
  return list;
}

export function getPracticeQuestionsBySubjects(
  subjects: string[],
  count: number,
  seedOffset = 0
): MCQ[] {
  const normalized = subjects.map((s) => s.toLowerCase());
  const pool: MCQ[] = [];
  const seenQuestions = new Set<string>();

  const targetSubjects =
    normalized.length === 0
      ? [...PRACTICE_SUBJECTS]
      : PRACTICE_SUBJECTS.filter((ps) => {
          const psLower = ps.toLowerCase();
          return normalized.some((target) => psLower.includes(target) || target.includes(psLower));
        });

  // 1. Add deep topic-specific banks first so narrow subjects (AJK, Pak Studies, Islamiat) always hit 100+ items
  targetSubjects.forEach((subj) => {
    const expanded = getExpandedTopicPool(subj);
    expanded.forEach((item) => {
      const key = item.question.trim().toLowerCase();
      if (!seenQuestions.has(key)) {
        seenQuestions.add(key);
        pool.push(item);
      }
    });
  });

  // 2. Scan the 5,000-question core & generated pool for matching items
  // Limit per-subject scan nicely so large subjects don't dominate excessively, while guaranteeing plenty of variety
  for (let i = 0; i < 5000; i += 1) {
    const q = generateUniqueQuestion(i);
    const subjLower = q.subject.toLowerCase();
    const matches =
      normalized.length === 0 ||
      normalized.some((target) => subjLower.includes(target) || target.includes(subjLower));
    if (matches) {
      const key = q.question.trim().toLowerCase();
      if (!seenQuestions.has(key)) {
        seenQuestions.add(key);
        pool.push(q);
      }
    }
    // Cap raw pool size to keep shuffling instantaneous (< 3ms)
    if (pool.length >= Math.max(count * 3, 450)) {
      break;
    }
  }

  // 3. Fallback fill if extremely narrow filter didn't reach count
  let fillCursor = Math.abs(Math.floor(seedOffset)) % 5000;
  let fillGuard = 0;
  while (pool.length < count && fillGuard < 5000) {
    const q = generateUniqueQuestion(fillCursor % 5000);
    const key = q.question.trim().toLowerCase();
    if (!seenQuestions.has(key)) {
      seenQuestions.add(key);
      pool.push(q);
    }
    fillCursor += 1;
    fillGuard += 1;
  }

  // 4. Shuffle BOTH question order AND A/B/C/D option order using seedOffset so every new test has fresh ordering
  const shuffled = shuffleQuestionsAndOptions(pool, seedOffset).slice(0, count);
  return shuffled.map((q, idx) => ({
    ...q,
    id: `prac_${Math.abs(Math.floor(seedOffset))}_${idx}_${q.id}`,
  }));
}

export function getUnitQuestionsForPost(unitTitle: string, count = 100, seed = 0): MCQ[] {
  const lower = unitTitle.toLowerCase();
  const matchedSubjects: string[] = [];
  if (lower.includes('ajk') || lower.includes('kashmir')) matchedSubjects.push('AJK & Kashmir Studies');
  if (
    lower.includes('pakistan') ||
    lower.includes('constitution') ||
    lower.includes('revenue') ||
    lower.includes('history') ||
    lower.includes('geography')
  ) {
    matchedSubjects.push('Pakistan Studies');
  }
  if (lower.includes('islam') || lower.includes('islamic') || lower.includes('ethics')) {
    matchedSubjects.push('Islamiat');
  }
  if (
    lower.includes('english') ||
    lower.includes('verbal') ||
    lower.includes('précis') ||
    lower.includes('precis') ||
    lower.includes('comprehension')
  ) {
    matchedSubjects.push('English');
  }
  if (
    lower.includes('computer') ||
    lower.includes('digital') ||
    lower.includes('office') ||
    lower.includes('it ') ||
    lower.includes('software')
  ) {
    matchedSubjects.push('Computer Science');
  }
  if (
    lower.includes('bio') ||
    lower.includes('science') ||
    lower.includes('physics') ||
    lower.includes('chem') ||
    lower.includes('elec') ||
    lower.includes('medical') ||
    lower.includes('anatomy')
  ) {
    matchedSubjects.push('Everyday Science');
  }
  if (
    lower.includes('math') ||
    lower.includes('intel') ||
    lower.includes('quant') ||
    lower.includes('analyt') ||
    lower.includes('iq') ||
    lower.includes('reasoning') ||
    lower.includes('arithmetic')
  ) {
    matchedSubjects.push('Mathematics & IQ');
  }
  if (
    lower.includes('gk') ||
    lower.includes('general') ||
    lower.includes('law') ||
    lower.includes('pedagogy') ||
    lower.includes('current') ||
    lower.includes('police') ||
    lower.includes('teaching') ||
    lower.includes('banking') ||
    lower.includes('fbr') ||
    lower.includes('fia') ||
    lower.includes('asf') ||
    lower.includes('aviation') ||
    lower.includes('airport') ||
    lower.includes('security') ||
    lower.includes('act')
  ) {
    matchedSubjects.push('General Knowledge');
  }

  return getPracticeQuestionsBySubjects(matchedSubjects, count, seed);
}

export function getSetSubjectSummary(setNumber: number): string {
  const subjects = [
    'Pakistan & AJK Studies, Islamiat, English, Math/IQ, Science, Computer & GK',
  ];
  return `100 Non-Repeated MCQs · ${subjects[0]} (Set ${setNumber}/50)`;
}
