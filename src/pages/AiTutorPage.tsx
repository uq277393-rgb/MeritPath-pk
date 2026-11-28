import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookOpen,
  Bot,
  CheckCircle2,
  HelpCircle,
  Languages,
  Loader2,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  User,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MCQ, PageView } from '../types/exam';
import { searchWebsiteContent, WebsiteSearchHit } from '../utils/websiteSearch';
import { isPlainLeftClick } from '../utils/seo';

interface AiTutorPageProps {
  initialTopic?: string;
  onClearInitialTopic?: () => void;
  onNavigate?: (page: PageView) => void;
  onSelectPost?: (orgId: string, postId: string) => void;
}

type TutorMode = 'qa' | 'quiz' | 'explain';
type LanguageMode = 'en' | 'ur' | 'bilingual';

interface TutorMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  quizMcqs?: MCQ[];
  matchedLinks?: WebsiteSearchHit[];
  modeLabel?: string;
}

const EXAM_TRACKS = [
  'All Pakistan & AJK Competitive Exams',
  'Pakistan Army / Navy / PAF (Soldier, Clerk, ISSB)',
  'Police Forces (Punjab, AJK, KP, Sindh)',
  'Public Service Commissions (FPSC, PPSC, AJKPSC)',
  'Teaching Cadres (EST, SST, Lecturer)',
  'Testing Services (NTS, ETEA, OTS, CTS)',
];

const QUICK_PROMPTS: { label: string; prompt: string; mode: TutorMode }[] = [
  {
    label: 'Website Kis Ne Banayi? (Founder)',
    prompt: 'MeritPath PK website kis ne banayi, kab bani aur is website me students ke liye kya kya available hai?',
    mode: 'qa',
  },
  {
    label: 'Find Jobs & Syllabus on Site',
    prompt: 'Is website me Pakistan aur AJK ki kaun kaun si jobs, syllabi aur 5000 MCQs packs mojood hain? Direct links aur rules batayen.',
    mode: 'qa',
  },
  {
    label: 'AJK Constitution 1974',
    prompt: 'Explain the key constitutional points of AJK Interim Constitution 1974 for AJKPSC preparation.',
    mode: 'qa',
  },
  {
    label: '5 Pak Studies MCQs',
    prompt: 'Pakistan Movement 1906 to 1947 and Constitution of 1973',
    mode: 'quiz',
  },
  {
    label: 'Math Percentage Shortcut',
    prompt: 'Teach me fast mental math shortcuts for Percentage, Ratio, and Average questions without calculator.',
    mode: 'explain',
  },
];

function renderInlineFormatting(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#08182e]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-slate-700">
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          const cleanHeading = trimmed.replace(/^#{2,3}\s+/, '');
          return (
            <div key={idx} className="font-display font-bold text-[#08182e] pt-1">
              {renderInlineFormatting(cleanHeading)}
            </div>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-emerald-700 font-bold mt-0.5">•</span>
              <span className="flex-1">{renderInlineFormatting(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export const AiTutorPage: React.FC<AiTutorPageProps> = ({
  initialTopic = '',
  onClearInitialTopic,
  onNavigate,
  onSelectPost,
}) => {
  const { toggleBookmark, isBookmarked, profile } = useAuth();

  const [mode, setMode] = useState<TutorMode>('qa');
  const [examTrack, setExamTrack] = useState<string>(EXAM_TRACKS[0]);
  const [languageMode, setLanguageMode] = useState<LanguageMode>('bilingual');
  const [inputText, setInputText] = useState(initialTopic);
  const [finderQuery, setFinderQuery] = useState('');
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      modeLabel: 'Student Study & Website Assistant',
      text: `Assalam-o-Alaikum${profile.displayName && profile.displayName !== 'Guest Student' ? ` ${profile.displayName.split(' ')[0]}` : ''}! I am **MeritPath AI Tutor** — built specially for Pakistan & AJK students.\n\n- Ask any study question (**Pak Studies, AJK Studies, Islamiat, English, GK, Science, Computer, Math**) in English, Urdu, or Roman Urdu.\n- Ask about **anything on this website** (FPSC, PPSC, AJKPSC, Army, Police, WAPDA, Bank syllabi, 5000 MCQs Pack rules, or even **who created MeritPath PK & when**) and I will find the exact details and direct links for you.\n- Switch to **5-MCQ Quiz** anytime to generate custom exam MCQs.`,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>({});

  const endOfFeedRef = useRef<HTMLDivElement | null>(null);

  const openHit = (hit: WebsiteSearchHit) => {
    if (hit.orgId && hit.postId && onSelectPost) {
      onSelectPost(hit.orgId, hit.postId);
      return;
    }
    if (onNavigate) {
      onNavigate(hit.pageView);
    }
  };

  const finderResults = finderQuery.trim()
    ? searchWebsiteContent(finderQuery, [], 5)
    : [];

  useEffect(() => {
    if (initialTopic.trim()) {
      setInputText(initialTopic);
      onClearInitialTopic?.();
    }
  }, [initialTopic, onClearInitialTopic]);

  useEffect(() => {
    endOfFeedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, loading]);

  const submitPrompt = async (customPrompt?: string, overrideMode?: TutorMode) => {
    const prompt = (customPrompt ?? inputText).trim();
    const activeMode = overrideMode ?? mode;

    if (!prompt || loading) return;

    setErrorMsg(null);
    if (!customPrompt) {
      setInputText('');
    }
    if (overrideMode) {
      setMode(overrideMode);
    }

    const userMsg: TutorMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: prompt,
      modeLabel:
        activeMode === 'quiz'
          ? '5-MCQ AI Quiz'
          : activeMode === 'explain'
          ? 'Topic Explainer'
          : 'Q&A Tutor',
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLoading(true);

    try {
      if (activeMode === 'quiz') {
        const response = await fetch('/api/ai/quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: prompt,
            examTrack,
            languageMode,
            count: 5,
          }),
        });
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error(
            'AI API route returned an invalid response. Please ensure the full-stack server (node server.ts) is running with GEMINI_API_KEY configured.'
          );
        }
        const data = (await response.json()) as {
          intro?: string;
          mcqs?: MCQ[];
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error || 'Failed to generate AI practice quiz.');
        }

        const aiMsg: TutorMessage = {
          id: `m_${Date.now()}`,
          role: 'model',
          modeLabel: 'AI Practice Quiz (5 MCQs)',
          text: data.intro || `Practice quiz generated for ${prompt}:`,
          quizMcqs: data.mcqs || [],
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        const chatHistory = nextMessages
          .filter((m) => m.id !== 'welcome' && !m.quizMcqs)
          .slice(0, -1)
          .map((m) => ({ role: m.role, text: m.text }));

        const response = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: prompt,
            history: chatHistory,
            examTrack,
            languageMode,
            studyMode: activeMode === 'explain' ? 'explain' : 'qa',
          }),
        });

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error(
            'AI API route returned an invalid response. Please ensure the full-stack server (node server.ts) is running with GEMINI_API_KEY configured.'
          );
        }
        const data = (await response.json()) as {
          reply?: string;
          matchedLinks?: WebsiteSearchHit[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error || 'Failed to reach MeritPath AI Tutor.');
        }

        const aiMsg: TutorMessage = {
          id: `m_${Date.now()}`,
          role: 'model',
          modeLabel: activeMode === 'explain' ? 'Step-by-Step Explanation' : 'AI Study & Website Answer',
          text: data.reply || 'No response generated.',
          matchedLinks: Array.isArray(data.matchedLinks) ? data.matchedLinks : [],
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Tutor right now.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages((prev) => [prev[0]]);
    setQuizSelections({});
    setErrorMsg(null);
  };

  return (
    <div className="bg-[#f3f6fa] pb-20">
      {/* Header Banner */}
      <section className="bg-merit-hero text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-2">
              <Bot className="w-4 h-4" />
              24/7 Competitive Exams Assistant · English & Urdu Support
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              MeritPath AI Study Tutor
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Ask syllabus questions, get step-by-step explanations in English or Urdu, and generate custom 5-MCQ practice sets for Pakistan & AJK exams.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetChat}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-600 hover:border-emerald-400 text-xs sm:text-sm font-semibold text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            New Session
          </button>
        </div>
      </section>

      {/* Two-Zone Study Workspace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Control & Topic Deck */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="merit-card rounded-2xl p-5 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#08182e] mb-2">
                1. Tutor Study Mode
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMode('qa')}
                  className={`px-2 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'qa'
                      ? 'bg-white text-[#08182e] shadow-xs'
                      : 'text-slate-600 hover:text-[#08182e]'
                  }`}
                >
                  Q&A Tutor
                </button>
                <button
                  type="button"
                  onClick={() => setMode('quiz')}
                  className={`px-2 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'quiz'
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-[#08182e]'
                  }`}
                >
                  5-MCQ Quiz
                </button>
                <button
                  type="button"
                  onClick={() => setMode('explain')}
                  className={`px-2 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    mode === 'explain'
                      ? 'bg-white text-[#08182e] shadow-xs'
                      : 'text-slate-600 hover:text-[#08182e]'
                  }`}
                >
                  Explainer
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="ai-exam-track"
                className="block text-xs font-semibold text-[#08182e] mb-2"
              >
                2. Target Exam Track
              </label>
              <select
                id="ai-exam-track"
                value={examTrack}
                onChange={(e) => setExamTrack(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {EXAM_TRACKS.map((track) => (
                  <option key={track} value={track}>
                    {track}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#08182e] mb-2">
                <Languages className="w-3.5 h-3.5 text-emerald-700" />
                3. Response Language
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'en', label: 'English' },
                    { id: 'bilingual', label: 'EN + Urdu' },
                    { id: 'ur', label: 'Urdu' },
                  ] as const
                ).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setLanguageMode(lang.id)}
                    className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      languageMode === lang.id
                        ? 'bg-white text-[#08182e] shadow-xs'
                        : 'text-slate-600 hover:text-[#08182e]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <div className="text-xs font-semibold text-[#08182e] mb-2.5">
                Quick Starter Prompts
              </div>
              <div className="space-y-2">
                {QUICK_PROMPTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={loading}
                    onClick={() => submitPrompt(item.prompt, item.mode)}
                    className="w-full text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/40 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#08182e]">{item.label}</span>
                      <span className="text-[11px] font-medium text-emerald-700">
                        {item.mode === 'quiz' ? 'Quiz' : item.mode === 'explain' ? 'Explain' : 'Ask'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="text-xs font-semibold text-[#08182e]">
                Direct Website Content Finder
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={finderQuery}
                  onChange={(e) => setFinderQuery(e.target.value)}
                  placeholder="Find Army, AJKPSC, 5000 MCQs, founder..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              {finderResults.length > 0 && (
                <div className="space-y-1.5">
                  {finderResults.map((hit) => (
                    <a
                      key={hit.id}
                      href={hit.path}
                      onClick={(e) => {
                        if (!isPlainLeftClick(e)) return;
                        e.preventDefault();
                        openHit(hit);
                      }}
                      className="block p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-emerald-600 hover:bg-emerald-50/40 transition-colors"
                    >
                      <div className="text-[11px] font-semibold text-emerald-700">
                        {hit.categoryLabel}
                      </div>
                      <div className="text-xs font-bold text-[#08182e] mt-0.5 line-clamp-1">
                        {hit.title}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                        {hit.snippet}
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-amber-300/80 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              AI responses support your ~80% syllabus preparation and concept clarity. Always verify official job advertisements on FPSC, PPSC, AJKPSC, or Army portals.
            </span>
          </div>
        </aside>

        {/* Right Interactive Chat & Quiz Stage */}
        <div className="lg:col-span-8 merit-card rounded-2xl flex flex-col min-h-[580px] max-h-[780px] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#08182e] truncate">
              <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="truncate">{examTrack}</span>
            </div>
            <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
              {mode === 'quiz' ? 'Generates 5 Interactive MCQs' : mode === 'explain' ? 'Detailed Breakdown' : 'Direct Exam Q&A'}
            </span>
          </div>

          {/* Conversation Feed */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-white">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-lg bg-[#08182e] text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-4 py-3 ${
                      isUser
                        ? 'bg-[#08182e] text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-800'
                    }`}
                  >
                    {msg.modeLabel && (
                      <div
                        className={`text-[11px] font-medium mb-1 ${
                          isUser ? 'text-emerald-300' : 'text-emerald-700'
                        }`}
                      >
                        {msg.modeLabel}
                      </div>
                    )}

                    {isUser ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <FormattedReply text={msg.text} />
                    )}

                    {/* Interactive AI Quiz Cards */}
                    {msg.quizMcqs && msg.quizMcqs.length > 0 && (
                      <div className="mt-4 space-y-4">
                        {msg.quizMcqs.map((q, qIdx) => {
                          const selectedOpt = quizSelections[q.id];
                          const answered = selectedOpt !== undefined;
                          const bookmarked = isBookmarked(q.id);

                          return (
                            <div
                              key={q.id}
                              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-sm font-semibold text-[#08182e]">
                                  <span className="font-mono text-emerald-700 mr-1.5">
                                    Q{qIdx + 1}.
                                  </span>
                                  {q.question}
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    toggleBookmark(q, 'MeritPath AI Quiz')
                                  }
                                  aria-label="Bookmark question"
                                  className={`p-1.5 rounded-md border shrink-0 cursor-pointer transition-colors ${
                                    bookmarked
                                      ? 'bg-amber-50 border-amber-300 text-amber-700'
                                      : 'border-slate-200 text-slate-400 hover:text-slate-700'
                                  }`}
                                >
                                  <Bookmark
                                    className={`w-3.5 h-3.5 ${bookmarked ? 'fill-amber-500' : ''}`}
                                  />
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, oIdx) => {
                                  const isPicked = selectedOpt === oIdx;
                                  const isRight = q.correctIndex === oIdx;
                                  let btnStyle =
                                    'border-slate-200 bg-slate-50/70 hover:border-emerald-600 text-slate-800';
                                  if (answered) {
                                    if (isRight) {
                                      btnStyle =
                                        'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                                    } else if (isPicked) {
                                      btnStyle =
                                        'border-rose-500 bg-rose-50 text-rose-900';
                                    } else {
                                      btnStyle = 'border-slate-200 bg-white text-slate-500';
                                    }
                                  }

                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      disabled={answered}
                                      onClick={() =>
                                        setQuizSelections((prev) => {
                                          if (prev[q.id] !== undefined) return prev;
                                          return { ...prev, [q.id]: oIdx };
                                        })
                                      }
                                      className={`text-left px-3 py-2 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                                        answered ? 'cursor-default' : 'cursor-pointer'
                                      } ${btnStyle}`}
                                    >
                                      <span>
                                        <span className="font-mono font-semibold mr-1.5">
                                          {String.fromCharCode(65 + oIdx)}.
                                        </span>
                                        {opt}
                                      </span>
                                      {answered && isRight && (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                      )}
                                      {answered && isPicked && !isRight && (
                                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {answered && (
                                <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-start gap-2">
                                  <HelpCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                                  <span>{q.explanation}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Matched MeritPath PK Pages Found for Student */}
                    {msg.matchedLinks && msg.matchedLinks.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200/90 space-y-2">
                        <div className="text-[11px] font-semibold text-slate-600">
                          Found on MeritPath PK — Open Directly:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {msg.matchedLinks.map((hit) => (
                            <a
                              key={hit.id}
                              href={hit.path}
                              onClick={(e) => {
                                if (!isPlainLeftClick(e)) return;
                                e.preventDefault();
                                openHit(hit);
                              }}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-emerald-600 text-xs transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="text-[10px] font-semibold text-emerald-700 truncate">
                                  {hit.categoryLabel}
                                </div>
                                <div className="font-semibold text-[#08182e] truncate">
                                  {hit.title}
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#08182e] text-emerald-400 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                  {mode === 'quiz'
                    ? 'Preparing 5 custom exam MCQs...'
                    : 'MeritPath AI Tutor is writing your answer...'}
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">{errorMsg}</div>
              </div>
            )}

            <div ref={endOfFeedRef} />
          </div>

          {/* Prompt Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitPrompt();
            }}
            className="p-4 border-t border-slate-200 bg-slate-50/90 flex flex-col sm:flex-row gap-2.5"
          >
            <textarea
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submitPrompt();
                }
              }}
              placeholder={
                mode === 'quiz'
                  ? 'Enter a topic for 5 MCQs (e.g. AJK Geography, 1973 Constitution, English Idioms)...'
                  : mode === 'explain'
                  ? 'Paste a tough MCQ or topic you want explained step-by-step...'
                  : 'Ask anything in English, Urdu, or Roman Urdu (e.g. Pak Army Clerk syllabus tips)...'
              }
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-none"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 disabled:opacity-50 text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
            >
              <Send className="w-4 h-4" />
              {mode === 'quiz' ? 'Generate Quiz' : 'Ask AI'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
