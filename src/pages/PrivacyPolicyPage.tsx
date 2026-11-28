import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  PlayCircle,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PageView, StudyVideoRecord } from '../types/exam';
import { parseStudyVideoUrl } from '../utils/videoUrl';
import { useAuth } from '../context/AuthContext';

interface StudyVideoCardProps {
  video: StudyVideoRecord;
  onDelete?: (id: string) => void;
}

export const StudyVideoCard: React.FC<StudyVideoCardProps> = ({ video, onDelete }) => {
  const parsed = parseStudyVideoUrl(video.videoUrl);

  return (
    <div className="merit-card rounded-xl overflow-hidden flex flex-col">
      <div className="aspect-video bg-[#08182e] relative border-b border-slate-200">
        {parsed.valid && parsed.embedUrl ? (
          <iframe
            src={parsed.embedUrl}
            title={video.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 p-4 text-center">
            <PlayCircle className="w-8 h-8 text-emerald-400 mb-2" />
            <span className="text-xs">Preview unavailable — open directly on {video.platform}</span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs text-slate-500">
              <span className="font-semibold text-emerald-700">{video.platform}</span>
              <span aria-hidden="true"> · </span>
              <span>{video.subject}</span>
              <span aria-hidden="true"> · </span>
              <span>{video.orgName}</span>
            </div>
            {onDelete && (
              <button
                type="button"
                aria-label="Delete study video"
                onClick={() => onDelete(video.id)}
                className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-red-700 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <h3 className="font-display text-base font-bold text-[#08182e] leading-snug">
            {video.title}
          </h3>
          {video.description && (
            <p className="text-xs text-slate-600 leading-relaxed">{video.description}</p>
          )}
        </div>

        {parsed.cleanUrl && (
          <a
            href={parsed.cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#08182e] hover:text-emerald-700 pt-2 border-t border-slate-100"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Watch directly on {video.platform}
          </a>
        )}
      </div>
    </div>
  );
};

interface PrivacyPolicyPageProps {
  onNavigate: (page: PageView) => void;
  section?: 'privacy_policy' | 'terms' | 'disclaimer' | 'contact';
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({
  onNavigate,
  section = 'privacy_policy',
}) => {
  const { submitContactMessage, profile, firebaseUser } = useAuth();
  const [name, setName] = useState(firebaseUser ? profile.displayName : '');
  const [email, setEmail] = useState(firebaseUser ? profile.email : '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [contactFeedback, setContactFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactFeedback(null);
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setContactFeedback({
        type: 'ok',
        text: 'Thank you! Your message has been sent successfully to the MeritPath PK team.',
      });
      setSubject('');
      setMessage('');
    } catch (err) {
      setContactFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#08182e] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        {/* Sub-page Policy Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
          {(
            [
              { id: 'privacy_policy', label: 'Privacy Policy' },
              { id: 'terms', label: 'Terms & Conditions' },
              { id: 'disclaimer', label: 'Disclaimer' },
              { id: 'contact', label: 'Contact Us' },
              { id: 'about_author', label: 'About Us' },
            ] as const
          ).map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#08182e] text-white'
                    : 'text-slate-600 hover:text-[#08182e] hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: PRIVACY POLICY */}
      {section === 'privacy_policy' && (
        <>
          <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-10 space-y-3 border border-slate-700/60">
            <div className="text-xs font-semibold text-emerald-400 tracking-wide">
              Data Privacy & Google AdSense Compliance
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-balance">
              Privacy Policy — MeritPath PK
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Last Updated: November 26, 2026. This Privacy Policy explains what information MeritPath PK collects, how we use it, and how cookies and Google AdSense operate on this website.
            </p>
          </div>

          <section className="merit-card rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                1. Information We Collect
              </h2>
              <p>
                When you create an account or sign in via Google or Email/Password using Firebase Authentication, we collect only your display name, email address, chosen exam goal, 5,000 MCQs pack progress (attempted, correct, wrong, and pack points), test history, and saved bookmarks. If you submit a Contact Us form, we collect your name, email, subject, and inquiry message solely to respond to your request.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                2. How We Use Collected Information
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>To save and synchronize your private 5,000 MCQs pack progress, scores, and revision bookmarks across sessions.</li>
                <li>To display your personal statistics inside your private Student Profile page only.</li>
                <li>To respond to student questions, syllabus correction requests, and support messages.</li>
                <li>We never sell, rent, or publicly expose student emails, account progress, or personal data.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                3. Cookies & Browser Storage
              </h2>
              <p>
                MeritPath PK uses browser localStorage and essential authentication cookies to remember your active quiz lock state (ensuring ticked answers remain locked during an ongoing test until submission), selected syllabus view, and signed-in session state. You may clear cookies or browser storage in your browser settings at any time.
              </p>
            </div>

            <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-5">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                4. Google AdSense & Third-Party Advertising Cookies
              </h2>
              <p>
                MeritPath PK uses Google AdSense to serve educational and relevant display advertisements so our study platform remains free for students across Pakistan and Azad Kashmir.
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Third-party vendors, including Google, use cookies (such as the DoubleClick DART cookie) to serve ads based on a user’s prior visits to this website or other websites on the internet.
                </li>
                <li>
                  Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to MeritPath PK and/or other sites on the Internet.
                </li>
                <li>
                  Users may opt out of personalized advertising by visiting{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-semibold underline"
                  >
                    Google Ads Settings
                  </a>{' '}
                  or{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-semibold underline"
                  >
                    www.aboutads.info
                  </a>.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                5. Embedded Study Lectures & External Official Portals
              </h2>
              <p>
                Official job links (FPSC, PPSC, AJKPSC, NTS, JoinPakArmy, etc.) and embedded YouTube/Facebook lectures direct you to external third-party platforms governed by their own privacy policies.
              </p>
            </div>
          </section>
        </>
      )}

      {/* SECTION 2: TERMS & CONDITIONS */}
      {section === 'terms' && (
        <>
          <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-10 space-y-3 border border-slate-700/60">
            <div className="text-xs font-semibold text-emerald-400 tracking-wide">
              Website Usage & Academic Conduct
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-balance">
              Terms & Conditions
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              By accessing and using MeritPath PK, you agree to comply with these educational terms of service.
            </p>
          </div>

          <section className="merit-card rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                1. Educational Purpose & Personal Use
              </h2>
              <p>
                All syllabi, topic notes, 5,000 MCQs packs, timed mock tests, and past paper extracts on MeritPath PK are provided strictly for personal competitive exam preparation. Automated scraping, mass copying, or commercial resale of our MCQ bank is strictly prohibited.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                2. User Accounts & Private Profiles
              </h2>
              <p>
                Each user account maintains an independent, private profile recording MCQ pack unlocks, correct/wrong breakdowns, points earned from solving MCQ packs, and revision bookmarks. Users are responsible for maintaining the confidentiality of their login credentials.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                3. MCQ Pack Locking &amp; Points Rules
              </h2>
              <p>
                Pack 1 of the 5,000 MCQs Bank is unlocked free for trial. Packs 2 to 50 are locked by default and unlock sequentially when you complete 100% of the previous pack (all 100 MCQs). Profile points are awarded strictly for correct MCQ answers inside the 5,000 MCQs Packs to track your pack mastery and unlock progression—they have no cash value, no withdrawal, and are visible privately inside your signed-in Profile page.
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#08182e]">
                4. Advertising & Third-Party Links
              </h2>
              <p>
                Standard display ads help fund hosting and free exam resources. Clicking advertisements does not award points or affect exam scores. MeritPath PK is not responsible for external websites linked in job announcements.
              </p>
            </div>
          </section>
        </>
      )}

      {/* SECTION 3: DISCLAIMER */}
      {section === 'disclaimer' && (
        <>
          <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-10 space-y-3 border border-slate-700/60">
            <div className="text-xs font-semibold text-amber-400 tracking-wide">
              Academic Scope & Official Non-Affiliation Notice
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-balance">
              Exam Preparation Disclaimer
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Clear notice on question authenticity, syllabus coverage (~80%), and official government portal verification.
            </p>
          </div>

          <section className="bg-white border border-amber-300/80 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#08182e]">
                Practice MCQs Are for Preparation — Not Official Exam Papers
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                MeritPath PK is an independent educational preparation platform built for students across Pakistan and Azad Jammu & Kashmir. We are{' '}
                <strong className="text-[#08182e]">
                  not officially affiliated with FPSC, PPSC, SPSC, KPPSC, BPSC, AJKPSC, NTS, ETEA, Pakistan Army, Navy, PAF, Police, FIA, IB, WAPDA, or Pakistan Railways
                </strong>.
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                All 5,000+ MCQs, unit tests, and mock exams on this website are{' '}
                <strong className="text-[#08182e]">
                  practice preparation questions, not leaked or guaranteed 100% verbatim official exam papers
                </strong>
                . Consistent practice here helps you master roughly{' '}
                <strong className="text-emerald-700">
                  80% of recurring syllabus concepts and question formats
                </strong>.
              </p>
            </div>

            <div
              dir="rtl"
              className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-right space-y-2"
            >
              <div className="text-xs font-semibold text-emerald-700">اہم وضاحت (اردو)</div>
              <p className="text-sm sm:text-base text-slate-800 leading-loose font-medium">
                میریٹ پاتھ پی کے (MeritPath PK) پر موجود تمام ایم سی کیوز اور ماک ٹیسٹ صرف تعلیمی تیاری اور پریکٹس کے لیے ہیں۔ یہ کسی سرکاری ادارے کے آفیشل یا لیک شدہ پیپر نہیں ہیں۔ تاہم باقاعدہ مشق سے امتحانی نصاب کا تقریباً 80 فیصد حصہ آسانی سے تیار ہو جاتا ہے۔ حتمی تاریخِ امتحان، رول نمبر سلپ اور اہلیت ہمیشہ متعلقہ ادارے کی آفیشل ویب سائٹ سے چیک کریں۔
              </p>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start gap-2 bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Every account keeps its own private setup, test progress, pack unlocks, and bookmarks.</span>
              </li>
              <li className="flex items-start gap-2 bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Always verify final deadlines, fee challans, and eligibility on the official government portals linked in our Jobs section.</span>
              </li>
            </ul>
          </section>
        </>
      )}

      {/* SECTION 4: CONTACT US WITH FORM */}
      {section === 'contact' && (
        <>
          <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-10 space-y-3 border border-slate-700/60">
            <div className="text-xs font-semibold text-emerald-400 tracking-wide">
              Support, Feedback & Syllabus Requests
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-balance">
              Contact Us
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Have a question about a job advertisement, syllabus update, MCQ correction, or technical issue? Send us a direct message below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleContactSubmit}
              className="lg:col-span-8 merit-card rounded-2xl p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <MessageSquare className="w-5 h-5 text-emerald-700" />
                <h2 className="font-display text-xl font-bold text-[#08182e]">
                  Send a Message
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Bilal Ahmed"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={200}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  minLength={2}
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Request syllabus for PPSC Assistant / Report MCQ correction"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question, syllabus request, or feedback in detail..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              {contactFeedback && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border ${
                    contactFeedback.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {contactFeedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#08182e] hover:bg-[#0f2747] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>

            <div className="lg:col-span-4 merit-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <h2 className="font-display text-lg font-bold text-[#08182e]">
                  Contact Details
                </h2>
              </div>

              <div className="space-y-3 text-sm text-slate-700">
                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <Mail className="w-3.5 h-3.5 text-emerald-700" />
                    Official Support Email
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-semibold text-[#08182e]">
                    qzohaib489@gmail.com
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    Base Location
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#08182e]">
                    Neelum Valley, Azad Jammu & Kashmir, Pakistan
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  We usually review student inquiries and MCQ feedback within 24–48 hours. Please do not share sensitive passwords in support messages.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
