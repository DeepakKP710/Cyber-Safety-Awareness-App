import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AudienceMode, UserProgress } from '../types/scam';
import {
  calculateSafetyScore,
  loadProgress,
  saveProgress,
  type ScoreBreakdown,
} from '../services/storage';

interface AppContextValue {
  progress: UserProgress;
  mode: AudienceMode;
  setMode: (mode: AudienceMode) => void;
  markCategoryLearned: (categoryId: string) => void;
  recordPracticeAnswer: (scenarioId: string, selectedScam: boolean, isCorrect: boolean) => void;
  incrementCheckerUsage: () => void;
  scoreBreakdown: ScoreBreakdown;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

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
