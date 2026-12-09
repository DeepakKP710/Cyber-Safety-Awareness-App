import type { AudienceMode, UserProgress } from '../types/scam';
import { SCAM_CATEGORIES } from './scamAnalyzer';

const STORAGE_KEY = 'cyber_safety_app_progress_v1';
const PENDING_SYNC_KEY = 'cyber_safety_pending_sync_v1';

export const DEFAULT_PROGRESS: UserProgress = {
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

export function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PENDING_SYNC_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getPendingSync(): boolean {
  try {
    return localStorage.getItem(PENDING_SYNC_KEY) === '1';
  } catch {
    return false;
  }
}

export function setPendingSync(pending: boolean): void {
  try {
    if (pending) {
      localStorage.setItem(PENDING_SYNC_KEY, '1');
    } else {
      localStorage.removeItem(PENDING_SYNC_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Merges local and cloud progress without losing data:
 * - Union of learnedCategoryIds
 * - Union of practiceAnswers (keeping correct answer if either is correct)
 * - Higher checkerUsageCount
 */
export function mergeProgress(
  local: UserProgress,
  cloud: Partial<UserProgress> | null
): UserProgress {
  if (!cloud) return local;

  const learnedCategoryIds = Array.from(
    new Set([...local.learnedCategoryIds, ...(cloud.learnedCategoryIds ?? [])])
  );

  const mergedAnswers: UserProgress['practiceAnswers'] = {
    ...(cloud.practiceAnswers ?? {}),
  };
  for (const [scenarioId, localAnswer] of Object.entries(local.practiceAnswers)) {
    const cloudAnswer = mergedAnswers[scenarioId];
    if (!cloudAnswer) {
      mergedAnswers[scenarioId] = localAnswer;
    } else if (cloudAnswer.isCorrect && !localAnswer.isCorrect) {
      mergedAnswers[scenarioId] = cloudAnswer;
    } else {
      mergedAnswers[scenarioId] = localAnswer;
    }
  }

  const checkerUsageCount = Math.max(
    local.checkerUsageCount,
    typeof cloud.checkerUsageCount === 'number' ? cloud.checkerUsageCount : 0
  );

  const mode: AudienceMode =
    cloud.mode === 'senior' || cloud.mode === 'student' ? cloud.mode : local.mode;

  return {
    mode,
    learnedCategoryIds,
    practiceAnswers: mergedAnswers,
    checkerUsageCount,
  };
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
