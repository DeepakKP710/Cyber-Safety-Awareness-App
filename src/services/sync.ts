import { supabase } from '../lib/supabase';
import type { UserProgress } from '../types/scam';

export async function fetchCloudProgress(
  userId: string
): Promise<{ progress: Partial<UserProgress> | null; ok: boolean }> {
  if (!supabase) return { progress: null, ok: false };

  try {
    const [progressRes, profileRes] = await Promise.all([
      supabase
        .from('progress')
        .select('learned_category_ids, practice_answers, checker_usage_count')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('profiles')
        .select('preferred_mode')
        .eq('id', userId)
        .maybeSingle(),
    ]);

    if (progressRes.error || profileRes.error) {
      return { progress: null, ok: false };
    }

    const progressData = progressRes.data;
    const profileData = profileRes.data;

    if (!progressData && !profileData) {
      return { progress: null, ok: true };
    }

    return {
      ok: true,
      progress: {
        mode:
          profileData?.preferred_mode === 'senior'
            ? 'senior'
            : profileData?.preferred_mode === 'student'
            ? 'student'
            : undefined,
        learnedCategoryIds: Array.isArray(progressData?.learned_category_ids)
          ? (progressData.learned_category_ids as string[])
          : [],
        practiceAnswers:
          progressData?.practice_answers &&
          typeof progressData.practice_answers === 'object'
            ? (progressData.practice_answers as UserProgress['practiceAnswers'])
            : {},
        checkerUsageCount:
          typeof progressData?.checker_usage_count === 'number'
            ? progressData.checker_usage_count
            : 0,
      },
    };
  } catch {
    return { progress: null, ok: false };
  }
}

export async function pushCloudProgress(
  userId: string,
  progress: UserProgress
): Promise<boolean> {
  if (!supabase) return false;

  try {
    const now = new Date().toISOString();
    const [progressRes, profileRes] = await Promise.all([
      supabase.from('progress').upsert(
        {
          user_id: userId,
          learned_category_ids: progress.learnedCategoryIds,
          practice_answers: progress.practiceAnswers,
          checker_usage_count: progress.checkerUsageCount,
          updated_at: now,
        },
        { onConflict: 'user_id' }
      ),
      supabase.from('profiles').upsert(
        {
          id: userId,
          preferred_mode: progress.mode,
          updated_at: now,
        },
        { onConflict: 'id' }
      ),
    ]);

    return !progressRes.error && !profileRes.error;
  } catch {
    return false;
  }
}
