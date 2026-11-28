import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  AuthorProfile,
  BookmarkedQuestionRecord,
  ContactMessageRecord,
  CustomPostRecord,
  LatestUpdateItem,
  MCQ,
  SetProgressRecord,
  STUDENT_CLASS_OPTIONS,
  StudentClassOption,
  StudyVideoRecord,
  TestAttemptRecord,
  UserProfile,
} from '../types/exam';
import { parseStudyVideoUrl } from '../utils/videoUrl';
import {
  getSavedStudentClass,
  setSavedStudentClass,
  syncExistingStudyServiceWorkerSilently,
  updateGoalReminderOnServer,
} from '../utils/studyNotifications';
import {
  POINTS_PER_CORRECT_MCQ,
  QUESTIONS_PER_SET,
  TOTAL_MCQ_SETS,
} from '../data/mcqBank5000';

export const DAILY_CHALLENGE_POINTS = 0;
export const REFERRAL_BONUS_POINTS = 0;
export const ADMIN_EMAIL = 'qzohaib489@gmail.com';

export const DEFAULT_AUTHOR_PROFILE: AuthorProfile = {
  name: 'Zohaib Qureshi',
  role: 'Founder & Developer — MeritPath PK',
  location: 'Neelum Valley, Azad Jammu & Kashmir',
  launchedDate: 'November 26, 2026',
  bio: 'Built MeritPath PK from Neelum Valley, Azad Kashmir to help aspirants across Pakistan and AJK prepare for Defence Forces, Police, Public Service Commission, Teaching, and Testing Service exams in one structured platform.',
  photoUrl: '',
};

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface LocalState {
  profile: UserProfile;
  setProgress: Record<number, SetProgressRecord>;
  testHistory: TestAttemptRecord[];
  bookmarks: BookmarkedQuestionRecord[];
}

const LOCAL_STORAGE_KEY = 'meritpath_pk_guest_state_v2';

function createDefaultProfile(
  uid = 'guest',
  displayName = 'Guest Aspirant',
  email = 'guest@meritpath.pk'
): UserProfile {
  const cleanCode = `MP${uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'GUEST1'}`;
  return {
    uid,
    displayName,
    email,
    goalExam: 'Pakistan Army — Captain Entry (PMA Long Course)',
    studentClass: getSavedStudentClass(),
    goalTargetDate: '2027-03-15',
    dailyTargetMcqs: 100,
    testPoints: 0,
    adPoints: 0,
    bonusPoints: 0,
    totalPoints: 0,
    redeemedPoints: 0,
    dailyAdDate: getTodayDateString(),
    dailyAdClicks: 0,
    streakCount: 0,
    lastDailyChallengeDate: '',
    referralCode: cleanCode,
    referredBy: '',
    lastReferralClaimUid: '',
    referralCount: 0,
    highestUnlockedSet: 1,
    completedSetsCount: 0,
    adClicksCount: 0,
  };
}

function loadLocalState(): LocalState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalState;
      const mergedProfile = { ...createDefaultProfile(), ...parsed.profile };
      mergedProfile.bonusPoints = mergedProfile.bonusPoints ?? 0;
      mergedProfile.streakCount = mergedProfile.streakCount ?? 0;
      mergedProfile.lastDailyChallengeDate = mergedProfile.lastDailyChallengeDate ?? '';
      mergedProfile.referralCode =
        mergedProfile.referralCode ||
        `MP${(mergedProfile.uid || 'guest').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'GUEST1'}`;
      mergedProfile.referredBy = mergedProfile.referredBy ?? '';
      mergedProfile.lastReferralClaimUid = mergedProfile.lastReferralClaimUid ?? '';
      mergedProfile.referralCount = mergedProfile.referralCount ?? 0;
      return {
        profile: mergedProfile,
        setProgress: parsed.setProgress || {},
        testHistory: parsed.testHistory || [],
        bookmarks: parsed.bookmarks || [],
      };
    }
  } catch {
    // Ignore storage parse error
  }
  return {
    profile: createDefaultProfile(),
    setProgress: {},
    testHistory: [],
    bookmarks: [],
  };
}

function sanitizeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'item';
}

interface AuthContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  isCloudSynced: boolean;
  isAdmin: boolean;
  needsEmailVerification: boolean;
  profile: UserProfile;
  setProgress: Record<number, SetProgressRecord>;
  testHistory: TestAttemptRecord[];
  bookmarks: BookmarkedQuestionRecord[];
  contactMessages: ContactMessageRecord[];
  cloudExamUpdates: LatestUpdateItem[];
  customPosts: CustomPostRecord[];
  studyVideos: StudyVideoRecord[];
  authorProfile: AuthorProfile;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  sendResetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  logout: () => Promise<void>;
  updateStudentGoal: (updates: {
    displayName: string;
    goalExam: string;
    studentClass?: StudentClassOption;
    goalTargetDate: string;
    dailyTargetMcqs: number;
  }) => Promise<void>;
  updateStudentClass: (studentClass: StudentClassOption) => Promise<void>;
  completeDailyChallenge: (params: {
    score: number;
    totalMarks: number;
    durationSeconds: number;
  }) => Promise<{ alreadyCompleted: boolean; pointsAwarded: number }>;
  recordMcqSetAttempt: (
    setNumber: number,
    attemptedCount: number,
    correctCount: number,
    durationSeconds: number
  ) => Promise<{
    passed: boolean;
    pointsAwarded: number;
    newlyUnlockedSet: number | null;
    attemptedCount: number;
    correctCount: number;
    wrongCount: number;
  }>;
  recordPracticeAttempt: (params: {
    testType: TestAttemptRecord['testType'];
    title: string;
    category: string;
    score: number;
    totalMarks: number;
    durationSeconds: number;
  }) => Promise<void>;
  toggleBookmark: (mcq: MCQ, sourceLabel: string) => Promise<boolean>;
  isBookmarked: (questionId: string) => boolean;
  publishExamUpdate: (params: Omit<LatestUpdateItem, 'id' | 'isCustom'>) => Promise<void>;
  deleteExamUpdate: (updateId: string) => Promise<void>;
  publishCustomPost: (params: Omit<CustomPostRecord, 'id' | 'createdAtMs'>) => Promise<void>;
  deleteCustomPost: (postId: string) => Promise<void>;
  publishStudyVideo: (params: {
    title: string;
    videoUrl: string;
    orgId: string;
    orgName: string;
    subject: string;
    description: string;
  }) => Promise<void>;
  deleteStudyVideo: (videoId: string) => Promise<void>;
  saveAuthorProfile: (params: AuthorProfile) => Promise<void>;
  submitContactMessage: (params: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  deleteContactMessage: (messageId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [localState, setLocalState] = useState<LocalState>(() => loadLocalState());

  const [cloudProfile, setCloudProfile] = useState<UserProfile | null>(null);
  const [cloudSetProgress, setCloudSetProgress] = useState<Record<number, SetProgressRecord>>({});
  const [cloudTestHistory, setCloudTestHistory] = useState<TestAttemptRecord[]>([]);
  const [cloudBookmarks, setCloudBookmarks] = useState<BookmarkedQuestionRecord[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessageRecord[]>([]);
  const [cloudExamUpdates, setCloudExamUpdates] = useState<LatestUpdateItem[]>([]);
  const [customPosts, setCustomPosts] = useState<CustomPostRecord[]>([]);
  const [studyVideos, setStudyVideos] = useState<StudyVideoRecord[]>([]);
  const [authorProfile, setAuthorProfile] = useState<AuthorProfile>(DEFAULT_AUTHOR_PROFILE);

  const isCloudSynced = Boolean(firebaseUser && firebaseUser.emailVerified && cloudProfile);
  const needsEmailVerification = Boolean(firebaseUser && !firebaseUser.emailVerified);
  const isAdmin = Boolean(
    firebaseUser && firebaseUser.emailVerified && firebaseUser.email === ADMIN_EMAIL
  );

  useEffect(() => {
    syncExistingStudyServiceWorkerSilently();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localState));
    } catch {
      // Ignore quota errors
    }
  }, [localState]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setCloudProfile(null);
        setCloudSetProgress({});
        setCloudTestHistory([]);
        setCloudBookmarks([]);
        setContactMessages([]);
      }
    });
    return unsub;
  }, []);

  // Public listeners: Exam Updates & Custom Posts
  useEffect(() => {
    const updatesQ = query(collection(db, 'examUpdates'), orderBy('createdAt', 'desc'));
    const unsubUpdates = onSnapshot(
      updatesQ,
      (snap) => {
        const items: LatestUpdateItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title,
            department: data.department,
            region: data.region,
            dateLabel: data.dateLabel,
            deadlineLabel: data.deadlineLabel,
            summary: data.summary,
            targetOrgId: data.targetOrgId,
            targetPostId: data.targetPostId,
            isCustom: true,
          };
        });
        setCloudExamUpdates(items);
      },
      (err) => {
        console.warn('examUpdates read warning:', err);
      }
    );

    const postsQ = query(collection(db, 'customPosts'), orderBy('createdAt', 'desc'));
    const unsubPosts = onSnapshot(
      postsQ,
      (snap) => {
        const items: CustomPostRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            orgId: data.orgId,
            orgName: data.orgName,
            region: data.region,
            category: data.category,
            title: data.title,
            bpsOrRank: data.bpsOrRank,
            eligibility: data.eligibility,
            totalMarks: data.totalMarks,
            durationMinutes: data.durationMinutes,
            passingCriteria: data.passingCriteria,
            unitTitle: data.unitTitle,
            unitSummary: data.unitSummary,
            urduSummary: data.urduSummary || '',
            createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
          };
        });
        setCustomPosts(items);
      },
      (err) => {
        console.warn('customPosts read warning:', err);
      }
    );

    const videosQ = query(collection(db, 'studyVideos'), orderBy('createdAt', 'desc'));
    const unsubVideos = onSnapshot(
      videosQ,
      (snap) => {
        const items: StudyVideoRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title,
            platform: data.platform,
            videoUrl: data.videoUrl,
            orgId: data.orgId,
            orgName: data.orgName,
            subject: data.subject,
            description: data.description || '',
            createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
          };
        });
        setStudyVideos(items);
      },
      (err) => {
        console.warn('studyVideos read warning:', err);
      }
    );

    const authorRef = doc(db, 'siteSettings', 'author');
    const unsubAuthor = onSnapshot(
      authorRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setAuthorProfile({
            name: d.name || DEFAULT_AUTHOR_PROFILE.name,
            role: d.role || DEFAULT_AUTHOR_PROFILE.role,
            location: d.location || DEFAULT_AUTHOR_PROFILE.location,
            launchedDate: d.launchedDate || DEFAULT_AUTHOR_PROFILE.launchedDate,
            bio: d.bio || DEFAULT_AUTHOR_PROFILE.bio,
            photoUrl: typeof d.photoUrl === 'string' ? d.photoUrl : '',
          });
        }
      },
      (err) => {
        console.warn('siteSettings/author read warning:', err);
      }
    );

    return () => {
      unsubUpdates();
      unsubPosts();
      unsubVideos();
      unsubAuthor();
    };
  }, []);

  // Verified User Firestore Listeners
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified) return;

    const uid = firebaseUser.uid;
    const userRef = doc(db, 'users', uid);
    const derivedCode = `MP${uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'GUEST1'}`;
    let active = true;

    async function ensureUserDoc() {
      try {
        const snap = await getDoc(userRef);
        const todayStr = getTodayDateString();
        const fallbackName =
          firebaseUser?.displayName?.trim() ||
          firebaseUser?.email?.split('@')[0] ||
          'Student';

        if (!snap.exists() && active) {
          await setDoc(userRef, {
            uid,
            displayName: fallbackName.slice(0, 100),
            email: (firebaseUser?.email || 'student@meritpath.pk').slice(0, 200),
            goalExam: 'Pakistan Army — Captain Entry (PMA Long Course)',
            goalTargetDate: '2027-03-15',
            dailyTargetMcqs: 100,
            testPoints: 0,
            adPoints: 0,
            bonusPoints: 0,
            totalPoints: 0,
            redeemedPoints: 0,
            dailyAdDate: todayStr,
            dailyAdClicks: 0,
            streakCount: 0,
            lastDailyChallengeDate: '',
            referralCode: derivedCode,
            referredBy: '',
            lastReferralClaimUid: '',
            referralCount: 0,
            highestUnlockedSet: 1,
            completedSetsCount: 0,
            adClicksCount: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (snap.exists() && snap.data().bonusPoints === undefined && active) {
          const existingData = snap.data();
          const patch: Record<string, unknown> = {
            bonusPoints: 0,
            streakCount: 0,
            lastDailyChallengeDate: '',
            referralCode: derivedCode,
            referredBy: '',
            lastReferralClaimUid: '',
            referralCount: 0,
            updatedAt: serverTimestamp(),
          };
          if (existingData.redeemedPoints === undefined) {
            patch.redeemedPoints = 0;
            patch.dailyAdDate = todayStr;
            patch.dailyAdClicks = 0;
          }
          await updateDoc(userRef, patch);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    }

    ensureUserDoc();

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setCloudProfile({
            uid: d.uid,
            displayName: d.displayName,
            email: d.email,
            goalExam: d.goalExam,
            studentClass: (STUDENT_CLASS_OPTIONS as readonly string[]).includes(d.studentClass)
              ? (d.studentClass as StudentClassOption)
              : getSavedStudentClass(),
            goalTargetDate: d.goalTargetDate,
            dailyTargetMcqs: d.dailyTargetMcqs,
            testPoints: d.testPoints ?? 0,
            adPoints: d.adPoints ?? 0,
            bonusPoints: d.bonusPoints ?? 0,
            totalPoints: d.totalPoints ?? 0,
            redeemedPoints: d.redeemedPoints ?? 0,
            dailyAdDate: d.dailyAdDate ?? getTodayDateString(),
            dailyAdClicks: d.dailyAdClicks ?? 0,
            streakCount: d.streakCount ?? 0,
            lastDailyChallengeDate: d.lastDailyChallengeDate ?? '',
            referralCode: d.referralCode || derivedCode,
            referredBy: d.referredBy ?? '',
            lastReferralClaimUid: d.lastReferralClaimUid ?? '',
            referralCount: d.referralCount ?? 0,
            highestUnlockedSet: d.highestUnlockedSet ?? 1,
            completedSetsCount: d.completedSetsCount ?? 0,
            adClicksCount: d.adClicksCount ?? 0,
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const setProgressQuery = query(
      collection(db, 'users', uid, 'setProgress'),
      where('userId', '==', uid)
    );
    const unsubSets = onSnapshot(
      setProgressQuery,
      (snap) => {
        const map: Record<number, SetProgressRecord> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as SetProgressRecord;
          map[data.setNumber] = data;
        });
        setCloudSetProgress(map);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/setProgress`)
    );

    const historyQuery = query(
      collection(db, 'users', uid, 'testHistory'),
      where('userId', '==', uid)
    );
    const unsubHistory = onSnapshot(
      historyQuery,
      (snap) => {
        const items: TestAttemptRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
            return {
              id: d.id,
              userId: data.userId,
              testType: data.testType,
              title: data.title,
              category: data.category,
              score: data.score,
              totalMarks: data.totalMarks,
              percentage: data.percentage,
              passed: data.passed,
              pointsEarned: data.pointsEarned,
              durationSeconds: data.durationSeconds,
              createdAtMs: ts,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setCloudTestHistory(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/testHistory`)
    );

    const bookmarksQuery = query(
      collection(db, 'users', uid, 'bookmarks'),
      where('userId', '==', uid)
    );
    const unsubBookmarks = onSnapshot(
      bookmarksQuery,
      (snap) => {
        const items: BookmarkedQuestionRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
            return {
              userId: data.userId,
              questionId: data.questionId,
              questionText: data.questionText,
              options: data.options,
              correctIndex: data.correctIndex,
              explanation: data.explanation,
              subject: data.subject,
              sourceLabel: data.sourceLabel,
              createdAtMs: ts,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setCloudBookmarks(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/bookmarks`)
    );

    let unsubContactMessages = () => {};
    if (firebaseUser.email === ADMIN_EMAIL) {
      const contactQ = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'));
      unsubContactMessages = onSnapshot(
        contactQ,
        (snap) => {
          const items: ContactMessageRecord[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: data.name || '',
              email: data.email || '',
              subject: data.subject || '',
              message: data.message || '',
              createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
            };
          });
          setContactMessages(items);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'contactMessages (admin)')
      );
    }

    return () => {
      active = false;
      unsubProfile();
      unsubSets();
      unsubHistory();
      unsubBookmarks();
      unsubContactMessages();
    };
  }, [authReady, firebaseUser]);

  const activeProfile = isCloudSynced && cloudProfile ? cloudProfile : localState.profile;
  const activeSetProgress = isCloudSynced ? cloudSetProgress : localState.setProgress;
  const activeTestHistory = isCloudSynced ? cloudTestHistory : localState.testHistory;
  const activeBookmarks = isCloudSynced ? cloudBookmarks : localState.bookmarks;

  const loginWithGoogle = async () => {
    const win = window as Window & { __meritpathAllowAuthPopup?: boolean };
    win.__meritpathAllowAuthPopup = true;
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
    } finally {
      win.__meritpathAllowAuthPopup = false;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (cred.user.emailVerified) {
      setAuthModalOpen(false);
    }
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim().slice(0, 100) });
    }
    await sendEmailVerification(cred.user);
  };

  const sendResetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerification = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const refreshAuthUser = async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    setFirebaseUser(auth.currentUser);
    if (auth.currentUser.emailVerified) {
      setAuthModalOpen(false);
      return true;
    }
    return false;
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateStudentGoal = async (updates: {
    displayName: string;
    goalExam: string;
    studentClass?: StudentClassOption;
    goalTargetDate: string;
    dailyTargetMcqs: number;
  }) => {
    const clampedMcqs = Math.max(10, Math.min(500, Math.round(updates.dailyTargetMcqs || 100)));
    const cleanName = updates.displayName.trim().slice(0, 100) || 'Student';
    const cleanGoal = updates.goalExam.trim().slice(0, 150) || 'Pakistan & AJK Competitive Exams';
    const cleanClass: StudentClassOption =
      updates.studentClass && (STUDENT_CLASS_OPTIONS as readonly string[]).includes(updates.studentClass)
        ? updates.studentClass
        : getSavedStudentClass();
    const cleanDate = updates.goalTargetDate.trim().slice(0, 40) || '2027-03-15';

    setSavedStudentClass(cleanClass);

    if (isCloudSynced && firebaseUser) {
      const uid = firebaseUser.uid;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: cleanName,
          goalExam: cleanGoal,
          studentClass: cleanClass,
          goalTargetDate: cleanDate,
          dailyTargetMcqs: clampedMcqs,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
      const token = await firebaseUser.getIdToken().catch(() => null);
      await updateGoalReminderOnServer({
        goalExam: cleanGoal,
        dailyTargetMcqs: clampedMcqs,
        studentClass: cleanClass,
        idToken: token,
        notifyIfGranted: true,
      });
    } else {
      setLocalState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          displayName: cleanName,
          goalExam: cleanGoal,
          studentClass: cleanClass,
          goalTargetDate: cleanDate,
          dailyTargetMcqs: clampedMcqs,
        },
      }));
      await updateGoalReminderOnServer({
        goalExam: cleanGoal,
        dailyTargetMcqs: clampedMcqs,
        studentClass: cleanClass,
        notifyIfGranted: true,
      });
    }
  };

  const updateStudentClass = async (studentClass: StudentClassOption) => {
    setSavedStudentClass(studentClass);
    if (isCloudSynced && firebaseUser) {
      const uid = firebaseUser.uid;
      try {
        await updateDoc(doc(db, 'users', uid), {
          studentClass,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
      const token = await firebaseUser.getIdToken().catch(() => null);
      await updateGoalReminderOnServer({
        goalExam: activeProfile.goalExam,
        studentClass,
        idToken: token,
      });
    } else {
      setLocalState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          studentClass,
        },
      }));
      await updateGoalReminderOnServer({
        goalExam: activeProfile.goalExam,
        studentClass,
      });
    }
  };

  const completeDailyChallenge = async (params: {
    score: number;
    totalMarks: number;
    durationSeconds: number;
  }): Promise<{ alreadyCompleted: boolean; pointsAwarded: number }> => {
    const today = getTodayDateString();
    const total = Math.max(1, Math.min(100, Math.round(params.totalMarks)));
    const score = Math.max(0, Math.min(total, Math.round(params.score)));
    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= 60;
    const cleanDuration = Math.max(0, Math.min(86400, Math.round(params.durationSeconds)));
    const alreadyCompleted = activeProfile.lastDailyChallengeDate === today;

    if (isCloudSynced && firebaseUser) {
      const uid = firebaseUser.uid;
      const userRef = doc(db, 'users', uid);
      const attemptId = `daily_${today}_${Date.now()}`;
      const attemptRef = doc(db, 'users', uid, 'testHistory', attemptId);
      try {
        await runTransaction(db, async (tx) => {
          const uSnap = await tx.get(userRef);
          if (!uSnap.exists()) return;
          const uData = uSnap.data();
          const doneToday = uData.lastDailyChallengeDate === today;
          if (!doneToday) {
            tx.update(userRef, {
              streakCount: (uData.streakCount || 0) + 1,
              lastDailyChallengeDate: today,
              updatedAt: serverTimestamp(),
            });
          }
          tx.set(attemptRef, {
            userId: uid,
            testType: 'daily_challenge',
            title: `Daily Challenge (${today})`,
            category: 'Daily Challenge',
            score,
            totalMarks: total,
            percentage,
            passed,
            pointsEarned: 0,
            durationSeconds: cleanDuration,
            createdAt: serverTimestamp(),
          });
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/dailyChallenge`);
      }
    } else {
      const attempt: TestAttemptRecord = {
        id: `local_daily_${Date.now()}`,
        userId: localState.profile.uid,
        testType: 'daily_challenge',
        title: `Daily Challenge (${today})`,
        category: 'Daily Challenge',
        score,
        totalMarks: total,
        percentage,
        passed,
        pointsEarned: 0,
        durationSeconds: cleanDuration,
        createdAtMs: Date.now(),
      };
      setLocalState((prev) => ({
        ...prev,
        profile: alreadyCompleted
          ? prev.profile
          : {
              ...prev.profile,
              streakCount: (prev.profile.streakCount || 0) + 1,
              lastDailyChallengeDate: today,
            },
        testHistory: [attempt, ...prev.testHistory],
      }));
    }

    return { alreadyCompleted, pointsAwarded: 0 };
  };

  const recordMcqSetAttempt = async (
    setNumber: number,
    attemptedCount: number,
    correctCount: number,
    durationSeconds: number
  ): Promise<{
    passed: boolean;
    pointsAwarded: number;
    newlyUnlockedSet: number | null;
    attemptedCount: number;
    correctCount: number;
    wrongCount: number;
  }> => {
    const cleanAttempted = Math.max(0, Math.min(QUESTIONS_PER_SET, Math.round(attemptedCount)));
    const cleanCorrect = Math.max(0, Math.min(cleanAttempted, Math.round(correctCount)));
    const cleanWrong = Math.max(0, cleanAttempted - cleanCorrect);
    const score = cleanCorrect;
    const passed = cleanAttempted >= QUESTIONS_PER_SET;
    const cleanDuration = Math.max(0, Math.min(86400, Math.round(durationSeconds)));
    const packRunPoints = cleanCorrect * POINTS_PER_CORRECT_MCQ;

    if (isCloudSynced && firebaseUser) {
      const uid = firebaseUser.uid;
      const userRef = doc(db, 'users', uid);
      const setRef = doc(db, 'users', uid, 'setProgress', `set_${setNumber}`);
      const attemptId = `mcq_set_${setNumber}_${Date.now()}`;
      const attemptRef = doc(db, 'users', uid, 'testHistory', attemptId);

      try {
        let pointsDelta = 0;
        let newlyUnlockedSet: number | null = null;

        await runTransaction(db, async (tx) => {
          const userSnap = await tx.get(userRef);
          const setSnap = await tx.get(setRef);
          if (!userSnap.exists()) throw new Error('User profile missing');

          const userData = userSnap.data();
          const prevSet = setSnap.exists() ? (setSnap.data() as SetProgressRecord) : null;
          const alreadyPassed = prevSet?.status === 'passed';
          const prevAwarded = prevSet?.pointsAwarded || 0;
          const newSetPointsAwarded = Math.max(prevAwarded, packRunPoints);
          pointsDelta = Math.max(0, newSetPointsAwarded - prevAwarded);

          const nextHighest =
            passed &&
            setNumber >= (userData.highestUnlockedSet || 1) &&
            (userData.highestUnlockedSet || 1) < TOTAL_MCQ_SETS
              ? (userData.highestUnlockedSet || 1) + 1
              : userData.highestUnlockedSet || 1;

          if (nextHighest > (userData.highestUnlockedSet || 1)) {
            newlyUnlockedSet = nextHighest;
          }

          const passedNewSet = passed && !alreadyPassed;

          if (pointsDelta > 0 || passedNewSet || nextHighest > (userData.highestUnlockedSet || 1)) {
            tx.update(userRef, {
              testPoints: (userData.testPoints || 0) + pointsDelta,
              totalPoints: (userData.totalPoints || 0) + pointsDelta,
              highestUnlockedSet: nextHighest,
              completedSetsCount: (userData.completedSetsCount || 0) + (passedNewSet ? 1 : 0),
              updatedAt: serverTimestamp(),
            });
          }

          const bestScore = Math.max(prevSet?.bestScore || 0, score);
          const finalStatus: 'passed' | 'failed' = alreadyPassed || passed ? 'passed' : 'failed';
          const persistedAttempted =
            alreadyPassed || passed
              ? QUESTIONS_PER_SET
              : Math.max(prevSet?.attemptedCount || 0, cleanAttempted);
          const persistedCorrect =
            prevSet && prevAwarded > packRunPoints
              ? prevSet.correctCount ?? cleanCorrect
              : cleanCorrect;
          const persistedWrong =
            prevSet && prevAwarded > packRunPoints
              ? prevSet.wrongCount ?? cleanWrong
              : cleanWrong;

          if (prevSet) {
            tx.update(setRef, {
              status: finalStatus,
              bestScore,
              lastScore: score,
              attemptedCount: persistedAttempted,
              correctCount: persistedCorrect,
              wrongCount: persistedWrong,
              attempts: (prevSet.attempts || 0) + 1,
              pointsAwarded: newSetPointsAwarded,
              updatedAt: serverTimestamp(),
            });
          } else {
            tx.set(setRef, {
              userId: uid,
              setNumber,
              status: finalStatus,
              bestScore,
              lastScore: score,
              attemptedCount: persistedAttempted,
              correctCount: persistedCorrect,
              wrongCount: persistedWrong,
              attempts: 1,
              pointsAwarded: newSetPointsAwarded,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          tx.set(attemptRef, {
            userId: uid,
            testType: 'mcq_bank',
            title: `5000 MCQs Bank — Pack ${setNumber}`,
            category: '5000 MCQs Bank',
            score,
            totalMarks: 100,
            percentage: score,
            passed,
            pointsEarned: pointsDelta,
            durationSeconds: cleanDuration,
            createdAt: serverTimestamp(),
          });
        });

        return {
          passed,
          pointsAwarded: pointsDelta,
          newlyUnlockedSet,
          attemptedCount: cleanAttempted,
          correctCount: cleanCorrect,
          wrongCount: cleanWrong,
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/setProgress/set_${setNumber}`);
      }
    } else {
      let pointsDelta = 0;
      let newlyUnlockedSet: number | null = null;

      setLocalState((prev) => {
        const prevSet = prev.setProgress[setNumber];
        const alreadyPassed = prevSet?.status === 'passed';
        const prevAwarded = prevSet?.pointsAwarded || 0;
        const newSetPointsAwarded = Math.max(prevAwarded, packRunPoints);
        pointsDelta = Math.max(0, newSetPointsAwarded - prevAwarded);

        const nextHighest =
          passed &&
          setNumber >= prev.profile.highestUnlockedSet &&
          prev.profile.highestUnlockedSet < TOTAL_MCQ_SETS
            ? prev.profile.highestUnlockedSet + 1
            : prev.profile.highestUnlockedSet;

        if (nextHighest > prev.profile.highestUnlockedSet) {
          newlyUnlockedSet = nextHighest;
        }

        const passedNewSet = passed && !alreadyPassed;
        const persistedAttempted =
          alreadyPassed || passed
            ? QUESTIONS_PER_SET
            : Math.max(prevSet?.attemptedCount || 0, cleanAttempted);
        const persistedCorrect =
          prevSet && prevAwarded > packRunPoints
            ? prevSet.correctCount ?? cleanCorrect
            : cleanCorrect;
        const persistedWrong =
          prevSet && prevAwarded > packRunPoints
            ? prevSet.wrongCount ?? cleanWrong
            : cleanWrong;

        const updatedSet: SetProgressRecord = {
          userId: prev.profile.uid,
          setNumber,
          status: alreadyPassed || passed ? 'passed' : 'failed',
          bestScore: Math.max(prevSet?.bestScore || 0, score),
          lastScore: score,
          attemptedCount: persistedAttempted,
          correctCount: persistedCorrect,
          wrongCount: persistedWrong,
          attempts: (prevSet?.attempts || 0) + 1,
          pointsAwarded: newSetPointsAwarded,
        };

        const attempt: TestAttemptRecord = {
          id: `local_mcq_${setNumber}_${Date.now()}`,
          userId: prev.profile.uid,
          testType: 'mcq_bank',
          title: `5000 MCQs Bank — Pack ${setNumber}`,
          category: '5000 MCQs Bank',
          score,
          totalMarks: 100,
          percentage: score,
          passed,
          pointsEarned: pointsDelta,
          durationSeconds: cleanDuration,
          createdAtMs: Date.now(),
        };

        return {
          ...prev,
          profile: {
            ...prev.profile,
            testPoints: prev.profile.testPoints + pointsDelta,
            totalPoints: prev.profile.totalPoints + pointsDelta,
            highestUnlockedSet: nextHighest,
            completedSetsCount: prev.profile.completedSetsCount + (passedNewSet ? 1 : 0),
          },
          setProgress: {
            ...prev.setProgress,
            [setNumber]: updatedSet,
          },
          testHistory: [attempt, ...prev.testHistory],
        };
      });

      return {
        passed,
        pointsAwarded: pointsDelta,
        newlyUnlockedSet,
        attemptedCount: cleanAttempted,
        correctCount: cleanCorrect,
        wrongCount: cleanWrong,
      };
    }

    return {
      passed,
      pointsAwarded: 0,
      newlyUnlockedSet: null,
      attemptedCount: cleanAttempted,
      correctCount: cleanCorrect,
      wrongCount: cleanWrong,
    };
  };

  const recordPracticeAttempt = async (params: {
    testType: TestAttemptRecord['testType'];
    title: string;
    category: string;
    score: number;
    totalMarks: number;
    durationSeconds: number;
  }) => {
    const total = Math.max(1, Math.min(100, Math.round(params.totalMarks)));
    const score = Math.max(0, Math.min(total, Math.round(params.score)));
    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= 50;
    const cleanDuration = Math.max(0, Math.min(86400, Math.round(params.durationSeconds)));

    if (isCloudSynced && firebaseUser) {
      const uid = firebaseUser.uid;
      const attemptId = `prac_${Date.now()}`;
      try {
        await setDoc(doc(db, 'users', uid, 'testHistory', attemptId), {
          userId: uid,
          testType: params.testType,
          title: params.title.slice(0, 180),
          category: params.category.slice(0, 100),
          score,
          totalMarks: total,
          percentage,
          passed,
          pointsEarned: 0,
          durationSeconds: cleanDuration,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}/testHistory/${attemptId}`);
      }
    } else {
      const attempt: TestAttemptRecord = {
        id: `local_prac_${Date.now()}`,
        userId: localState.profile.uid,
        testType: params.testType,
        title: params.title.slice(0, 180),
        category: params.category.slice(0, 100),
        score,
        totalMarks: total,
        percentage,
        passed,
        pointsEarned: 0,
        durationSeconds: cleanDuration,
        createdAtMs: Date.now(),
      };
      setLocalState((prev) => ({
        ...prev,
        testHistory: [attempt, ...prev.testHistory],
      }));
    }
  };

  const isBookmarked = (questionId: string) => {
    const cleanId = sanitizeDocId(questionId);
    return activeBookmarks.some((b) => b.questionId === cleanId);
  };

  const toggleBookmark = async (mcq: MCQ, sourceLabel: string): Promise<boolean> => {
    const cleanId = sanitizeDocId(mcq.id);
    const already = isBookmarked(cleanId);

    if (isCloudSynced && firebaseUser) {
      const uid = firebaseUser.uid;
      const bmRef = doc(db, 'users', uid, 'bookmarks', cleanId);
      try {
        if (already) {
          await deleteDoc(bmRef);
          return false;
        } else {
          await setDoc(bmRef, {
            userId: uid,
            questionId: cleanId,
            questionText: mcq.question.slice(0, 1000),
            options: mcq.options.map((o) => o.slice(0, 300)),
            correctIndex: mcq.correctIndex,
            explanation: (mcq.explanation || 'Review syllabus unit notes.').slice(0, 1500),
            subject: (mcq.subject || 'General').slice(0, 80),
            sourceLabel: sourceLabel.slice(0, 120),
            createdAt: serverTimestamp(),
          });
          return true;
        }
      } catch (err) {
        handleFirestoreError(
          err,
          already ? OperationType.DELETE : OperationType.CREATE,
          `users/${uid}/bookmarks/${cleanId}`
        );
      }
    } else {
      setLocalState((prev) => {
        if (already) {
          return {
            ...prev,
            bookmarks: prev.bookmarks.filter((b) => b.questionId !== cleanId),
          };
        } else {
          const item: BookmarkedQuestionRecord = {
            userId: prev.profile.uid,
            questionId: cleanId,
            questionText: mcq.question,
            options: mcq.options,
            correctIndex: mcq.correctIndex,
            explanation: mcq.explanation,
            subject: mcq.subject,
            sourceLabel,
            createdAtMs: Date.now(),
          };
          return {
            ...prev,
            bookmarks: [item, ...prev.bookmarks],
          };
        }
      });
      return !already;
    }
  };

  const submitContactMessage = async (params: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    const cleanName = params.name.trim().slice(0, 100);
    const cleanEmail = params.email.trim().slice(0, 200);
    const cleanSubject = params.subject.trim().slice(0, 160);
    const cleanMessage = params.message.trim().slice(0, 2000);
    if (cleanName.length < 2) throw new Error('Please enter your name (at least 2 characters).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (cleanSubject.length < 2) throw new Error('Please enter a short subject.');
    if (cleanMessage.length < 10) throw new Error('Message must be at least 10 characters long.');

    const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'contactMessages', id), {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `contactMessages/${id}`);
    }
  };

  const deleteContactMessage = async (messageId: string) => {
    if (!isAdmin) throw new Error('Only Admin can delete contact messages.');
    try {
      await deleteDoc(doc(db, 'contactMessages', messageId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contactMessages/${messageId}`);
    }
  };

  const publishExamUpdate = async (params: Omit<LatestUpdateItem, 'id' | 'isCustom'>) => {
    if (!isAdmin) throw new Error('Only Admin can publish updates.');
    const id = `upd_${Date.now()}`;
    try {
      await setDoc(doc(db, 'examUpdates', id), {
        title: params.title.trim().slice(0, 180),
        department: params.department.trim().slice(0, 120),
        region: params.region,
        dateLabel: params.dateLabel.trim().slice(0, 40),
        deadlineLabel: params.deadlineLabel.trim().slice(0, 60),
        summary: params.summary.trim().slice(0, 600),
        targetOrgId: params.targetOrgId,
        targetPostId: params.targetPostId,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `examUpdates/${id}`);
    }
  };

  const deleteExamUpdate = async (updateId: string) => {
    if (!isAdmin) throw new Error('Only Admin can delete updates.');
    try {
      await deleteDoc(doc(db, 'examUpdates', updateId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `examUpdates/${updateId}`);
    }
  };

  const publishCustomPost = async (params: Omit<CustomPostRecord, 'id' | 'createdAtMs'>) => {
    if (!isAdmin) throw new Error('Only Admin can publish custom posts.');
    const id = `custom_post_${Date.now()}`;
    try {
      await setDoc(doc(db, 'customPosts', id), {
        orgId: params.orgId,
        orgName: params.orgName.trim().slice(0, 120),
        region: params.region,
        category: params.category,
        title: params.title.trim().slice(0, 160),
        bpsOrRank: params.bpsOrRank.trim().slice(0, 80),
        eligibility: params.eligibility.trim().slice(0, 200),
        totalMarks: Math.max(10, Math.min(200, Math.round(params.totalMarks))),
        durationMinutes: Math.max(10, Math.min(300, Math.round(params.durationMinutes))),
        passingCriteria: params.passingCriteria.trim().slice(0, 160),
        unitTitle: params.unitTitle.trim().slice(0, 140),
        unitSummary: params.unitSummary.trim().slice(0, 800),
        urduSummary: (params.urduSummary || '').trim().slice(0, 800),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `customPosts/${id}`);
    }
  };

  const deleteCustomPost = async (postId: string) => {
    if (!isAdmin) throw new Error('Only Admin can delete custom posts.');
    try {
      await deleteDoc(doc(db, 'customPosts', postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `customPosts/${postId}`);
    }
  };

  const publishStudyVideo = async (params: {
    title: string;
    videoUrl: string;
    orgId: string;
    orgName: string;
    subject: string;
    description: string;
  }) => {
    if (!isAdmin) throw new Error('Only Admin can publish study videos.');
    const parsed = parseStudyVideoUrl(params.videoUrl);
    if (!parsed.valid || !parsed.platform || !parsed.cleanUrl) {
      throw new Error(parsed.error || 'Invalid YouTube or Facebook video URL.');
    }
    const id = `vid_${Date.now()}`;
    try {
      await setDoc(doc(db, 'studyVideos', id), {
        title: params.title.trim().slice(0, 160),
        platform: parsed.platform,
        videoUrl: parsed.cleanUrl.slice(0, 400),
        orgId: params.orgId.slice(0, 80),
        orgName: params.orgName.trim().slice(0, 120),
        subject: params.subject.trim().slice(0, 80),
        description: params.description.trim().slice(0, 500),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `studyVideos/${id}`);
    }
  };

  const deleteStudyVideo = async (videoId: string) => {
    if (!isAdmin) throw new Error('Only Admin can delete study videos.');
    try {
      await deleteDoc(doc(db, 'studyVideos', videoId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `studyVideos/${videoId}`);
    }
  };

  const saveAuthorProfile = async (params: AuthorProfile) => {
    if (!isAdmin) throw new Error('Only Admin can update author profile.');
    const cleanPhoto = (params.photoUrl || '').trim();
    if (cleanPhoto.length > 350000) {
      throw new Error('Selected photo is too large. Please choose a smaller image.');
    }
    if (
      cleanPhoto &&
      !cleanPhoto.startsWith('https://') &&
      !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(cleanPhoto)
    ) {
      throw new Error('Photo must be a valid HTTPS image URL or uploaded JPEG/PNG/WebP image.');
    }
    try {
      await setDoc(doc(db, 'siteSettings', 'author'), {
        name: params.name.trim().slice(0, 100) || DEFAULT_AUTHOR_PROFILE.name,
        role: params.role.trim().slice(0, 140) || DEFAULT_AUTHOR_PROFILE.role,
        location: params.location.trim().slice(0, 140) || DEFAULT_AUTHOR_PROFILE.location,
        launchedDate:
          params.launchedDate.trim().slice(0, 60) || DEFAULT_AUTHOR_PROFILE.launchedDate,
        bio: params.bio.trim().slice(0, 1000) || DEFAULT_AUTHOR_PROFILE.bio,
        photoUrl: cleanPhoto,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/author');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authReady,
        isCloudSynced,
        isAdmin,
        needsEmailVerification,
        profile: activeProfile,
        setProgress: activeSetProgress,
        testHistory: activeTestHistory,
        bookmarks: activeBookmarks,
        contactMessages,
        cloudExamUpdates,
        customPosts,
        studyVideos,
        authorProfile,
        authModalOpen,
        setAuthModalOpen,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        sendResetPassword,
        resendVerification,
        refreshAuthUser,
        logout,
        updateStudentGoal,
        updateStudentClass,
        completeDailyChallenge,
        recordMcqSetAttempt,
        recordPracticeAttempt,
        toggleBookmark,
        isBookmarked,
        publishExamUpdate,
        deleteExamUpdate,
        publishCustomPost,
        deleteCustomPost,
        publishStudyVideo,
        deleteStudyVideo,
        saveAuthorProfile,
        submitContactMessage,
        deleteContactMessage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
