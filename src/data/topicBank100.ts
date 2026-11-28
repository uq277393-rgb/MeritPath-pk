import type { MCQ } from '../types/exam.ts';
import type { PracticeSubject } from './mcqBank5000.ts';

/**
 * Seeded PRNG (Mulberry32) so every new test attempt or seed generates
 * a repeatable-per-seed yet genuinely shuffled question AND option order.
 */
function createSeededRandom(seed: number): () => number {
  let state = (Math.floor(seed) ^ 0x9e3779b9) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleQuestionsAndOptions(questions: MCQ[], seed: number): MCQ[] {
  const rand = createSeededRandom(seed + 1337);
  const copy = questions.map((q) => {
    const indices = [0, 1, 2, 3];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const newOptions = [
      q.options[indices[0]],
      q.options[indices[1]],
      q.options[indices[2]],
      q.options[indices[3]],
    ] as [string, string, string, string];
    const newCorrectIndex = indices.indexOf(q.correctIndex);
    return {
      ...q,
      options: newOptions,
      correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    };
  });

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeMcq(
  id: string,
  subject: PracticeSubject,
  question: string,
  correct: string,
  d1: string,
  d2: string,
  d3: string,
  explanation: string
): MCQ {
  return {
    id,
    subject,
    question,
    options: [correct, d1, d2, d3],
    correctIndex: 0,
    explanation,
    sourceLabel: `${subject} Topic Bank`,
  };
}

const AJK_STATIC_FACTS: [string, string, string, string, string, string][] = [
  ['On which date was the Azad Government of the State of Jammu & Kashmir founded?', '24 October 1947', '14 August 1947', '5 February 1948', '23 March 1949', 'AJK was established on 24 October 1947 under Sardar Muhammad Ibrahim Khan.'],
  ['Who was the founding President of Azad Jammu & Kashmir?', 'Sardar Muhammad Ibrahim Khan', 'Chaudhry Ghulam Abbas', 'K.H. Khurshid', 'Sardar Abdul Qayyum Khan', 'Sardar Muhammad Ibrahim Khan became the first President of AJK in October 1947.'],
  ['Who served as the first Prime Minister of Azad Jammu & Kashmir under the parliamentary system?', 'Khan Abdul Hamid Khan', 'Sardar Sikandar Hayat Khan', 'Mumtaz Hussain Rathore', 'Barrister Sultan Mehmood', 'Khan Abdul Hamid Khan became the first Prime Minister of AJK under the 1974 Interim Constitution.'],
  ['How many administrative divisions are there in Azad Jammu & Kashmir?', '3 Divisions', '2 Divisions', '4 Divisions', '5 Divisions', 'AJK has 3 administrative divisions: Muzaffarabad, Mirpur, and Poonch.'],
  ['How many districts currently comprise Azad Jammu & Kashmir?', '10 Districts', '8 Districts', '12 Districts', '7 Districts', 'AJK comprises 10 districts across its three divisions.'],
  ['Which river joins the Jhelum River at Domel in Muzaffarabad?', 'Neelum River', 'Poonch River', 'Kunhar River', 'Ravi River', 'The Neelum (Kishanganga) River meets the Jhelum at Domel in Muzaffarabad.'],
  ['Which dam in Mirpur Division is the seventh-largest dam in the world and a key reservoir on the Jhelum River?', 'Mangla Dam', 'Tarbela Dam', 'Warsak Dam', 'Diamer-Bhasha Dam', 'Mangla Dam in Mirpur District was completed in 1967 on the Jhelum River.'],
  ['What is the installed power generation capacity of the Neelum-Jhelum Hydropower Project?', '969 MW', '1,450 MW', '720 MW', '480 MW', 'The Neelum-Jhelum Hydropower Project in Muzaffarabad generates 969 MW.'],
  ['Which constitutional instrument governs the internal parliamentary setup of Azad Kashmir?', 'AJK Interim Constitution Act 1974', '1956 Constitution Act', 'Karachi Agreement 1949', 'AJK Rules of Business 1985', 'The Azad Jammu & Kashmir Interim Constitution Act 1974 established the AJK Legislative Assembly and Council.'],
  ['Which AJK district is famous for Banjosa Lake and Toli Pir?', 'Poonch (Rawalakot)', 'Mirpur', 'Bhimber', 'Kotli', 'Banjosa Lake and Toli Pir are iconic landmarks of Poonch District (Rawalakot).'],
  ['Sharda University (Sharada Peeth) historical ruins and Arang Kel lie in which AJK district?', 'Neelum District', 'Bagh District', 'Haveli District', 'Sudhanoti District', 'Sharda and Arang Kel are situated in Neelum Valley, Neelum District.'],
  ['Which peak is the highest mountain located entirely within Azad Jammu & Kashmir (Neelum Valley)?', 'Sarwali Peak (6,326 m)', 'Ganga Choti (3,044 m)', 'Toli Pir (2,682 m)', 'Pir Chinasi (2,900 m)', 'Sarwali Peak (Toshe Ri) in Neelum Valley is the highest peak in AJK at 6,326 metres.'],
  ['Ganga Choti (3,044 metres) lies between which two districts of AJK?', 'Bagh and Haveli', 'Mirpur and Bhimber', 'Kotli and Poonch', 'Muzaffarabad and Mirpur', 'Ganga Choti is a well-known tourist peak in Bagh / Sudhangali border area.'],
  ['Which AJK district is known as the "City of Mosques"?', 'Kotli', 'Mirpur', 'Muzaffarabad', 'Bagh', 'Kotli District is popularly referred to as the City of Mosques in Azad Kashmir.'],
  ['Who was the first elected President of AJK through direct adult franchise (1961)?', 'K.H. Khurshid', 'Sardar Ibrahim Khan', 'Brigadier Hayat Khan', 'Sardar Abdul Qayyum', 'Khurshid Hassan Khurshid (K.H. Khurshid) was elected in 1961 under the Basic Democracies / Presidential system.'],
  ['Which historical fort overlooks the confluence area in Muzaffarabad?', 'Red Fort (Muzaffarabad Fort)', 'Ramkot Fort', 'Mangla Fort', 'Baghsar Fort', 'Red Fort (built by Sultan Muzaffar Khan / Chak rulers) stands along the Neelum River in Muzaffarabad.'],
  ['Ramkot Fort is situated overlooking the reservoir of which dam in AJK?', 'Mangla Dam (Mirpur)', 'Neelum-Jhelum Dam', 'Kohala Dam', 'Khanpur Dam', 'Ramkot Fort sits on a hilltop peninsula near Mangla Dam in Mirpur District.'],
  ['Baghsar Fort and Lake are historical landmarks of which AJK district?', 'Bhimber District', 'Sudhanoti District', 'Neelum District', 'Jhelum Valley District', 'Baghsar Fort in Samahni Valley belongs to Bhimber District.'],
  ['When is Kashmir Solidarity Day (Youm-e-Yakjehti-e-Kashmir) observed annually in Pakistan and AJK?', '5 February', '24 October', '27 October', '14 August', 'Kashmir Solidarity Day is observed every year on 5 February.'],
  ['What is 27 October observed as by Kashmiris across Pakistan, AJK, and worldwide?', 'Kashmir Black Day', 'AJK Foundation Day', 'Defence Day', 'Solidarity Day', '27 October 1947 marks the landing of Indian troops in Srinagar, observed as Black Day.'],
  ['Which AJK district headquarters is Athmuqam?', 'Neelum District', 'Haveli District', 'Jhelum Valley District', 'Sudhanoti District', 'Athmuqam serves as the district headquarters of Neelum District.'],
  ['Which district of AJK has its headquarters at Forward Kahuta?', 'Haveli District', 'Bagh District', 'Kotli District', 'Bhimber District', 'Forward Kahuta is the administrative headquarters of Haveli District in Poonch Division.'],
  ['Which pass connects Neelum Valley (Kel) with Astore Valley in Gilgit-Baltistan?', 'Shounter Pass', 'Babusar Pass', 'Lowari Pass', 'Khyber Pass', 'Shounter Pass (4,420 m) links Neelum Valley (AJK) with Astore (Gilgit-Baltistan).'],
  ['Which pass connects Bagh / Muzaffarabad region via Leepa or Sudhan Gali?', 'Sudhan Gali Pass', 'Khunjerab Pass', 'Bolan Pass', 'Gomal Pass', 'Sudhan Gali connects Bagh District towards Chikkar and Muzaffarabad.'],
  ['In which year was the Karachi Agreement signed defining the Ceasefire Line in Jammu & Kashmir?', '1949', '1947', '1965', '1972', 'The Karachi Agreement establishing the UN-monitored Ceasefire Line was signed on 27 July 1949.'],
  ['Which agreement renamed the Ceasefire Line in Kashmir as the Line of Control (LoC)?', 'Simla Agreement (1972)', 'Tashkent Declaration (1966)', 'Lahore Declaration (1999)', 'Indus Waters Treaty (1960)', 'The 1972 Simla Agreement designated the 1971 ceasefire boundary as the Line of Control (LoC).'],
  ['Which article of the 1973 Constitution of Pakistan specifically addresses the future status of Jammu & Kashmir?', 'Article 257', 'Article 1', 'Article 25-A', 'Article 240', 'Article 257 states that when Jammu & Kashmir decides to accede to Pakistan, the relationship shall be determined according to the wishes of its people.'],
  ['Which AJK city hosts Mirpur University of Science and Technology (MUST)?', 'Mirpur', 'Muzaffarabad', 'Rawalakot', 'Kotli', 'MUST (Mirpur University of Science and Technology) is headquartered in Mirpur, AJK.'],
  ['The University of Poonch is located in which city of Azad Jammu & Kashmir?', 'Rawalakot', 'Bagh', 'Pallandri', 'Bhimber', 'The University of Poonch is located in Rawalakot, Poonch District.'],
  ['Which division of AJK includes the districts of Muzaffarabad, Neelum, and Jhelum Valley (Hattian Bala)?', 'Muzaffarabad Division', 'Poonch Division', 'Mirpur Division', 'Rawalakot Division', 'Muzaffarabad Division consists of Muzaffarabad, Neelum, and Jhelum Valley districts.'],
  ['Which division of AJK includes Mirpur, Bhimber, and Kotli districts?', 'Mirpur Division', 'Muzaffarabad Division', 'Poonch Division', 'Neelum Division', 'Mirpur Division comprises Mirpur, Bhimber, and Kotli districts.'],
  ['Which division of AJK comprises Poonch, Bagh, Haveli, and Sudhanoti districts?', 'Poonch Division', 'Mirpur Division', 'Muzaffarabad Division', 'Kotli Division', 'Poonch Division covers Poonch, Bagh, Haveli, and Sudhanoti districts.'],
  ['How many total seats currently exist in the AJK Legislative Assembly (after the 13th Amendment expansion)?', '53 Seats', '49 Seats', '40 Seats', '65 Seats', 'Following the 13th Amendment (2018), the AJK Legislative Assembly has 53 seats (45 general + 8 reserved).'],
  ['Which famous shrine and tourist plateau overlooks Muzaffarabad at ~2,900 metres altitude?', 'Pir Chinasi', 'Toli Pir', 'Patriata', 'Naran', 'Pir Chinasi lies about 30 km east of Muzaffarabad in the Pir Panjal range.'],
  ['Who among AJK-born / Kashmir-front heroes earned the Nishan-e-Haider in the 1948 Kashmir War?', 'Captain Muhammad Sarwar / Naik Saif Ali Janjua (Hilal-e-Kashmir)', 'Major Shabbir Sharif', 'Rashid Minhas', 'Major Muhammad Akram', 'Naik Saif Ali Janjua of Khandhar (Kotli, AJK) received Hilal-e-Kashmir (equivalent to Nishan-e-Haider) for 1948 heroism at Budha Khanna.'],
];

const PAK_STATIC_FACTS: [string, string, string, string, string, string][] = [
  ['Which article of the 1973 Constitution declares Islam to be the State Religion of Pakistan?', 'Article 2', 'Article 1', 'Article 25', 'Article 62', 'Article 2 of the 1973 Constitution states that Islam shall be the State religion of Pakistan.'],
  ['Which constitutional article defines high treason against the Constitution of Pakistan?', 'Article 6', 'Article 8', 'Article 19', 'Article 184', 'Article 6 defines abrogation or subversion of the Constitution as high treason.'],
  ['Which article of the 1973 Constitution guarantees freedom of speech and expression subject to law?', 'Article 19', 'Article 14', 'Article 9', 'Article 25', 'Article 19 guarantees freedom of speech, expression, and the press.'],
  ['Which article of the 1973 Constitution mandates the State to establish local government institutions?', 'Article 140-A', 'Article 153', 'Article 160', 'Article 227', 'Article 140-A requires every province to establish a local government system.'],
  ['Which constitutional amendment merged the Federally Administered Tribal Areas (FATA) into Khyber Pakhtunkhwa in 2018?', '25th Amendment', '18th Amendment', '21st Amendment', '26th Amendment', 'The 25th Constitutional Amendment (May 2018) merged FATA into KP.'],
  ['Who was the Chairman of the Constituent Assembly committee that drafted the 1973 Constitution?', 'Zulfikar Ali Bhutto / Abdul Hafeez Pirzada (Law Minister)', 'Ayub Khan', 'Iskander Mirza', 'Justice Munir', 'Law Minister Abdul Hafeez Pirzada piloted the 1973 Constitution drafted by the all-party committee.'],
  ['On what date was the Objectives Resolution (Qarardad-e-Maqasid) passed by the first Constituent Assembly?', '12 March 1949', '14 August 1947', '23 March 1956', '11 September 1948', 'Liaquat Ali Khan moved the Objectives Resolution, adopted on 12 March 1949.'],
  ['Who served as the first Governor-General of Pakistan?', 'Quaid-e-Azam Muhammad Ali Jinnah', 'Khawaja Nazimuddin', 'Ghulam Muhammad', 'Iskander Mirza', 'Quaid-e-Azam Muhammad Ali Jinnah took oath as Pakistan’s first Governor-General on 15 August 1947.'],
  ['Who became the first President of the Islamic Republic of Pakistan in 1956?', 'Iskander Mirza', 'Ayub Khan', 'Khawaja Nazimuddin', 'Yahya Khan', 'Major General Iskander Mirza became Pakistan’s first President under the 1956 Constitution.'],
  ['Which dam is Pakistan’s largest earth-filled dam built across the Indus River in Haripur/Swabi?', 'Tarbela Dam', 'Mangla Dam', 'Warsak Dam', 'Hub Dam', 'Tarbela Dam on the Indus River is the world’s largest earth-filled dam.'],
  ['Warsak Dam is constructed on which river near Peshawar?', 'Kabul River', 'Swat River', 'Kurram River', 'Gomal River', 'Warsak Dam (completed 1960) is built on the Kabul River.'],
  ['Which river enters Pakistan near Marala Headworks from Jammu?', 'Chenab River', 'Ravi River', 'Sutlej River', 'Beas River', 'The Chenab River enters Punjab near Head Marala in Sialkot District.'],
  ['At which place in Punjab do all five major Punjab rivers finally join the Indus River?', 'Mithankot (Panjnad)', 'Trimmu', 'Balloki', 'Sukkur', 'The combined Panjnad waters join the Indus River near Mithankot in southern Punjab.'],
  ['Which mountain range separates Pakistan from Central Asia (Wakhan Corridor) and China?', 'Karakoram & Hindu Kush', 'Kirthar Range', 'Suleiman Range', 'Salt Range', 'The Karakoram and Hindu Kush ranges form Pakistan’s northern frontier.'],
  ['What is the height of K2 (Mount Godwin-Austen), the second highest peak in the world?', '8,611 metres', '8,126 metres', '7,708 metres', '8,848 metres', 'K2 stands at 8,611 metres (28,251 ft) in Gilgit-Baltistan.'],
  ['Nanga Parbat (8,126 m), known as the "Killer Mountain", belongs to which mountain range in Pakistan?', 'Himalayas', 'Karakoram', 'Hindu Kush', 'Salt Range', 'Nanga Parbat is the western anchor of the Great Himalayas in Diamer District, Gilgit-Baltistan.'],
  ['Which desert spans southeastern Sindh along the border with Rajasthan?', 'Thar Desert', 'Cholistan Desert', 'Thal Desert', 'Kharan Desert', 'The Thar Desert lies in southeastern Sindh (Tharparkar, Umerkot, Sanghar).'],
  ['Which desert lies between the Jhelum and Indus rivers in Punjab?', 'Thal Desert', 'Cholistan Desert', 'Thar Desert', 'Kharan Desert', 'The Thal Desert lies in the Sindh Sagar Doab between the Indus and Jhelum rivers.'],
  ['Which desert in southern Punjab near Bahawalpur is locally called "Rohi"?', 'Cholistan Desert', 'Thal Desert', 'Kharan Desert', 'Thar Desert', 'Cholistan Desert in Bahawalpur Division is known locally as Rohi.'],
  ['Which plateau in northern Punjab contains Islamabad, Rawalpindi, Attock, and Chakwal?', 'Potohar Plateau', 'Balochistan Plateau', 'Deosai Plains', 'Kachhi Plain', 'The Potohar Plateau lies between the Indus and Jhelum rivers in northern Punjab.'],
  ['Khewra Salt Mine, the world’s second largest salt mine, is located in which district of Punjab?', 'Jhelum District', 'Mianwali District', 'Khushab District', 'Attock District', 'Khewra Salt Mine is in Pind Dadan Khan Tehsil, Jhelum District.'],
  ['Gwadar Deep Sea Port is situated in which coastal district of Balochistan along the Arabian Sea?', 'Gwadar District (Makran Coast)', 'Lasbela District', 'Turbat District', 'Jiwani District', 'Gwadar lies on the Makran coast of Balochistan near the Strait of Hormuz.'],
  ['Which Pakistani Nobel Laureate received the 1979 Nobel Prize in Physics?', 'Dr. Abdus Salam', 'Dr. Samar Mubarakmand', 'Dr. Atta-ur-Rahman', 'Dr. Salimuzzaman Siddiqui', 'Professor Abdus Salam won the 1979 Nobel Prize in Physics for electroweak unification.'],
  ['Who was the youngest Pakistani Pilot Officer awarded the Nishan-e-Haider (1971 War)?', 'Pilot Officer Rashid Minhas', 'Major Tufail Muhammad', 'Sawar Muhammad Hussain', 'Lance Naik Muhammad Mahfuz', 'Pilot Officer Rashid Minhas Shaheed earned the Nishan-e-Haider at age 20 on 20 August 1971.'],
  ['Which national leader authored "The Making of Pakistan" or "Towards Pakistan" / key Pakistan Movement works? Note: Who wrote "Spirit of Islam"?', 'Syed Ameer Ali', 'Allama Iqbal', 'Sir Syed Ahmad Khan', 'Maulana Shibli Nomani', 'Syed Ameer Ali authored the celebrated work "The Spirit of Islam".'],
  ['Who founded the Scientific Society (1864) and Muhammadan Anglo-Oriental College at Aligarh (1875)?', 'Sir Syed Ahmad Khan', 'Nawab Viqar-ul-Mulk', 'Maulana Hali', 'Justice Shah Din', 'Sir Syed Ahmad Khan led the Aligarh educational renaissance.'],
  ['Under the 1960 Indus Waters Treaty brokered by the World Bank, Pakistan received exclusive rights over which three western rivers?', 'Indus, Jhelum, and Chenab', 'Ravi, Beas, and Sutlej', 'Indus, Kabul, and Ravi', 'Jhelum, Chenab, and Sutlej', 'Pakistan received exclusive rights to the western rivers: Indus, Jhelum, and Chenab.'],
  ['Which city is known as the "City of Lights" and serves as Pakistan’s financial hub?', 'Karachi', 'Lahore', 'Faisalabad', 'Multan', 'Karachi is known as the City of Lights and hosts the Pakistan Stock Exchange and major seaports.'],
  ['Which city is called the "Manchester of Pakistan" due to its textile industry?', 'Faisalabad', 'Sialkot', 'Gujranwala', 'Multan', 'Faisalabad is Pakistan’s premier textile manufacturing hub.'],
  ['Which city in Punjab is globally famous for manufacturing FIFA World Cup footballs and surgical instruments?', 'Sialkot', 'Gujrat', 'Wazirabad', 'Gujranwala', 'Sialkot exports world-renowned sports goods, surgical instruments, and leatherware.'],
  ['When did Pakistan conduct its historic nuclear tests (Youm-e-Takbeer) at Chagai?', '28 May 1998', '11 May 1998', '23 March 1999', '14 August 1998', 'Pakistan carried out nuclear tests in Chagai, Balochistan on 28 May 1998 (Youm-e-Takbeer).'],
  ['Which highway / motorway connects Islamabad with Peshawar (M-1) and Lahore (M-2)?', 'M-1 & M-2 Motorways', 'N-55 Indus Highway', 'M-9 Super Highway', 'M-3 Motorway', 'M-1 links Islamabad–Peshawar and M-2 links Islamabad–Lahore.'],
  ['Which province of Pakistan is largest by land area (approx. 44% of Pakistan)?', 'Balochistan', 'Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan covers ~347,190 sq km, making it the largest province by area.'],
  ['Which province of Pakistan has the largest population according to national census records?', 'Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Punjab is Pakistan’s most populous province.'],
  ['Which strait / gulf region lies closest to Gwadar Port and Pakistan’s maritime trade corridor?', 'Strait of Hormuz / Gulf of Oman', 'Strait of Malacca', 'Bab-el-Mandeb', 'Bosphorus Strait', 'Gwadar overlooks the Gulf of Oman leading directly to the Strait of Hormuz.'],
];

const ISLAMIAT_STATIC_FACTS: [string, string, string, string, string, string][] = [
  ['How many total Surahs are there in the Holy Quran?', '114 Surahs', '110 Surahs', '120 Surahs', '99 Surahs', 'The Holy Quran contains 114 Surahs divided into 30 Juz (Paras).'],
  ['Which Surah of the Holy Quran does NOT begin with Bismillah-ir-Rahman-ir-Rahim?', 'Surah At-Tawbah (Surah 9)', 'Surah Al-Anfal', 'Surah Al-Kahf', 'Surah Al-Maun', 'Surah At-Tawbah is the only Surah that does not start with Bismillah.'],
  ['Which is the longest Surah in the Holy Quran?', 'Surah Al-Baqarah (286 verses)', 'Surah Al-Imran', 'Surah An-Nisa', 'Surah Al-Araf', 'Surah Al-Baqarah has 286 verses and is the longest Surah in the Quran.'],
  ['Which is the shortest Surah in the Holy Quran?', 'Surah Al-Kawthar (3 verses)', 'Surah Al-Asr', 'Surah An-Nas', 'Surah Al-Falaq', 'Surah Al-Kawthar consists of 3 short verses.'],
  ['How many Sajdah-e-Tilawat (obligatory/recommended prostrations) occur in the Holy Quran?', '14 Sajdahs', '7 Sajdahs', '12 Sajdahs', '10 Sajdahs', 'There are 14 places of Sajdah-e-Tilawat in the Holy Quran (according to Hanafi/standard mushaf markings).'],
  ['Which Surah is known as "Aroos-ul-Quran" (The Bride of the Quran)?', 'Surah Ar-Rahman', 'Surah Yasin', 'Surah Al-Mulk', 'Surah Al-Waqiah', 'Surah Ar-Rahman is titled Aroos-ul-Quran in classical Hadith traditions.'],
  ['How many Makki Surahs and Madani Surahs are in the Holy Quran?', '86 Makki and 28 Madani', '70 Makki and 44 Madani', '90 Makki and 24 Madani', '80 Makki and 34 Madani', 'According to the majority classification, 86 Surahs are Makki and 28 are Madani.'],
  ['In which Hijri year was the Battle of Badr (Ghazwa-e-Badr), the first major battle of Islam, fought?', '2 AH (17 Ramadan)', '1 AH', '3 AH', '5 AH', 'Ghazwa-e-Badr took place on 17 Ramadan, 2 AH.'],
  ['How many Muslims participated in the Battle of Badr?', '313 Sahaba', '700 Sahaba', '1,000 Sahaba', '1,400 Sahaba', '313 Companions stood alongside the Holy Prophet (PBUH) at Badr.'],
  ['In which Hijri year was the Treaty of Hudaybiyyah (Sulh-e-Hudaybiyyah) concluded?', '6 AH', '4 AH', '7 AH', '8 AH', 'The Treaty of Hudaybiyyah was signed in 6 AH (called "Fath-e-Mubeen" in Surah Al-Fath).'],
  ['In which Hijri year was the Battle of Khaybar fought, where Hazrat Ali (RA) conquered Qamus Fort?', '7 AH', '5 AH', '6 AH', '9 AH', 'The expedition of Khaybar took place in 7 AH.'],
  ['Which battle in 9 AH is known as "Ghazwat-ul-Usrah" (Expedition of Hardship)?', 'Ghazwa-e-Tabuk', 'Ghazwa-e-Hunayn', 'Ghazwa-e-Mutah', 'Ghazwa-e-Ahzab', 'Ghazwa-e-Tabuk (9 AH) occurred during intense heat and long travel.'],
  ['Who was the first Caliph (Khalifa-e-Rashid) of Islam after the passing of the Holy Prophet (PBUH)?', 'Hazrat Abu Bakr Siddiq (RA)', 'Hazrat Umar Farooq (RA)', 'Hazrat Uthman Ghani (RA)', 'Hazrat Ali Murtaza (RA)', 'Hazrat Abu Bakr (RA) served as the first Caliph from 11–13 AH (632–634 CE).'],
  ['Which Caliph introduced the Islamic Hijri calendar starting from the migration to Madinah?', 'Hazrat Umar Farooq (RA)', 'Hazrat Abu Bakr (RA)', 'Hazrat Uthman (RA)', 'Hazrat Ali (RA)', 'Hazrat Umar (RA) established the Hijri calendar during his caliphate.'],
  ['Which Caliph compiled standardized copies of the Holy Quran ("Jami-ul-Quran") and distributed them across provinces?', 'Hazrat Uthman Ghani (RA)', 'Hazrat Umar (RA)', 'Hazrat Ali (RA)', 'Hazrat Muawiyah (RA)', 'Hazrat Uthman (RA) standardized the Mushaf script across the Muslim world.'],
  ['Which Companion of the Prophet (PBUH) was titled "Asadullah" (Lion of Allah)?', 'Hazrat Ali ibn Abi Talib (RA)', 'Hazrat Hamza (RA)', 'Hazrat Khalid bin Walid (RA)', 'Hazrat Umar (RA)', 'Hazrat Ali (RA) holds the title Asadullah, while Hazrat Khalid bin Walid (RA) is Saifullah.'],
  ['Who is titled "Saifullah" (Sword of Allah) in Islamic history?', 'Hazrat Khalid bin Walid (RA)', 'Hazrat Ali (RA)', 'Hazrat Saad bin Abi Waqqas (RA)', 'Hazrat Abu Ubaidah (RA)', 'The Prophet (PBUH) conferred the title Saifullah upon Hazrat Khalid bin Walid (RA).'],
  ['Which Prophet was swallowed by a large fish/whale and prayed "La ilaha illa Anta Subhanaka..."?', 'Hazrat Yunus (AS)', 'Hazrat Ayyub (AS)', 'Hazrat Sulaiman (AS)', 'Hazrat Zakariya (AS)', 'Hazrat Yunus (AS) was tested inside the belly of the great fish.'],
  ['Which Holy Book was revealed to Prophet Dawood (AS)?', 'Zabur (Psalms)', 'Tawrat', 'Injeel', 'Quran', 'Zabur was revealed to Hazrat Dawood (AS), Tawrat to Musa (AS), and Injeel to Isa (AS).'],
  ['Which angel is responsible for conveying divine revelation (Wahi) to the Prophets?', 'Hazrat Jibraeel (AS)', 'Hazrat Mikaeel (AS)', 'Hazrat Israfeel (AS)', 'Hazrat Izraeel (AS)', 'Hazrat Jibraeel (AS) is Ameen-ul-Wahi (trustee of revelation).'],
  ['What is the rate of Ushr on agricultural land irrigated naturally by rainfall?', '10% (One-Tenth)', '5% (One-Twentieth)', '2.5%', '20%', 'Naturally rain-fed (Barani) land carries 10% (one-tenth) Ushr.'],
  ['What is the rate of Ushr on agricultural land irrigated artificially by tubewells or canals?', '5% (One-Twentieth)', '10% (One-Tenth)', '2.5%', '15%', 'Artificially irrigated land carries 5% Ushr, while rain-fed land carries 10%.'],
  ['How many heads (Masarif) of Zakat distribution are specified in Surah At-Tawbah (9:60)?', '8 Categories', '5 Categories', '7 Categories', '10 Categories', 'Surah At-Tawbah 9:60 defines 8 rightful categories for Zakat expenditure.'],
  ['What was the name of the foster-mother who nursed Prophet Muhammad (PBUH) in Banu Saad?', 'Hazrat Halima Saadia (RA)', 'Hazrat Thuwaiba (RA)', 'Hazrat Shifa (RA)', 'Hazrat Umm Ayman (RA)', 'Hazrat Halima Saadia (RA) raised the young Prophet (PBUH) in the desert of Banu Saad.'],
  ['In which year of Prophethood did the miraculous night journey of Isra and Miraj take place?', '10th / 11th Year of Nabuwat', '2nd Year of Nabuwat', '5th Year of Hijrah', '8th Year of Hijrah', 'Isra and Miraj took place in Makkah prior to Hijrah, where the five daily prayers were prescribed.'],
];

function buildExpandedTopicBank(subject: PracticeSubject): MCQ[] {
  const list: MCQ[] = [];

  if (subject === 'AJK & Kashmir Studies') {
    AJK_STATIC_FACTS.forEach(([q, ans, d1, d2, d3, exp], i) => {
      list.push(makeMcq(`ajk_fact_${i}`, subject, q, ans, d1, d2, d3, exp));
    });

    const districts: [string, string, string, string][] = [
      ['Muzaffarabad', 'Muzaffarabad', 'Muzaffarabad Division', 'Capital of Azad Jammu & Kashmir at the Neelum-Jhelum confluence'],
      ['Neelum', 'Athmuqam', 'Muzaffarabad Division', 'Northernmost AJK district famed for Sharda, Kel, and Arang Kel'],
      ['Jhelum Valley', 'Hattian Bala', 'Muzaffarabad Division', 'AJK district along the Jhelum River corridor including Chikar'],
      ['Mirpur', 'Mirpur', 'Mirpur Division', 'AJK city adjacent to Mangla Dam known as Little England'],
      ['Bhimber', 'Bhimber', 'Mirpur Division', 'Gateway district of AJK bordering Gujrat and home to Samahni Valley'],
      ['Kotli', 'Kotli', 'Mirpur Division', 'AJK district known for Gulpur and high literacy'],
      ['Poonch', 'Rawalakot', 'Poonch Division', 'Highland district famed for Banjosa Lake and Toli Pir'],
      ['Bagh', 'Bagh', 'Poonch Division', 'District connected via Sudhan Gali and Ganga Choti'],
      ['Sudhanoti', 'Pallandri', 'Poonch Division', 'AJK district whose headquarters is Pallandri'],
      ['Haveli', 'Forward Kahuta', 'Poonch Division', 'Easternmost district of Poonch Division near Haji Pir'],
    ];

    districts.forEach(([dist, hq, div, note], i) => {
      const otherHqs = districts.filter((_, j) => j !== i).map((d) => d[1]);
      list.push(
        makeMcq(
          `ajk_hq_${i}`,
          subject,
          `What is the administrative district headquarters of ${dist} District in Azad Kashmir?`,
          hq === dist ? `${hq} City` : hq,
          otherHqs[(i + 1) % otherHqs.length],
          otherHqs[(i + 3) % otherHqs.length],
          otherHqs[(i + 5) % otherHqs.length],
          `${dist} District (${div}) is headquartered at ${hq}. ${note}.`
        )
      );
      const otherDivs = ['Muzaffarabad Division', 'Mirpur Division', 'Poonch Division'].filter((d) => d !== div);
      list.push(
        makeMcq(
          `ajk_div_${i}`,
          subject,
          `${dist} District falls under which administrative division of Azad Jammu & Kashmir?`,
          div,
          otherDivs[0],
          otherDivs[1],
          'Gilgit Division',
          `${dist} District is part of ${div}.`
        )
      );
    });

    // 45 unique AJK Kanal/Marla & Acre revenue + hydropower numerical drills
    for (let k = 1; k <= 45; k++) {
      if (k % 2 === 0) {
        const kanals = k + 2;
        const marlas = kanals * 20;
        list.push(
          makeMcq(
            `ajk_rev_${k}`,
            subject,
            `In AJK & Punjab Patwari land records, ${kanals} Kanals equal how many Marlas?`,
            `${marlas} Marlas`,
            `${kanals * 16} Marlas`,
            `${kanals * 10} Marlas`,
            `${kanals * 25} Marlas`,
            `1 Kanal = 20 Marlas, so ${kanals} Kanals = ${kanals} × 20 = ${marlas} Marlas.`
          )
        );
      } else {
        const acres = Math.ceil(k / 2) + 1;
        const kanals = acres * 8;
        list.push(
          makeMcq(
            `ajk_acre_${k}`,
            subject,
            `According to AJK Board of Revenue land measurements, ${acres} Acres equal how many Kanals?`,
            `${kanals} Kanals`,
            `${acres * 10} Kanals`,
            `${acres * 4} Kanals`,
            `${acres * 12} Kanals`,
            `1 Acre = 8 Kanals, therefore ${acres} Acres = ${acres} × 8 = ${kanals} Kanals.`
          )
        );
      }
    }

    // Extra AJK assembly & geography variation drills to ensure >100 purely AJK items
    const ajkInstitutes: [string, string, string, string, string][] = [
      ['AJK Public Service Commission (AJKPSC)', 'Muzaffarabad', 'Mirpur', 'Rawalakot', 'Kotli'],
      ['AJK Supreme Court & High Court Principal Seat', 'Muzaffarabad', 'Bhimber', 'Kotli', 'Bagh'],
      ['AJK Legislative Assembly Hall', 'Muzaffarabad', 'Mirpur', 'Rawalakot', 'Pallandri'],
      ['University of Azad Jammu & Kashmir (King Abdullah Campus)', 'Muzaffarabad', 'Kotli', 'Mirpur', 'Bhimber'],
      ['University of Kotli AJK', 'Kotli', 'Muzaffarabad', 'Bagh', 'Athmuqam'],
      ['Women University of Azad Jammu & Kashmir', 'Bagh', 'Mirpur', 'Bhimber', 'Kotli'],
    ];
    ajkInstitutes.forEach(([inst, city, d1, d2, d3], i) => {
      list.push(
        makeMcq(
          `ajk_inst_${i}`,
          subject,
          `Where is the main campus / principal seat of ${inst} located?`,
          city,
          d1,
          d2,
          d3,
          `${inst} is headquartered in ${city}, Azad Jammu & Kashmir.`
        )
      );
    });
  }

  if (subject === 'Pakistan Studies') {
    PAK_STATIC_FACTS.forEach(([q, ans, d1, d2, d3, exp], i) => {
      list.push(makeMcq(`pak_fact_${i}`, subject, q, ans, d1, d2, d3, exp));
    });

    const pakCities: [string, string, string][] = [
      ['Lahore', 'Punjab', 'Provincial capital of Punjab on the Ravi River'],
      ['Karachi', 'Sindh', 'Provincial capital of Sindh and Pakistan’s largest port city'],
      ['Peshawar', 'Khyber Pakhtunkhwa', 'Provincial capital of KP near the Khyber Pass'],
      ['Quetta', 'Balochistan', 'Provincial capital of Balochistan known as the Fruit Garden of Pakistan'],
      ['Multan', 'Punjab', 'City of Saints located near the Chenab River'],
      ['Sukkur', 'Sindh', 'Home to the historic 1932 Sukkur Barrage on the Indus River'],
      ['Hyderabad', 'Sindh', 'Second-largest city of Sindh known as the City of Winds'],
      ['Abbottabad', 'Khyber Pakhtunkhwa', 'Hazara Division hill station and PMA Kakul home'],
      ['Swat (Mingora)', 'Khyber Pakhtunkhwa', 'Scenic northern valley known as the Switzerland of Pakistan'],
      ['Bahawalpur', 'Punjab', 'Historic princely city bordering the Cholistan Desert'],
      ['Dera Ismail Khan', 'Khyber Pakhtunkhwa', 'Southernmost KP division along the Indus River'],
      ['Gwadar', 'Balochistan', 'Deep-sea CPEC port on the Makran coast'],
      ['Ziarat', 'Balochistan', 'Cool highland town famous for Juniper forests and Quaid-e-Azam Residency'],
      ['Sialkot', 'Punjab', 'Industrial export hub for sports goods and surgical instruments'],
      ['Mardan', 'Khyber Pakhtunkhwa', 'Major agricultural and Gandhara heritage district near Takht-i-Bahi'],
      ['Larkana', 'Sindh', 'District housing the UNESCO site of Mohenjo-daro'],
      ['Taxila (Rawalpindi)', 'Punjab', 'Ancient Gandhara civilization archaeological centre'],
      ['Chitral', 'Khyber Pakhtunkhwa', 'Home to Tirich Mir and Kalash valleys in upper KP'],
      ['Khuzdar', 'Balochistan', 'Major Kalat Division university and regional hub'],
      ['Sargodha', 'Punjab', 'City of Eagles and citrus-producing centre in Punjab'],
    ];

    pakCities.forEach(([city, prov, desc], i) => {
      const others = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan'].filter((p) => p !== prov);
      list.push(
        makeMcq(
          `pak_city_${i}`,
          subject,
          `In which province of Pakistan is ${city} located?`,
          prov,
          others[0],
          others[1],
          others[2],
          `${city} lies in ${prov} (${desc}).`
        )
      );
    });

    const milestones: [string, string, string][] = [
      ['1906', 'Founding of the All-India Muslim League in Dhaka', 'Sir Aga Khan III served as first permanent President'],
      ['1909', 'Minto-Morley Reforms (Indian Councils Act)', 'Accepted Separate Electorates for Muslims'],
      ['1916', 'Lucknow Pact between Congress and Muslim League', 'Earned Quaid-e-Azam the title Ambassador of Hindu-Muslim Unity'],
      ['1929', 'Quaid-e-Azam’s Fourteen Points', 'Presented in response to the Nehru Report of 1928'],
      ['1930', 'Allama Iqbal’s Allahabad Presidential Address', 'Envisioned a consolidated Muslim state in northwestern India'],
      ['1935', 'Government of India Act 1935', 'Served as interim constitutional framework after 1947'],
      ['1940', 'Lahore Resolution (23 March at Minto Park)', 'Demanded independent sovereign states for Muslim-majority zones'],
      ['1946', 'Cabinet Mission Plan', 'Proposed three-tier federal grouping before Partition'],
      ['1947', 'Independence Day of Pakistan (14 August / 27 Ramadan)', 'Emergence of Pakistan as a sovereign state'],
      ['1948', 'Inauguration of State Bank of Pakistan (1 July)', 'Quaid-e-Azam emphasized Islamic banking principles'],
      ['1949', 'Objectives Resolution passed (12 March)', 'Became the preamble and substantive part (Article 2-A) of the Constitution'],
      ['1956', 'First Constitution of Pakistan (23 March)', 'Declared Pakistan an Islamic Republic with unicameral Parliament'],
      ['1960', 'Indus Waters Treaty signed in Karachi', 'Allocated Indus, Jhelum, and Chenab to Pakistan'],
      ['1962', 'Second Constitution promulgated by Ayub Khan', 'Introduced Presidential form of government'],
      ['1973', 'Unanimous Constitution passed (enforced 14 August)', 'Established bicameral parliamentary federation'],
      ['1998', 'Youm-e-Takbeer Nuclear Tests (28 May)', 'Conducted in Chagai Hills, Balochistan'],
      ['2010', '18th Constitutional Amendment', 'Restored parliamentary supremacy and provincial autonomy'],
      ['2018', '25th Constitutional Amendment', 'Merged FATA districts into Khyber Pakhtunkhwa'],
    ];
    milestones.forEach(([yr, event, detail], i) => {
      const alt1 = milestones[(i + 3) % milestones.length][0];
      const alt2 = milestones[(i + 7) % milestones.length][0];
      const alt3 = milestones[(i + 11) % milestones.length][0];
      list.push(
        makeMcq(
          `pak_yr_${i}`,
          subject,
          `In which historic year did "${event}" take place?`,
          yr,
          alt1 === yr ? '1951' : alt1,
          alt2 === yr ? '1965' : alt2,
          alt3 === yr ? '1988' : alt3,
          `${event} occurred in ${yr}. ${detail}.`
        )
      );
      const eAlt1 = milestones[(i + 2) % milestones.length][1];
      const eAlt2 = milestones[(i + 5) % milestones.length][1];
      const eAlt3 = milestones[(i + 9) % milestones.length][1];
      list.push(
        makeMcq(
          `pak_ev_${i}`,
          subject,
          `Which landmark event in Pakistan Studies is associated with the year ${yr}?`,
          event,
          eAlt1,
          eAlt2,
          eAlt3,
          `In ${yr}: ${event} (${detail}).`
        )
      );
    });
  }

  if (subject === 'Islamiat') {
    ISLAMIAT_STATIC_FACTS.forEach(([q, ans, d1, d2, d3, exp], i) => {
      list.push(makeMcq(`isl_fact_${i}`, subject, q, ans, d1, d2, d3, exp));
    });

    const surahs: [string, string, number][] = [
      ['Surah Al-Fatihah', 'The Opening (Umm-ul-Quran)', 7],
      ['Surah Al-Baqarah', 'The Cow (Longest Surah)', 286],
      ['Surah Yasin', 'Heart of the Quran', 83],
      ['Surah Ar-Rahman', 'Bride of the Quran (Aroos-ul-Quran)', 78],
      ['Surah Al-Mulk', 'Protector against the torment of the grave', 30],
      ['Surah Al-Kahf', 'Recommended to recite on Fridays', 110],
      ['Surah Al-Ikhlas', 'Equal to one-third of the Quran in reward', 4],
      ['Surah Al-Kawthar', 'Shortest Surah in the Holy Quran', 3],
      ['Surah Al-Asr', 'Concise Surah emphasizing Iman and patience', 3],
      ['Surah Al-Alaq', 'Contains the first five revealed verses ("Iqra")', 19],
      ['Surah An-Nasr', 'Last complete Surah revealed to the Prophet (PBUH)', 3],
      ['Surah Al-Falaq', 'One of the two Al-Mu’awwidhatayn (Surahs of Refuge)', 5],
    ];
    surahs.forEach(([name, title, verses], i) => {
      const o1 = surahs[(i + 3) % surahs.length][0];
      const o2 = surahs[(i + 6) % surahs.length][0];
      const o3 = surahs[(i + 9) % surahs.length][0];
      list.push(
        makeMcq(
          `isl_surah_t_${i}`,
          subject,
          `Which Surah of the Holy Quran is uniquely associated with "${title}"?`,
          name,
          o1,
          o2,
          o3,
          `${name} (${verses} verses) is known for: ${title}.`
        )
      );
      list.push(
        makeMcq(
          `isl_surah_v_${i}`,
          subject,
          `How many Ayat (verses) are contained in ${name}?`,
          `${verses} verses`,
          `${verses + 4} verses`,
          `${Math.max(2, verses - 2)} verses`,
          `${verses + 9} verses`,
          `${name} comprises ${verses} Ayat.`
        )
      );
    });

    // 45 unique Zakat (2.5%) and Ushr (10% / 5%) practical calculation questions
    for (let k = 1; k <= 45; k++) {
      if (k % 2 === 0) {
        const savings = (k + 3) * 50000;
        const zakat = Math.round(savings * 0.025);
        list.push(
          makeMcq(
            `isl_zak_${k}`,
            subject,
            `Calculate the 2.5% obligatory Zakat on net annual savings of Rs. ${savings.toLocaleString()}:`,
            `Rs. ${zakat.toLocaleString()}`,
            `Rs. ${(zakat * 2).toLocaleString()}`,
            `Rs. ${(zakat + 1250).toLocaleString()}`,
            `Rs. ${Math.round(zakat / 2).toLocaleString()}`,
            `2.5% (1/40th) of Rs. ${savings.toLocaleString()} = Rs. ${zakat.toLocaleString()}.`
          )
        );
      } else {
        const harvestKg = (k + 2) * 200;
        const ushrKg = Math.round(harvestKg * 0.1);
        list.push(
          makeMcq(
            `isl_ushr_${k}`,
            subject,
            `On ${harvestKg.toLocaleString()} kg of rain-fed (Barani) wheat harvest, what is the obligatory 10% Ushr due?`,
            `${ushrKg.toLocaleString()} kg`,
            `${Math.round(harvestKg * 0.05).toLocaleString()} kg`,
            `${Math.round(harvestKg * 0.025).toLocaleString()} kg`,
            `${(ushrKg + 150).toLocaleString()} kg`,
            `Rain-fed crops carry 10% Ushr = 10% of ${harvestKg.toLocaleString()} kg = ${ushrKg.toLocaleString()} kg.`
          )
        );
      }
    }
  }

  if (subject === 'General Knowledge') {
    const gkFacts: [string, string, string, string, string, string][] = [
      ['Which Pakistani airport is located in Faisalabad (IATA: LYP)?', 'Faisalabad International Airport', 'Allama Iqbal Airport', 'Skardu Airport', 'Sukkur Airport', 'Faisalabad International Airport operates under the IATA code LYP (Lyallpur).'],
      ['Which international airport in Pakistan was built on a self-help basis by the local business community in Punjab?', 'Sialkot International Airport (SKT)', 'Multan International Airport', 'Bahawalpur Airport', 'Rahim Yar Khan Airport', 'Sialkot International Airport is Pakistan’s first privately funded public airport.'],
      ['In aviation security, what does "AVSEC" stand for?', 'Aviation Security', 'Airborne Vehicle Sector', 'Authorized Visa Screening', 'Airport Visual System', 'AVSEC is the standard international abbreviation for Aviation Security.'],
      ['Under the ASF Act 1975, who appoints the Director General of the Airports Security Force?', 'Federal Government', 'Supreme Court of Pakistan', 'Provincial Governor', 'Speaker National Assembly', 'Under Section 4 of the ASF Act 1975, the Federal Government appoints the DG ASF.'],
      ['Which schedule / section principle allows ASF officers to conduct baggage screening without a magistrate warrant inside aerodrome limits?', 'Preventive Aerodrome Security Mandate (ASF Act 1975)', 'Municipal Bye-Laws', 'Income Tax Ordinance', 'Banking Companies Act', 'ASF Act 1975 empowers ASF officers to search persons, vehicles, and baggage entering restricted airport zones.'],
      ['What is the primary duty of ASF at an airport tarmac / apron area?', 'Aircraft & Ramp Perimeter Security', 'Selling Passenger Tickets', 'Aircraft Engine Overhaul', 'Air Traffic Radar Control', 'ASF secures aircraft parked on the apron/tarmac, perimeter gates, and passenger screening checkpoints.'],
      ['Which pass/terminal zone in an airport separates unchecked public halls from security-screened departure lounges?', 'Airside / Security Hold Area', 'Public Arrival Curb', 'Cargo Customs Yard', 'City Bus Bay', 'Once passengers clear ASF & Customs screening, they enter the restricted Airside / Security Hold Area.'],
      ['What is the minimum chest measurement (unexpanded to expanded) required for male ASF Corporal / ASI candidates?', '32¾ inches to 34¾ inches', '28 inches to 29 inches', '36 inches to 38 inches', '30 inches to 31 inches', 'Official ASF male criteria specify 32¾" normal and 34¾" expanded chest measurement.'],
      ['Which color blindness screening chart is universally used during ASF & Armed Forces medical examinations?', 'Ishihara Test Plates', 'Snellen Hearing Fork', 'Barometer Dial', 'ECG Strip', 'The Ishihara color plate test verifies normal color perception during forces medicals.'],
      ['Which UN-affiliated organization sets global technical standards for Civil Aviation Safety and Security?', 'ICAO', 'UNESCO', 'WHO', 'FAO', 'International Civil Aviation Organization (ICAO) sets global Standards and Recommended Practices (SARPs).'],
      ['Where is the headquarters of the Financial Action Task Force (FATF) located?', 'Paris, France', 'London, UK', 'Brussels, Belgium', 'New York, USA', 'FATF Secretariat sits at the OECD headquarters in Paris, France.'],
      ['Which country’s national airline is "Emirates"?', 'United Arab Emirates (Dubai)', 'Qatar', 'Saudi Arabia', 'Oman', 'Emirates is based at Dubai International Airport, UAE.'],
      ['What is the currency of Malaysia?', 'Malaysian Ringgit', 'Malaysian Baht', 'Rupiah', 'Peso', 'The official currency of Malaysia is the Malaysian Ringgit (MYR).'],
      ['Who was the first Secretary-General of the United Nations?', 'Trygve Lie (Norway)', 'Dag Hammarskjold', 'U Thant', 'Kofi Annan', 'Trygve Lie served as the first UN Secretary-General (1946–1952).'],
      ['Which ocean is the largest and deepest ocean on Earth?', 'Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'The Pacific Ocean covers roughly one-third of Earth’s surface and contains the Mariana Trench.'],
      ['Which gas is the most abundant greenhouse / respiratory byproduct exhaled by humans?', 'Carbon Dioxide (CO₂)', 'Nitrogen', 'Helium', 'Argon', 'Humans exhale Carbon Dioxide alongside unused nitrogen and water vapor.'],
      ['Which country is known as the "Land of the Rising Sun"?', 'Japan', 'South Korea', 'Thailand', 'Norway', 'Japan is traditionally called the Land of the Rising Sun.'],
      ['What does "FIR" stand for in police and criminal investigation terminology across Pakistan?', 'First Information Report', 'Federal Inspection Record', 'Final Inquiry Ruling', 'Force Intelligence Register', 'FIR stands for First Information Report recorded under Section 154 CrPC.'],
      ['Which city hosts the permanent headquarters of the South Asian Association for Regional Cooperation (SAARC)?', 'Kathmandu (Nepal)', 'Dhaka', 'Islamabad', 'Colombo', 'SAARC Secretariat is located in Kathmandu, Nepal.'],
      ['What is the motto / core mission focus of Pakistan’s Airports Security Force (ASF)?', 'Firm & Courteous (Firm in Security, Courteous in Conduct)', 'Speed Over Safety', 'Profit & Trade', 'Revenue First', 'ASF emphasizes firm aviation security paired with courteous facilitation of air travellers.'],
    ];

    gkFacts.forEach(([q, ans, d1, d2, d3, exp], i) => {
      list.push(makeMcq(`gk_asf_fact_${i}`, subject, q, ans, d1, d2, d3, exp));
    });

    const airportCodes: [string, string, string][] = [
      ['Jinnah International Airport', 'Karachi', 'KHI'],
      ['Allama Iqbal International Airport', 'Lahore', 'LHE'],
      ['Islamabad International Airport', 'Islamabad', 'ISB'],
      ['Bacha Khan International Airport', 'Peshawar', 'PEW'],
      ['Quetta International Airport', 'Quetta', 'UET'],
      ['Multan International Airport', 'Multan', 'MUX'],
      ['Sialkot International Airport', 'Sialkot', 'SKT'],
      ['Faisalabad International Airport', 'Faisalabad', 'LYP'],
      ['Skardu International Airport', 'Skardu', 'KDU'],
      ['New Gwadar International Airport', 'Gwadar', 'GWD'],
    ];

    airportCodes.forEach(([airport, city, code], i) => {
      const altCity1 = airportCodes[(i + 2) % airportCodes.length][1];
      const altCity2 = airportCodes[(i + 5) % airportCodes.length][1];
      const altCity3 = airportCodes[(i + 7) % airportCodes.length][1];
      list.push(
        makeMcq(
          `gk_apt_city_${i}`,
          subject,
          `In which Pakistani city is ${airport} situated?`,
          city,
          altCity1,
          altCity2,
          altCity3,
          `${airport} (IATA code: ${code}) serves ${city}, Pakistan.`
        )
      );
      const altCode1 = airportCodes[(i + 3) % airportCodes.length][2];
      const altCode2 = airportCodes[(i + 6) % airportCodes.length][2];
      const altCode3 = airportCodes[(i + 8) % airportCodes.length][2];
      list.push(
        makeMcq(
          `gk_apt_code_${i}`,
          subject,
          `Identify the official IATA three-letter code assigned to ${airport} (${city}):`,
          code,
          altCode1,
          altCode2,
          altCode3,
          `${airport} in ${city} uses the IATA code ${code}.`
        )
      );
    });
  }

  return list;
}

const EXPANDED_SUBJECT_CACHE = new Map<PracticeSubject, MCQ[]>();

export function getExpandedTopicPool(subject: PracticeSubject): MCQ[] {
  const cached = EXPANDED_SUBJECT_CACHE.get(subject);
  if (cached) return cached;
  const built = buildExpandedTopicBank(subject);
  EXPANDED_SUBJECT_CACHE.set(subject, built);
  return built;
}
