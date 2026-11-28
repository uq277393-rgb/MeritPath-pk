import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  FilePlus2,
  Mail,
  ShieldAlert,
  Trash2,
  Upload,
  UserCircle2,
  Video,
} from 'lucide-react';
import { ADMIN_EMAIL, useAuth } from '../context/AuthContext';
import { EXAM_ORGANIZATIONS } from '../data/examsData';
import {
  LiveOfficialJob,
  PageView,
  Region,
} from '../types/exam';
import { parseStudyVideoUrl } from '../utils/videoUrl';
import { StudyVideoCard } from './PrivacyPolicyPage';
import { LiveOfficialJobsFeed } from '../components/LiveOfficialJobsFeed';

interface AdminPageProps {
  onNavigate: (page: PageView) => void;
  onSelectPost?: (orgId: string, postId: string) => void;
}

type AdminTab = 'updates' | 'posts' | 'videos' | 'messages' | 'author';

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate, onSelectPost }) => {
  const {
    isAdmin,
    firebaseUser,
    setAuthModalOpen,
    contactMessages,
    cloudExamUpdates,
    customPosts,
    studyVideos,
    authorProfile,
    deleteContactMessage,
    publishExamUpdate,
    deleteExamUpdate,
    publishCustomPost,
    deleteCustomPost,
    publishStudyVideo,
    deleteStudyVideo,
    saveAuthorProfile,
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>('updates');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Exam Update form
  const [updTitle, setUpdTitle] = useState('');
  const [updDept, setUpdDept] = useState('');
  const [updRegion, setUpdRegion] = useState<Region>('Pakistan');
  const [updDeadline, setUpdDeadline] = useState('Apply by 30 Dec 2026');
  const [updSummary, setUpdSummary] = useState('');
  const [updOrgId, setUpdOrgId] = useState(EXAM_ORGANIZATIONS[0].id);

  // Custom Post form
  const [postOrgId, setPostOrgId] = useState(EXAM_ORGANIZATIONS[0].id);
  const [postTitle, setPostTitle] = useState('');
  const [postScale, setPostScale] = useState('BPS-14 / BPS-16');
  const [postEligibility, setPostEligibility] = useState('Bachelor’s Degree (2nd Division)');
  const [postMarks, setPostMarks] = useState(100);
  const [postDuration, setPostDuration] = useState(90);
  const [postPassing, setPostPassing] = useState('50% Written Screening');
  const [postUnitTitle, setPostUnitTitle] = useState('');
  const [postUnitSummary, setPostUnitSummary] = useState('');
  const [postUrduSummary, setPostUrduSummary] = useState('');

  // Study Video form (YouTube / Facebook)
  const [vidTitle, setVidTitle] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidOrgId, setVidOrgId] = useState('all');
  const [vidSubject, setVidSubject] = useState('Pakistan Studies');
  const [vidDesc, setVidDesc] = useState('');
  const [vidBusy, setVidBusy] = useState(false);

  // Author Profile form
  const [authName, setAuthName] = useState(authorProfile.name);
  const [authRole, setAuthRole] = useState(authorProfile.role);
  const [authLocation, setAuthLocation] = useState(authorProfile.location);
  const [authLaunched, setAuthLaunched] = useState(authorProfile.launchedDate);
  const [authBio, setAuthBio] = useState(authorProfile.bio);
  const [authPhotoUrl, setAuthPhotoUrl] = useState(authorProfile.photoUrl);
  const [authBusy, setAuthBusy] = useState(false);

  const parsedVideoPreview = useMemo(() => {
    if (!vidUrl.trim()) return null;
    return parseStudyVideoUrl(vidUrl);
  }, [vidUrl]);

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="merit-card rounded-2xl p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#08182e]">
            Admin Console Access Required
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Sign in with the verified administrator email (<strong>{ADMIN_EMAIL}</strong>) to review Contact Us inbox messages, publish exam updates, add syllabus posts, and attach YouTube/Facebook study videos.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            {!firebaseUser && (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                Sign In as Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Back to Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handlePublishUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    const org = EXAM_ORGANIZATIONS.find((o) => o.id === updOrgId) || EXAM_ORGANIZATIONS[0];
    await publishExamUpdate({
      title: updTitle,
      department: updDept || org.name,
      region: updRegion,
      dateLabel: 'Nov 2026',
      deadlineLabel: updDeadline,
      summary: updSummary,
      targetOrgId: org.id,
      targetPostId: org.postIds[0],
    });
    setUpdTitle('');
    setUpdDept('');
    setUpdSummary('');
    setFeedback('Exam update published live to the Home Page!');
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    const org = EXAM_ORGANIZATIONS.find((o) => o.id === postOrgId) || EXAM_ORGANIZATIONS[0];
    await publishCustomPost({
      orgId: org.id,
      orgName: org.name,
      region: org.region,
      category: org.category,
      title: postTitle,
      bpsOrRank: postScale,
      eligibility: postEligibility,
      totalMarks: postMarks,
      durationMinutes: postDuration,
      passingCriteria: postPassing,
      unitTitle: postUnitTitle,
      unitSummary: postUnitSummary,
      urduSummary: postUrduSummary,
    });
    setPostTitle('');
    setPostUnitTitle('');
    setPostUnitSummary('');
    setPostUrduSummary('');
    setFeedback('Custom post & syllabus published to Explore Exams!');
  };

  const handlePublishVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    setVidBusy(true);
    try {
      const org = EXAM_ORGANIZATIONS.find((o) => o.id === vidOrgId);
      await publishStudyVideo({
        title: vidTitle,
        videoUrl: vidUrl,
        orgId: org ? org.id : 'all',
        orgName: org ? org.name : 'All Pakistan & AJK Exams',
        subject: vidSubject,
        description: vidDesc,
      });
      setVidTitle('');
      setVidUrl('');
      setVidDesc('');
      setFeedback('Study video lecture published live for students!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setVidBusy(false);
    }
  };

  const handleAuthorPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 420;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        if (compressed.length > 340000) {
          setErrorMsg('Photo is too detailed even after compression. Please pick a smaller image.');
          return;
        }
        setAuthPhotoUrl(compressed);
        setFeedback('Photo ready! Click "Save Author Profile" to publish it.');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    setAuthBusy(true);
    try {
      await saveAuthorProfile({
        name: authName,
        role: authRole,
        location: authLocation,
        launchedDate: authLaunched,
        bio: authBio,
        photoUrl: authPhotoUrl,
      });
      setFeedback('Author Profile & photo updated live on About Author & Home pages!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-24">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#08182e] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </button>
        <span className="text-xs font-mono text-emerald-700 font-semibold">
          Admin: {ADMIN_EMAIL}
        </span>
      </div>

      <div className="bg-merit-hero text-white rounded-2xl p-6 sm:p-8 border border-slate-700/60">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">MeritPath PK Admin Panel</h1>
        <p className="text-sm text-slate-300 mt-1">
          Publish exam updates, add custom department syllabi, manage YouTube or Facebook study video lectures, read Contact Us messages, and update your Author Profile.
        </p>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Admin Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
        <button
          type="button"
          onClick={() => setTab('updates')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'updates' ? 'bg-white text-[#08182e] shadow-xs' : 'text-slate-600'
          }`}
        >
          <Bell className="w-4 h-4" />
          Latest Updates ({cloudExamUpdates.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('posts')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'posts' ? 'bg-white text-[#08182e] shadow-xs' : 'text-slate-600'
          }`}
        >
          <FilePlus2 className="w-4 h-4" />
          Custom Posts ({customPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('videos')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'videos' ? 'bg-white text-[#08182e] shadow-xs' : 'text-slate-600'
          }`}
        >
          <Video className="w-4 h-4" />
          Study Videos ({studyVideos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('messages')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'messages' ? 'bg-white text-[#08182e] shadow-xs' : 'text-slate-600'
          }`}
        >
          <Mail className="w-4 h-4" />
          Contact Inbox ({contactMessages.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthName(authorProfile.name);
            setAuthRole(authorProfile.role);
            setAuthLocation(authorProfile.location);
            setAuthLaunched(authorProfile.launchedDate);
            setAuthBio(authorProfile.bio);
            setAuthPhotoUrl(authorProfile.photoUrl);
            setTab('author');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === 'author' ? 'bg-white text-[#08182e] shadow-xs' : 'text-slate-600'
          }`}
        >
          <UserCircle2 className="w-4 h-4" />
          Author Profile
        </button>
      </div>

      {/* Contact Us Messages Inbox */}
      {tab === 'messages' && (
        <div className="merit-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#08182e]">
            Contact Us Submissions ({contactMessages.length})
          </h2>
          {contactMessages.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No messages submitted via Contact Us yet.</p>
          ) : (
            <div className="space-y-3">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-4 bg-slate-50/50"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-emerald-700 font-semibold">
                      {msg.name} · <span className="font-mono">{msg.email}</span>
                    </div>
                    <div className="text-sm font-bold text-[#08182e]">{msg.subject}</div>
                    <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line">
                      {msg.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete message"
                    onClick={() => deleteContactMessage(msg.id)}
                    className="p-2 rounded border border-slate-200 text-slate-500 hover:text-red-700 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Publish Exam Updates */}
      {tab === 'updates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePublishUpdate}
            className="lg:col-span-5 merit-card rounded-2xl p-6 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              Publish New Exam Update
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
              <input
                type="text"
                required
                minLength={3}
                value={updTitle}
                onChange={(e) => setUpdTitle(e.target.value)}
                placeholder="e.g., AJK Police ASI New Schedule Announced"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Region</label>
                <select
                  value={updRegion}
                  onChange={(e) => setUpdRegion(e.target.value as Region)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Pakistan">Pakistan</option>
                  <option value="AJK">AJK</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Link Department
                </label>
                <select
                  value={updOrgId}
                  onChange={(e) => setUpdOrgId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {EXAM_ORGANIZATIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.shortName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department Name
              </label>
              <input
                type="text"
                required
                value={updDept}
                onChange={(e) => setUpdDept(e.target.value)}
                placeholder="e.g., AJKPSC Muzaffarabad"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Deadline</label>
              <input
                type="text"
                required
                value={updDeadline}
                onChange={(e) => setUpdDeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Summary</label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={updSummary}
                onChange={(e) => setUpdSummary(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              Publish Update Live
            </button>
          </form>

          <div className="lg:col-span-7 merit-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              Published Custom Updates
            </h2>
            {cloudExamUpdates.length === 0 ? (
              <p className="text-sm text-slate-500">No custom updates published yet.</p>
            ) : (
              cloudExamUpdates.map((u) => (
                <div
                  key={u.id}
                  className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-xs text-emerald-700 font-semibold">
                      {u.region} · {u.department} · {u.deadlineLabel}
                    </div>
                    <div className="text-sm font-bold text-[#08182e] mt-0.5">{u.title}</div>
                    <p className="text-xs text-slate-600 mt-1">{u.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteExamUpdate(u.id)}
                    className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-12 merit-card rounded-2xl p-6">
            <LiveOfficialJobsFeed
              onSelectPost={(orgId, postId) => {
                if (onSelectPost) {
                  onSelectPost(orgId, postId);
                } else {
                  onNavigate('explore');
                }
              }}
              pinnedTitles={new Set(cloudExamUpdates.map((u) => u.title.toLowerCase()))}
              onPinToCloud={async (job: LiveOfficialJob) => {
                const safeDate = (job.announcedDate || 'Latest').trim().slice(0, 40);
                const safeDeadline = (job.deadlineLabel || 'Verify Portal').trim().slice(0, 60);
                const safeSummary = `${job.summary} (Source: ${job.officialSourceName})`.trim().slice(0, 595);
                await publishExamUpdate({
                  title: job.title.trim().slice(0, 180),
                  department: job.department.trim().slice(0, 120),
                  region: job.region,
                  dateLabel: safeDate.length >= 2 ? safeDate : 'Latest',
                  deadlineLabel: safeDeadline.length >= 2 ? safeDeadline : 'Open',
                  summary: safeSummary.length >= 5 ? safeSummary : `${job.title} recruitment notice.`,
                  targetOrgId: job.targetOrgId,
                  targetPostId: job.targetPostId,
                });
              }}
            />
          </div>
        </div>
      )}

      {/* Tab 3: Custom Posts & Syllabi */}
      {tab === 'posts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePublishPost}
            className="lg:col-span-6 merit-card rounded-2xl p-6 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              Add Custom Exam Post & Syllabus
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Organization
                </label>
                <select
                  value={postOrgId}
                  onChange={(e) => setPostOrgId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {EXAM_ORGANIZATIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.region})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  BPS / Rank
                </label>
                <input
                  type="text"
                  required
                  value={postScale}
                  onChange={(e) => setPostScale(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Post Title</label>
              <input
                type="text"
                required
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="e.g., Sub-Inspector Investigation (BPS-14)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Marks
                </label>
                <input
                  type="number"
                  min={10}
                  max={200}
                  value={postMarks}
                  onChange={(e) => setPostMarks(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Duration (Mins)
                </label>
                <input
                  type="number"
                  min={10}
                  max={300}
                  value={postDuration}
                  onChange={(e) => setPostDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Eligibility & Passing Criteria
              </label>
              <input
                type="text"
                required
                value={postEligibility}
                onChange={(e) => setPostEligibility(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg mb-2"
              />
              <input
                type="text"
                required
                value={postPassing}
                onChange={(e) => setPostPassing(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Syllabus Unit Title
              </label>
              <input
                type="text"
                required
                value={postUnitTitle}
                onChange={(e) => setPostUnitTitle(e.target.value)}
                placeholder="e.g., Pakistan Studies, Law & General Knowledge"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Study Material Summary (English)
              </label>
              <textarea
                required
                rows={2}
                value={postUnitSummary}
                onChange={(e) => setPostUnitSummary(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Urdu Medium Summary (Optional — اردو خلاصہ)
              </label>
              <textarea
                dir="rtl"
                rows={2}
                value={postUrduSummary}
                onChange={(e) => setPostUrduSummary(e.target.value)}
                placeholder="اردو میں مختصر تعارف لکھیں..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-right"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              Add Custom Post to Catalog
            </button>
          </form>

          <div className="lg:col-span-6 merit-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              Admin-Added Syllabus Posts
            </h2>
            {customPosts.length === 0 ? (
              <p className="text-sm text-slate-500">No custom syllabus posts created yet.</p>
            ) : (
              customPosts.map((cp) => (
                <div
                  key={cp.id}
                  className="border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-xs text-emerald-700 font-semibold">
                      {cp.region} · {cp.orgName} · {cp.bpsOrRank}
                    </div>
                    <div className="text-sm font-bold text-[#08182e] mt-0.5">{cp.title}</div>
                    <p className="text-xs text-slate-600 mt-1">{cp.unitSummary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCustomPost(cp.id)}
                    className="p-1.5 rounded border border-slate-200 text-slate-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: YouTube & Facebook Study Videos */}
      {tab === 'videos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePublishVideo}
            className="lg:col-span-5 merit-card rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#08182e]">
                Add YouTube or Facebook Study Video
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                YouTube ya Facebook se video ka link copy karein aur neeche paste kar dein—students isey seedha syllabus aur home page par dekh sakein ge.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                YouTube or Facebook Video Link (HTTPS)
              </label>
              <input
                type="url"
                required
                value={vidUrl}
                onChange={(e) => setVidUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://www.facebook.com/..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
              {parsedVideoPreview && (
                <div
                  className={`mt-1.5 text-xs font-medium ${
                    parsedVideoPreview.valid ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {parsedVideoPreview.valid
                    ? `Detected valid ${parsedVideoPreview.platform} link`
                    : parsedVideoPreview.error}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Video Lecture Title
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={vidTitle}
                onChange={(e) => setVidTitle(e.target.value)}
                placeholder="e.g., Pakistan Studies 1947-1973 Full Lecture"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Department
                </label>
                <select
                  value={vidOrgId}
                  onChange={(e) => setVidOrgId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="all">All Departments (General Prep)</option>
                  {EXAM_ORGANIZATIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.region})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={vidSubject}
                  onChange={(e) => setVidSubject(e.target.value)}
                  placeholder="Pakistan Studies"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Short Description (Optional)
              </label>
              <textarea
                rows={2}
                value={vidDesc}
                onChange={(e) => setVidDesc(e.target.value)}
                placeholder="Key topics covered in this lecture..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={vidBusy || (parsedVideoPreview ? !parsedVideoPreview.valid : false)}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {vidBusy ? 'Publishing Video...' : 'Publish Study Video Live'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              Published Study Videos ({studyVideos.length})
            </h2>
            {studyVideos.length === 0 ? (
              <div className="merit-card rounded-2xl p-8 text-center text-sm text-slate-500">
                No study videos published yet. Paste a YouTube or Facebook link on the left to add your first lecture.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {studyVideos.map((v) => (
                  <StudyVideoCard key={v.id} video={v} onDelete={deleteStudyVideo} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Author Profile & Photo Upload */}
      {tab === 'author' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveAuthor}
            className="lg:col-span-7 merit-card rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#08182e]">
                Edit About Author & Upload Photo
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Yahan se aap apni picture upload kar sakte hain aur apna naam, Neelum Valley AJK location aur website launch date update kar sakte hain.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#08182e] text-white flex items-center justify-center font-display font-bold text-xl shrink-0">
                {authPhotoUrl ? (
                  <img
                    src={authPhotoUrl}
                    alt={authName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  'ZQ'
                )}
              </div>
              <div className="space-y-2 flex-1 min-w-[200px]">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#08182e] hover:bg-[#0f2747] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Your Photo (Phone / PC)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAuthorPhotoUpload}
                    className="hidden"
                  />
                </label>
                {authPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => setAuthPhotoUrl('')}
                    className="ml-2 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:text-red-700 cursor-pointer"
                  >
                    Remove Photo
                  </button>
                )}
                <p className="text-[11px] text-slate-500">
                  Auto-compressed to fit securely in cloud storage. Or paste an https:// image link below.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Or Photo HTTPS URL (Optional)
              </label>
              <input
                type="text"
                value={authPhotoUrl}
                onChange={(e) => setAuthPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Author Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Role / Title
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={authRole}
                  onChange={(e) => setAuthRole(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={authLocation}
                  onChange={(e) => setAuthLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Website Built / Launch Date
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={authLaunched}
                  onChange={(e) => setAuthLaunched(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Author Bio & Message
              </label>
              <textarea
                required
                minLength={5}
                rows={4}
                value={authBio}
                onChange={(e) => setAuthBio(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {authBusy ? 'Saving...' : 'Save Author Profile'}
            </button>
          </form>

          <div className="lg:col-span-5 merit-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#08182e]">
              Live Student Preview
            </h2>
            <div className="bg-merit-hero text-white rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#0f2747] border border-emerald-400/50 flex items-center justify-center font-display font-bold text-lg shrink-0">
                  {authPhotoUrl ? (
                    <img
                      src={authPhotoUrl}
                      alt={authName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    'ZQ'
                  )}
                </div>
                <div>
                  <div className="font-display text-lg font-bold">{authName}</div>
                  <div className="text-xs text-emerald-300">{authRole}</div>
                  <div className="text-xs text-slate-300 mt-0.5">{authLocation}</div>
                </div>
              </div>
              <div className="text-xs text-amber-300 font-mono">
                Website Built: {authLaunched}
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{authBio}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('about_author')}
              className="w-full py-2 px-4 rounded-lg border border-slate-300 text-xs font-semibold text-[#08182e] hover:border-emerald-700 cursor-pointer"
            >
              View Public About Author Page
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
