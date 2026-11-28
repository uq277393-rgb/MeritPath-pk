import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { HomePage } from './pages/HomePage';
import { ExploreExamsPage } from './pages/ExploreExamsPage';
import { PostSyllabusPage } from './pages/PostSyllabusPage';
import { PracticeTestsPage } from './pages/PracticeTestsPage';
import { McqBank5000Page } from './pages/McqBank5000Page';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AboutAuthorPage } from './pages/AboutAuthorPage';
import { AiTutorPage } from './pages/AiTutorPage';
import { PrepHubPage } from './pages/PrepHubPage';
import { GenerateNotesPage } from './pages/GenerateNotesPage';
import { LiveOfficialJob, PageView, PostSyllabus } from './types/exam';
import {
  applyRouteSeo,
  getPathForView,
  getSyllabusPath,
  resolveRouteFromPath,
} from './utils/seo';
import { buildAutoSyllabusForJob } from './utils/autoJobPrep';

const NAV_STORAGE_KEY = 'meritpath_nav_state_v1';
const DYNAMIC_JOB_STORAGE_KEY = 'meritpath_dynamic_job_post_v1';

const VALID_PAGES: PageView[] = [
  'home',
  'explore',
  'post_syllabus',
  'practice_tests',
  'mcq_bank',
  'notes_generator',
  'prep_hub',
  'ai_tutor',
  'dashboard',
  'admin',
  'privacy_policy',
  'terms',
  'disclaimer',
  'contact',
  'about_author',
];

function readSavedDynamicJobPost(): PostSyllabus | null {
  try {
    const raw = window.localStorage.getItem(DYNAMIC_JOB_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PostSyllabus;
    if (parsed && typeof parsed.id === 'string' && Array.isArray(parsed.units)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function readInitialNav(): {
  currentPage: PageView;
  selectedOrgId: string;
  selectedPostId: string;
  dynamicJobPost: PostSyllabus | null;
} {
  let savedOrgId = 'pak-army';
  let savedPostId = 'army-soldier';
  let savedPage: PageView = 'home';
  const savedDynamic = readSavedDynamicJobPost();

  try {
    const raw = window.localStorage.getItem(NAV_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<{
        currentPage: PageView;
        selectedOrgId: string;
        selectedPostId: string;
      }>;
      if (parsed.selectedOrgId) savedOrgId = parsed.selectedOrgId;
      if (parsed.selectedPostId) savedPostId = parsed.selectedPostId;
      if (parsed.currentPage && VALID_PAGES.includes(parsed.currentPage)) {
        savedPage = parsed.currentPage;
      }
    }
  } catch {
    // ignore storage failures
  }

  try {
    const fromUrl = resolveRouteFromPath(window.location.pathname);
    if (fromUrl) {
      return {
        currentPage: fromUrl.view,
        selectedOrgId:
          fromUrl.orgId ||
          (fromUrl.isLiveSlug && savedDynamic && savedDynamic.id === fromUrl.postId
            ? savedDynamic.orgId
            : savedOrgId),
        selectedPostId: fromUrl.postId || savedPostId,
        dynamicJobPost: savedDynamic,
      };
    }
  } catch {
    // ignore URL errors
  }

  return {
    currentPage: savedPage,
    selectedOrgId: savedOrgId,
    selectedPostId: savedPostId,
    dynamicJobPost: savedDynamic,
  };
}

export default function App() {
  const [initialNav] = useState(readInitialNav);
  const [currentPage, setCurrentPage] = useState<PageView>(initialNav.currentPage);
  const [selectedOrgId, setSelectedOrgId] = useState<string>(initialNav.selectedOrgId);
  const [selectedPostId, setSelectedPostId] = useState<string>(initialNav.selectedPostId);
  const [dynamicJobPost, setDynamicJobPost] = useState<PostSyllabus | null>(
    initialNav.dynamicJobPost
  );
  const [pendingAutoJobTest, setPendingAutoJobTest] = useState<LiveOfficialJob | null>(null);
  const [aiPrefillTopic, setAiPrefillTopic] = useState<string>('');

  const navigateTo = useCallback(
    (page: PageView, customPath?: string) => {
      setCurrentPage(page);
      try {
        const targetPath =
          customPath ||
          (page === 'post_syllabus'
            ? getSyllabusPath(selectedOrgId, selectedPostId)
            : getPathForView(page));
        if (window.location.pathname !== targetPath) {
          window.history.pushState({ page }, '', targetPath);
        }
      } catch {
        // ignore history errors in sandboxed iframes
      }
    },
    [selectedOrgId, selectedPostId]
  );

  useEffect(() => {
    const handlePopState = () => {
      const resolved = resolveRouteFromPath(window.location.pathname);
      if (resolved) {
        if (resolved.orgId) setSelectedOrgId(resolved.orgId);
        if (resolved.postId) setSelectedPostId(resolved.postId);
        setCurrentPage(resolved.view);
      } else {
        setCurrentPage('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        NAV_STORAGE_KEY,
        JSON.stringify({ currentPage, selectedOrgId, selectedPostId })
      );
    } catch {
      // ignore storage failures
    }

    if (currentPage === 'post_syllabus') {
      const syllabusPath = getSyllabusPath(selectedOrgId, selectedPostId);
      const isActiveDynamic = dynamicJobPost && dynamicJobPost.id === selectedPostId;
      applyRouteSeo('post_syllabus', {
        path: syllabusPath,
        ...(isActiveDynamic
          ? {
              title: `${dynamicJobPost.title} — Auto Syllabus & 100-MCQ Prep | MeritPath PK`,
              description: `Auto-generated syllabus, weightage units, Urdu summary, and 100-MCQ practice tests for ${dynamicJobPost.title} (${dynamicJobPost.orgName}).`,
            }
          : {}),
      });
    } else {
      applyRouteSeo(currentPage);
    }
  }, [currentPage, selectedOrgId, selectedPostId, dynamicJobPost]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentPage, selectedPostId]);

  const handleSelectPost = (orgId: string, postId: string) => {
    if (!postId.startsWith('auto-')) {
      setDynamicJobPost(null);
      try {
        window.localStorage.removeItem(DYNAMIC_JOB_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    setSelectedOrgId(orgId);
    setSelectedPostId(postId);
    navigateTo('post_syllabus', getSyllabusPath(orgId, postId));
  };

  const handleOpenAutoJobSyllabus = (job: LiveOfficialJob) => {
    const autoPost = buildAutoSyllabusForJob(job);
    setDynamicJobPost(autoPost);
    try {
      window.localStorage.setItem(DYNAMIC_JOB_STORAGE_KEY, JSON.stringify(autoPost));
    } catch {
      // ignore storage quota errors
    }
    setSelectedOrgId(autoPost.orgId);
    setSelectedPostId(autoPost.id);
    navigateTo('post_syllabus', getSyllabusPath(autoPost.orgId, autoPost.id));
  };

  const handleStartAutoJobTest = (job: LiveOfficialJob) => {
    setPendingAutoJobTest(job);
    navigateTo('practice_tests');
  };

  const handleAskAi = (topic?: string) => {
    if (topic) {
      setAiPrefillTopic(topic);
    }
    navigateTo('ai_tutor');
  };

  return (
    <ErrorBoundary>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-[#f3f6fa] text-slate-900">
          <Header currentPage={currentPage} onNavigate={navigateTo} />

          <main className="flex-1 pt-2">
            {currentPage === 'home' && (
              <HomePage
                onNavigate={navigateTo}
                onSelectPost={handleSelectPost}
                onOpenAutoJobSyllabus={handleOpenAutoJobSyllabus}
                onStartAutoJobTest={handleStartAutoJobTest}
              />
            )}
            {currentPage === 'explore' && (
              <ExploreExamsPage onSelectPost={handleSelectPost} />
            )}
            {currentPage === 'post_syllabus' && (
              <PostSyllabusPage
                selectedOrgId={selectedOrgId}
                selectedPostId={selectedPostId}
                dynamicJobPost={dynamicJobPost}
                onSelectPost={handleSelectPost}
                onNavigate={navigateTo}
                onAskAi={handleAskAi}
              />
            )}
            {currentPage === 'practice_tests' && (
              <PracticeTestsPage
                pendingJobTest={pendingAutoJobTest}
                onClearPendingJobTest={() => setPendingAutoJobTest(null)}
              />
            )}
            {currentPage === 'mcq_bank' && <McqBank5000Page onNavigate={navigateTo} />}
            {currentPage === 'notes_generator' && <GenerateNotesPage onNavigate={navigateTo} />}
            {currentPage === 'prep_hub' && <PrepHubPage onNavigate={navigateTo} />}
            {currentPage === 'ai_tutor' && (
              <AiTutorPage
                initialTopic={aiPrefillTopic}
                onClearInitialTopic={() => setAiPrefillTopic('')}
                onNavigate={navigateTo}
                onSelectPost={handleSelectPost}
              />
            )}
            {currentPage === 'dashboard' && <DashboardPage onNavigate={navigateTo} />}
            {currentPage === 'admin' && (
              <AdminPage onNavigate={navigateTo} onSelectPost={handleSelectPost} />
            )}
            {(currentPage === 'privacy_policy' ||
              currentPage === 'terms' ||
              currentPage === 'disclaimer' ||
              currentPage === 'contact') && (
              <PrivacyPolicyPage onNavigate={navigateTo} section={currentPage} />
            )}
            {currentPage === 'about_author' && (
              <AboutAuthorPage onNavigate={navigateTo} />
            )}
          </main>

          <Footer onNavigate={navigateTo} />
          <AuthModal />
        </div>
      </AuthProvider>
    </ErrorBoundary>
  );
}
