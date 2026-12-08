import type { AudienceMode, UserProgress } from '../types/scam';
import { SCAM_CATEGORIES } from './scamAnalyzer';

const STORAGE_KEY = 'cyber_safety_app_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  mode: 'student',
  learnedCategoryIds: [],
  practiceAnswers: {},
  checkerUsageCount: 0,
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      mode: parsed.mode === 'senior' ? 'senior' : 'student',
      learnedCategoryIds: Array.isArray(parsed.learnedCategoryIds)
        ? parsed.learnedCategoryIds
        : [],
      practiceAnswers:
        parsed.practiceAnswers && typeof parsed.practiceAnswers === 'object'
          ? parsed.practiceAnswers
          : {},
      checkerUsageCount:
        typeof parsed.checkerUsageCount === 'number' ? parsed.checkerUsageCount : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export interface ScoreBreakdown {
  total: number;
  practicePoints: number;
  practiceMax: number;
  learnedPoints: number;
  learnedMax: number;
  checkerPoints: number;
  checkerMax: number;
  correctCount: number;
  answeredCount: number;
  learnedCount: number;
  totalCategories: number;
  checkerUsageCount: number;
}

/**
 * Cyber Safety Score Formula (0–100):
 * 1. Practice Accuracy (50 pts max): (correct / answered) * 50
 * 2. Categories Learned (35 pts max): (learned / totalCategories) * 35
 * 3. Checker Usage (15 pts max): min(checkerUsageCount, 3) * 5
 */
export function calculateSafetyScore(progress: UserProgress): ScoreBreakdown {
  const answers = Object.values(progress.practiceAnswers);
  const answeredCount = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;

  const practiceMax = 50;
  const practicePoints =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * practiceMax) : 0;

  const totalCategories = SCAM_CATEGORIES.length;
  const learnedCount = progress.learnedCategoryIds.length;
  const learnedMax = 35;
  const learnedPoints =
    totalCategories > 0 ? Math.round((learnedCount / totalCategories) * learnedMax) : 0;

  const checkerMax = 15;
  const checkerPoints = Math.min(progress.checkerUsageCount, 3) * 5;

  const total = Math.min(100, practicePoints + learnedPoints + checkerPoints);

  return {
    total,
    practicePoints,
    practiceMax,
    learnedPoints,
    learnedMax,
    checkerPoints,
    checkerMax,
    correctCount,
    answeredCount,
    learnedCount,
    totalCategories,
    checkerUsageCount: progress.checkerUsageCount,
  };
}

export function setAudienceMode(mode: AudienceMode): UserProgress {
  const current = loadProgress();
  const updated = { ...current, mode };
  saveProgress(updated);
  return updated;
}
