import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import type { AudienceMode, UserProgress } from '../types/scam';
import {
  calculateSafetyScore,
  clearProgress,
  DEFAULT_PROGRESS,
  getPendingSync,
  loadProgress,
  mergeProgress,
  saveProgress,
  setPendingSync,
  type ScoreBreakdown,
} from '../services/storage';
import { fetchCloudProgress, pushCloudProgress } from '../services/sync';
import { useAuth } from './AuthContext';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'pending';

interface AppContextValue {
  progress: UserProgress;
  mode: AudienceMode;
  setMode: (mode: AudienceMode) => void;
  markCategoryLearned: (categoryId: string) => void;
  recordPracticeAnswer: (
    scenarioId: string,
    selectedScam: boolean,
    isCorrect: boolean
  ) => void;
  incrementCheckerUsage: () => void;
  scoreBreakdown: ScoreBreakdown;
  syncStatus: SyncStatus;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');

  const prevUserIdRef = useRef<string | null>(null);
  const mergedUserIdRef = useRef<string | null>(null);
  const skipNextPushRef = useRef<boolean>(false);

  // Always persist local changes immediately
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const syncMergedOnLogin = useCallback(async (userId: string) => {
    setSyncStatus('syncing');
    const local = loadProgress();
    const { progress: cloud, ok } = await fetchCloudProgress(userId);

    if (!ok) {
      setPendingSync(true);
      setSyncStatus('pending');
      return;
    }

    const merged = mergeProgress(local, cloud);
    mergedUserIdRef.current = userId;
    skipNextPushRef.current = true;
    setProgress(merged);
    saveProgress(merged);

    const pushed = await pushCloudProgress(userId, merged);
    setPendingSync(!pushed);
    setSyncStatus(pushed ? 'synced' : 'pending');
  }, []);

  // Handle login merge & logout local cleanup
  useEffect(() => {
    if (authLoading) return;

    if (user) {
      if (mergedUserIdRef.current !== user.id) {
        prevUserIdRef.current = user.id;
        void syncMergedOnLogin(user.id);
      }
    } else if (prevUserIdRef.current !== null) {
      // Transitioned from logged-in -> logged-out: clear local progress
      prevUserIdRef.current = null;
      mergedUserIdRef.current = null;
      clearProgress();
      setProgress(DEFAULT_PROGRESS);
      setSyncStatus('idle');
    }
  }, [user, authLoading, syncMergedOnLogin]);

  // Push local changes to cloud whenever progress updates while logged in
  useEffect(() => {
    if (!user || mergedUserIdRef.current !== user.id) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setPendingSync(true);
      setSyncStatus('pending');
      return;
    }

    const timer = window.setTimeout(async () => {
      setSyncStatus('syncing');
      const ok = await pushCloudProgress(user.id, progress);
      setPendingSync(!ok);
      setSyncStatus(ok ? 'synced' : 'pending');
    }, 350);

    return () => window.clearTimeout(timer);
  }, [progress, user]);

  // Retry pending sync when coming back online
  useEffect(() => {
    if (!user) return;

    const handleOnline = async () => {
      if (mergedUserIdRef.current !== user.id) {
        await syncMergedOnLogin(user.id);
        return;
      }
      if (getPendingSync()) {
        setSyncStatus('syncing');
        const latest = loadProgress();
        const ok = await pushCloudProgress(user.id, latest);
        setPendingSync(!ok);
        setSyncStatus(ok ? 'synced' : 'pending');
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [user, syncMergedOnLogin]);

  const setMode = useCallback((mode: AudienceMode) => {
    setProgress((prev) => ({ ...prev, mode }));
  }, []);

  const markCategoryLearned = useCallback((categoryId: string) => {
    setProgress((prev) => {
      if (prev.learnedCategoryIds.includes(categoryId)) return prev;
      return {
        ...prev,
        learnedCategoryIds: [...prev.learnedCategoryIds, categoryId],
      };
    });
  }, []);

  const recordPracticeAnswer = useCallback(
    (scenarioId: string, selectedScam: boolean, isCorrect: boolean) => {
      setProgress((prev) => ({
        ...prev,
        practiceAnswers: {
          ...prev.practiceAnswers,
          [scenarioId]: { selectedScam, isCorrect },
        },
      }));
    },
    []
  );

  const incrementCheckerUsage = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      checkerUsageCount: prev.checkerUsageCount + 1,
    }));
  }, []);

  const scoreBreakdown = calculateSafetyScore(progress);

  return (
    <AppContext.Provider
      value={{
        progress,
        mode: progress.mode,
        setMode,
        markCategoryLearned,
        recordPracticeAnswer,
        incrementCheckerUsage,
        scoreBreakdown,
        syncStatus,
      }}
    >
      <div className={progress.mode === 'senior' ? 'senior-mode' : ''}>{children}</div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
