import React, { useMemo, useState } from 'react';
import {
  BellRing,
  BookOpen,
  Calculator,
  CheckCircle2,
  Download,
  FileText,
  Languages,
  Palette,
  Sparkles,
} from 'lucide-react';
import {
  GeneratedNotesPayload,
  NotesLanguageMode,
  PageView,
  PdfColorTheme,
  PdfDesignTemplate,
} from '../types/exam';
import {
  downloadNotesAsCustomPdf,
  PDF_COLOR_THEMES,
  PDF_DESIGN_TEMPLATES,
} from '../utils/notesPdf';
import { triggerSystemStudyNotification } from '../utils/studyNotifications';

interface GenerateNotesPageProps {
  onNavigate: (page: PageView) => void;
}

const NOTES_CLASSES = [
  'Class 9',
  'Class 10',
  'FSc Part 1 (Class 11)',
  'FSc Part 2 (Class 12)',
  'Matric / SSC (All)',
  'Class 6 - 8 (Middle)',
  'O-Levels / A-Levels',
  'BS / University / Competitive',
  'Custom Class...',
];

const NOTES_SUBJECTS = [
  'Physics',
  'Biology',
  'Chemistry',
  'Mathematics',
  'English',
  'Urdu',
  'Computer Science',
  'Pakistan Studies',
  'Islamiat',
  'General Science',
  'Economics',
  'Custom Subject...',
];

const PAKISTANI_BOARDS = [
  'Punjab Board',
  'FBISE (Federal Board)',
  'GB Board (Gilgit-Baltistan)',
  'AJK Board (Mirpur)',
  'KP Board (Peshawar)',
  'Sindh Board',
  'Balochistan Board',
  'Cambridge / Other',
];

const QUICK_TOPICS_BY_SUBJECT: Record<string, string[]> = {
  Physics: [
    'Current Electricity',
    'Newtons Laws of Motion',
    'Work, Energy & Power',
    'Simple Harmonic Motion',
    'Electrostatics & Coulombs Law',
    'Ohms Law & Circuits',
  ],
  Biology: [
    'Photosynthesis',
    'Cellular Respiration',
    'Cell Structure & Organelles',
    'Mitosis & Meiosis',
    'Human Nervous System',
    'Enzymes & Metabolism',
  ],
  Chemistry: [
    'Chemical Equilibrium',
    'Acids, Bases & Salts',
    'Mole & Avogadros Number',
    'Periodic Table Trends',
    'Hydrocarbons & Alkanes',
    'Chemical Bonding',
  ],
  Mathematics: [
    'Quadratic Equations',
    'Matrices & Determinants',
    'Logarithms',
    'Trigonometric Identities',
    'Linear Inequalities',
    'Sets & Functions',
  ],
  English: [
    'Active & Passive Voice',
    'Direct & Indirect Narration',
    'Tenses & Sentence Correction',
    'Essay & Paragraph Writing',
    'Parts of Speech',
  ],
  Urdu: [
    'Tashreeh Ashar (Ghazal & Nazam)',
    'Darkhwast & Khat Nawaisi',
    'Qawaid: Ism, Fail, Harf',
    'Mazmoon Nawaisi & Khulasa',
  ],
  'Computer Science': [
    'Boolean Algebra & Logic Gates',
    'Loops & Conditional Statements in C',
    'OSI Model & Computer Networks',
    'Database & SQL Basics',
  ],
  'Pakistan Studies': [
    'Ideology of Pakistan',
    '1973 Constitution of Pakistan',
    'Pakistan Movement (1940-1947)',
    'Geography & Natural Resources of Pakistan',
  ],
  Islamiat: [
    'Arkan-e-Islam',
    'Mawakhat-e-Madina',
    'Huqooq-ul-Ibad in Quran & Sunnah',
    'Khutba Hijjat-ul-Wida',
  ],
  'General Science': [
    'Solar System & Earth Layers',
    'Human Digestive System',
    'Renewable Energy Sources',
  ],
  Economics: [
    'Law of Demand & Supply',
    'National Income & GDP',
    'Inflation & Monetary Policy',
  ],
};

const ALL_SUGGESTED_TOPICS = Object.values(QUICK_TOPICS_BY_SUBJECT).flat();

const PRESET_MATHS_PROBLEMS: Record<string, string[]> = {
  Physics: [
    'A current of 2.5 A flows through a conductor of resistance 12 Ohm for 4 minutes. Calculate potential difference (V) and total charge (Q).',
    'A body of mass 5 kg accelerates at 3 m/s^2 over a distance of 10 m. Find the force applied and work done.',
  ],
  Mathematics: [
    'Solve the quadratic equation 2x^2 - 7x + 3 = 0 using the quadratic formula and verify roots.',
    'Find the determinant and inverse of matrix A = [[4, 2], [1, 3]].',
  ],
  Chemistry: [
    'Calculate the number of moles and molecules in 36 grams of water (H2O), where atomic masses H=1, O=16.',
  ],
  Biology: [
    'Calculate the net ATP yield in aerobic respiration of 2 glucose molecules and write the balanced photosynthesis equation.',
  ],
};

const RECENT_NOTES_KEY = 'meritpath_recent_notes_v1';

export const GenerateNotesPage: React.FC<GenerateNotesPageProps> = ({ onNavigate }) => {
  const [studentClass, setStudentClass] = useState('Class 9');
  const [customClass, setCustomClass] = useState('');
  const [subject, setSubject] = useState('Biology');
  const [customSubject, setCustomSubject] = useState('');
  const [topic, setTopic] = useState('Photosynthesis');
  const [board, setBoard] = useState('Punjab Board');
  const [languageMode, setLanguageMode] = useState<NotesLanguageMode>('mix');
  const [includeMaths, setIncludeMaths] = useState(true);
  const [selectedMathsQuestion, setSelectedMathsQuestion] = useState('');
  const [pdfTemplate, setPdfTemplate] = useState<PdfDesignTemplate>('modern');
  const [pdfColorTheme, setPdfColorTheme] = useState<PdfColorTheme>('emerald');
  const [autoDownloadPdf, setAutoDownloadPdf] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [systemBanner, setSystemBanner] = useState<string | null>(null);
  const [notes, setNotes] = useState<GeneratedNotesPayload | null>(null);
  const [recentNotes, setRecentNotes] = useState<GeneratedNotesPayload[]>(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_NOTES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const activePalette = PDF_COLOR_THEMES[pdfColorTheme];
  const resolvedClass = studentClass === 'Custom Class...' ? customClass.trim() : studentClass;
  const resolvedSubject = subject === 'Custom Subject...' ? customSubject.trim() : subject;
  const topicChips =
    QUICK_TOPICS_BY_SUBJECT[subject] || [
      'Key Concepts & Definitions',
      'Important Exam Questions',
      'Formula & Problem Solving',
    ];
  const presetMathsList = useMemo(() => {
    return PRESET_MATHS_PROBLEMS[subject] || PRESET_MATHS_PROBLEMS.Physics;
  }, [subject]);

  const handleDownloadPdf = (targetNotes: GeneratedNotesPayload) => {
    setDownloadingPdf(true);
    setErrorMsg(null);
    try {
      const savedFile = downloadNotesAsCustomPdf(targetNotes, pdfTemplate, pdfColorTheme);
      setSystemBanner(`PDF downloaded: ${savedFile}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to export PDF.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleGenerateNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generating) return;
    if (!resolvedClass || !resolvedSubject || topic.trim().length < 2) {
      setErrorMsg('Please enter Class, Subject, and any Topic (at least 2 characters).');
      return;
    }
    setErrorMsg(null);
    setSystemBanner(null);
    setGenerating(true);

    try {
      const res = await fetch('/api/ai/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentClass: resolvedClass,
          subject: resolvedSubject,
          topic: topic.trim(),
          board,
          languageMode,
          includeMaths,
          selectedMathsQuestion: includeMaths ? selectedMathsQuestion.trim() : '',
        }),
      });
      const data = (await res.json()) as GeneratedNotesPayload & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate notes right now.');
      }

      setNotes(data);
      const updatedRecent = [data, ...recentNotes.filter((r) => r.topic !== data.topic)].slice(0, 5);
      setRecentNotes(updatedRecent);
      try {
        window.localStorage.setItem(RECENT_NOTES_KEY, JSON.stringify(updatedRecent));
      } catch {
        // ignore storage limits
      }

      setSystemBanner(
        `Your Notes are ready — ${data.studentClass} ${data.subject}: ${data.topic} (${data.board})`
      );

      // Trigger permitted System Study Notification ("Your Notes are ready")
      await triggerSystemStudyNotification({
        title: 'Your Notes are ready',
        message: `${data.studentClass} ${data.subject} (${data.board}): "${data.topic}" notes & PDF are ready to study.`,
        noticeType: 'notes_ready',
        targetUrl: '/generate-notes',
      });

      if (autoDownloadPdf) {
        downloadNotesAsCustomPdf(data, pdfTemplate, pdfColorTheme);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate study notes.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 pb-20">
      {/* Page Hero */}
      <section className="bg-merit-hero text-white rounded-2xl p-6 sm:p-8 border border-slate-700/60">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <Sparkles className="w-4 h-4" />
              Pakistani Board Syllabus · Automatic Notes &amp; Custom Designed PDF
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-balance">
              Generate Board Notes &amp; Auto PDF
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Select your Class, Subject, Topic, and Pakistani Board (Punjab, FBISE, GB, AJK, KP, Sindh). Generate full notes in Easy Urdu + English mix with solved Maths/Numerical questions and download in your chosen PDF design and color theme.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('practice_tests')}
              className="px-4 py-2.5 rounded-lg border border-slate-600 hover:border-emerald-400 text-slate-200 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Open Practice Tests
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai_tutor')}
              className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Ask AI Study Tutor
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Generator Controls & Custom PDF Design */}
        <form
          onSubmit={handleGenerateNotes}
          className="lg:col-span-5 merit-card rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <BookOpen className="w-5 h-5 text-emerald-700" />
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              1. Syllabus &amp; Language Setup
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="notes-class" className="block text-xs font-semibold text-slate-700 mb-1">
                Class
              </label>
              <select
                id="notes-class"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {NOTES_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
              {studentClass === 'Custom Class...' && (
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={customClass}
                  onChange={(e) => setCustomClass(e.target.value)}
                  placeholder="Enter your class (e.g., Class 8, MDCAT, BS)"
                  className="mt-2 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              )}
            </div>

            <div>
              <label htmlFor="notes-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                Subject
              </label>
              <select
                id="notes-subject"
                value={subject}
                onChange={(e) => {
                  const nextSub = e.target.value;
                  setSubject(nextSub);
                  const isStandardSuggested =
                    !topic.trim() || ALL_SUGGESTED_TOPICS.includes(topic.trim());
                  const firstChip = QUICK_TOPICS_BY_SUBJECT[nextSub]?.[0];
                  if (isStandardSuggested && firstChip) {
                    setTopic(firstChip);
                  }
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {NOTES_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              {subject === 'Custom Subject...' && (
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Enter any subject (e.g., Civics, Statistics)"
                  className="mt-2 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              )}
            </div>
          </div>

          <div>
            <label htmlFor="notes-board" className="block text-xs font-semibold text-slate-700 mb-1">
              Board
            </label>
            <select
              id="notes-board"
              value={board}
              onChange={(e) => setBoard(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {PAKISTANI_BOARDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="notes-topic" className="block text-xs font-semibold text-slate-700">
                Any Topic, Chapter, or Question
              </label>
              {topic && (
                <button
                  type="button"
                  onClick={() => setTopic('')}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#08182e] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <input
              id="notes-topic"
              type="text"
              required
              minLength={2}
              maxLength={220}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Type ANY topic (English, Roman Urdu, Urdu, Maths problem)..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            <div className="text-[11px] text-slate-500 mt-2">
              Suggested topics (click one, or type your own topic above):
            </div>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {topicChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setTopic(chip)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer transition-colors ${
                    topic === chip
                      ? 'bg-[#08182e] text-white border-[#08182e]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-600'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="notes-language" className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
              <Languages className="w-3.5 h-3.5 text-emerald-700" />
              Explanation Language Option
            </label>
            <select
              id="notes-language"
              value={languageMode}
              onChange={(e) => setLanguageMode(e.target.value as NotesLanguageMode)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="mix">Easy Urdu + English Mix (Recommended)</option>
              <option value="bilingual_split">English + Urdu Script Side-by-Side</option>
              <option value="english">English Only</option>
              <option value="urdu">Urdu Medium</option>
            </select>
          </div>

          {/* Selected Maths / Numerical Question Option */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08182e]">
                <Calculator className="w-4 h-4 text-emerald-700" />
                Include Solved Maths / Numerical Solution
              </span>
              <input
                type="checkbox"
                checked={includeMaths}
                onChange={(e) => setIncludeMaths(e.target.checked)}
                className="w-4 h-4 accent-emerald-700 cursor-pointer"
              />
            </label>

            {includeMaths && (
              <div className="space-y-2">
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setSelectedMathsQuestion(e.target.value);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
                >
                  <option value="">Auto-pick board numerical (or select preset)...</option>
                  {presetMathsList.map((prob, idx) => (
                    <option key={idx} value={prob}>
                      {prob.slice(0, 75)}...
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={selectedMathsQuestion}
                  onChange={(e) => setSelectedMathsQuestion(e.target.value)}
                  placeholder="Optional: paste your own Maths or Numerical question to include full step-by-step solution..."
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>
            )}
          </div>

          {/* PDF Design & Color Theme Selection */}
          <div className="pt-2 border-t border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#08182e]">
              <Palette className="w-4 h-4 text-emerald-700" />
              2. Select PDF Design &amp; Color Theme
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PDF_DESIGN_TEMPLATES.map((tpl) => {
                const active = pdfTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setPdfTemplate(tpl.id)}
                    className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'border-emerald-700 bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#08182e]">{tpl.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                      {tpl.description}
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">PDF Color Theme</div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(PDF_COLOR_THEMES) as PdfColorTheme[]).map((themeKey) => {
                  const palette = PDF_COLOR_THEMES[themeKey];
                  const active = pdfColorTheme === themeKey;
                  return (
                    <button
                      key={themeKey}
                      type="button"
                      onClick={() => setPdfColorTheme(themeKey)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                        active
                          ? 'border-[#08182e] bg-slate-100 text-[#08182e]'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: palette.accent }}
                        aria-hidden="true"
                      />
                      {palette.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={autoDownloadPdf}
                onChange={(e) => setAutoDownloadPdf(e.target.checked)}
                className="w-4 h-4 accent-emerald-700"
              />
              Auto-download PDF immediately when notes are generated
            </label>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#08182e] to-emerald-800 hover:from-[#0f2747] hover:to-emerald-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-emerald-300" />
            {generating ? 'Generating Board Notes...' : 'Generate Notes'}
          </button>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}
        </form>

        {/* Right: Designed Notes Preview & Instant PDF Download */}
        <div className="lg:col-span-7 space-y-5">
          {systemBanner && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-900">
                <BellRing className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{systemBanner}</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            </div>
          )}

          {!notes ? (
            <div className="merit-card rounded-2xl p-8 sm:p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#08182e] text-emerald-400 flex items-center justify-center mx-auto">
                <FileText className="w-7 h-7" />
              </div>
              <div className="space-y-1.5 max-w-lg mx-auto">
                <h2 className="font-display text-xl font-bold text-[#08182e]">
                  Ready to Build Your Custom Board Notes PDF
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Choose Class, Subject, Topic, Board, optional Urdu + English mix, Maths/Numerical solution, and your favorite PDF style on the left, then click <strong>Generate Notes</strong>.
                </p>
              </div>
            </div>
          ) : (
            <div
              className={`bg-white rounded-2xl overflow-hidden shadow-sm border-2`}
              style={{ borderColor: activePalette.border }}
            >
              {/* Live Designed PDF Header Preview */}
              <div
                className="p-6 text-white space-y-2"
                style={{ backgroundColor: activePalette.primary }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-200">
                    {notes.board} · {notes.studentClass} · {pdfTemplate.toUpperCase()} LAYOUT
                  </div>
                  <button
                    type="button"
                    disabled={downloadingPdf}
                    onClick={() => handleDownloadPdf(notes)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm"
                    style={{ backgroundColor: activePalette.accent }}
                  >
                    <Download className="w-4 h-4" />
                    {downloadingPdf ? 'Preparing PDF...' : 'Download Designed PDF'}
                  </button>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">
                  {notes.subject}: {notes.topic}
                </h2>
                <p className="text-xs sm:text-sm text-slate-200">{notes.boardAlignmentNote}</p>
              </div>

              <div
                className={`p-6 space-y-6 ${
                  pdfTemplate === 'cornell' ? 'md:grid md:grid-cols-12 md:gap-6 md:space-y-0' : ''
                }`}
              >
                {pdfTemplate === 'cornell' && (
                  <aside
                    className="md:col-span-4 rounded-xl p-4 space-y-4 border"
                    style={{
                      backgroundColor: activePalette.tintBg,
                      borderColor: activePalette.border,
                    }}
                  >
                    <div
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: activePalette.primary }}
                    >
                      Cornell Key Cues
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700">
                      <li>• Definition ({notes.topic})</li>
                      {notes.explanation.map((e, i) => (
                        <li key={i}>• {e.heading}</li>
                      ))}
                      <li>• {notes.keyPoints.length} Revision Key Points</li>
                      {notes.mathsQuestion && <li>• Solved Numerical / Maths</li>}
                      <li>• Board Short Q&amp;As</li>
                    </ul>
                  </aside>
                )}

                <div className={`${pdfTemplate === 'cornell' ? 'md:col-span-8' : ''} space-y-6`}>
                  {/* 1. Definition */}
                  <section
                    className="rounded-xl p-4 border space-y-2"
                    style={{
                      backgroundColor: activePalette.tintBg,
                      borderColor: activePalette.border,
                    }}
                  >
                    <h3
                      className="font-display text-base font-bold"
                      style={{ color: activePalette.primary }}
                    >
                      1. Definition
                    </h3>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {notes.definition.english}
                    </p>
                    {notes.definition.urdu && (
                      <p
                        dir="rtl"
                        className="text-sm font-medium text-right leading-loose pt-1 border-t border-slate-200/70"
                        style={{ color: activePalette.accent }}
                      >
                        {notes.definition.urdu}
                      </p>
                    )}
                  </section>

                  {/* 2. Explanation */}
                  <section className="space-y-3">
                    <h3
                      className="font-display text-base font-bold pb-1.5 border-b"
                      style={{ color: activePalette.primary, borderColor: activePalette.border }}
                    >
                      2. Detailed Explanation (Easy Urdu + English)
                    </h3>
                    <div
                      className={`grid gap-3 ${
                        pdfTemplate === 'cheatsheet' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {notes.explanation.map((sec, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border p-4 space-y-2"
                          style={{ borderColor: activePalette.border }}
                        >
                          <div
                            className="font-display text-sm font-bold"
                            style={{ color: activePalette.primary }}
                          >
                            {sec.heading}
                          </div>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {sec.englishOrMix}
                          </p>
                          {sec.urduSummary && (
                            <p dir="rtl" className="text-sm text-slate-700 text-right leading-loose">
                              {sec.urduSummary}
                            </p>
                          )}
                          {sec.realLifeExample && (
                            <div
                              className="text-xs font-medium px-3 py-2 rounded-lg"
                              style={{
                                backgroundColor: activePalette.tintBg,
                                color: activePalette.accent,
                              }}
                            >
                              Example: {sec.realLifeExample}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* 3. Key Points */}
                  <section className="space-y-3">
                    <h3
                      className="font-display text-base font-bold pb-1.5 border-b"
                      style={{ color: activePalette.primary, borderColor: activePalette.border }}
                    >
                      3. Key Exam Points
                    </h3>
                    <ul
                      className={`grid gap-2.5 ${
                        pdfTemplate === 'cheatsheet' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                      }`}
                    >
                      {notes.keyPoints.map((kp, idx) => (
                        <li
                          key={idx}
                          className="rounded-lg border p-3 text-sm text-slate-800 space-y-1 bg-slate-50/70"
                          style={{ borderColor: activePalette.border }}
                        >
                          <div className="font-semibold">• {kp.point}</div>
                          {kp.urduHint && (
                            <div dir="rtl" className="text-xs text-slate-600 text-right">
                              {kp.urduHint}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>

                  {/* 4. Solved Maths / Numerical Solution */}
                  {notes.mathsQuestion && (
                    <section
                      className="rounded-xl border-2 p-4 space-y-3"
                      style={{
                        borderColor: activePalette.accent,
                        backgroundColor: activePalette.tintBg,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Calculator className="w-4 h-4" style={{ color: activePalette.accent }} />
                        <h3
                          className="font-display text-base font-bold"
                          style={{ color: activePalette.primary }}
                        >
                          4. {notes.mathsQuestion.questionTitle}
                        </h3>
                      </div>
                      <p className="text-sm font-semibold text-[#08182e]">
                        {notes.mathsQuestion.questionText}
                      </p>
                      {notes.mathsQuestion.givenData.length > 0 && (
                        <div className="text-xs font-mono bg-white border border-slate-200 rounded-lg p-2.5 text-slate-700">
                          <strong>Given Data:</strong> {notes.mathsQuestion.givenData.join(' · ')}
                        </div>
                      )}
                      {notes.mathsQuestion.formula && (
                        <div
                          className="text-xs sm:text-sm font-mono font-bold bg-white border rounded-lg px-3 py-2"
                          style={{ borderColor: activePalette.border, color: activePalette.accent }}
                        >
                          Formula: {notes.mathsQuestion.formula}
                        </div>
                      )}
                      <ol className="space-y-1.5 text-xs sm:text-sm text-slate-800 list-decimal pl-5">
                        {notes.mathsQuestion.steps.map((st, i) => (
                          <li key={i}>{st}</li>
                        ))}
                      </ol>
                      <div
                        className="text-sm font-bold px-3 py-2 rounded-lg text-white inline-block"
                        style={{ backgroundColor: activePalette.accent }}
                      >
                        Final Answer: {notes.mathsQuestion.finalAnswer}
                      </div>
                    </section>
                  )}

                  {/* 5. Board Short Questions */}
                  {notes.shortQuestions.length > 0 && (
                    <section className="space-y-2.5">
                      <h3
                        className="font-display text-base font-bold pb-1.5 border-b"
                        style={{ color: activePalette.primary, borderColor: activePalette.border }}
                      >
                        5. Board Exam Short Questions
                      </h3>
                      <div className="space-y-2">
                        {notes.shortQuestions.map((sq, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-slate-200 p-3 text-xs sm:text-sm space-y-1"
                          >
                            <div className="font-bold text-[#08182e]">
                              Q{idx + 1}: {sq.question}
                            </div>
                            <div className="text-slate-700">
                              <strong>Ans:</strong> {sq.answer}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Saved Recent Notes History */}
          {recentNotes.length > 0 && (
            <div className="merit-card rounded-2xl p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Recent Generated Notes (Click to Reload or Re-Download PDF)
              </div>
              <div className="flex flex-wrap gap-2">
                {recentNotes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setNotes(item)}
                    className="px-3 py-2 rounded-lg border border-slate-200 hover:border-emerald-700 bg-slate-50 text-xs font-semibold text-[#08182e] cursor-pointer"
                  >
                    {item.studentClass} · {item.subject}: {item.topic}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
