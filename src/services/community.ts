import { supabase } from '../lib/supabase';

export type ReportChannel = 'SMS' | 'WhatsApp' | 'Email' | 'Call' | 'Website' | 'Other';

export interface ApprovedScamReport {
  id: string;
  category_id: string;
  description: string;
  channel: ReportChannel;
  created_at: string;
}

export interface TrendingCategory {
  categoryId: string;
  count: number;
}

export async function fetchApprovedReports(): Promise<{
  reports: ApprovedScamReport[];
  error: string | null;
}> {
  if (!supabase) {
    return { reports: [], error: null };
  }

  try {
    const { data, error } = await supabase
      .from('approved_scam_reports')
      .select('id, category_id, description, channel, created_at')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return { reports: [], error: error.message };
    }

    return {
      reports: (data ?? []) as ApprovedScamReport[],
      error: null,
    };
  } catch {
    return { reports: [], error: 'Unable to load community reports while offline.' };
  }
}

export async function submitScamReport(params: {
  userId: string;
  categoryId: string;
  channel: ReportChannel;
  description: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: 'Community reporting is unavailable in guest mode.' };
  }

  const trimmed = params.description.trim();
  if (!trimmed) {
    return { error: 'Please describe what happened.' };
  }
  if (trimmed.length > 500) {
    return { error: 'Description must be 500 characters or fewer.' };
  }

  try {
    const { error } = await supabase.from('scam_reports').insert({
      user_id: params.userId,
      category_id: params.categoryId,
      channel: params.channel,
      description: trimmed,
      status: 'pending',
    });

    if (error) return { error: error.message };
    return { error: null };
  } catch {
    return { error: 'Network error while submitting report. Please try again online.' };
  }
}

/**
 * Counts approved reports per category within the last 30 days.
 */
export function computeTrendingCategories(
  reports: ApprovedScamReport[],
  now: Date = new Date()
): TrendingCategory[] {
  const cutoff = now.getTime() - 30 * 24 * 60 * 60 * 1000;
  const counts: Record<string, number> = {};

  for (const report of reports) {
    const createdMs = new Date(report.created_at).getTime();
    if (!Number.isNaN(createdMs) && createdMs >= cutoff) {
      counts[report.category_id] = (counts[report.category_id] ?? 0) + 1;
    }
  }

  return Object.entries(counts)
    .map(([categoryId, count]) => ({ categoryId, count }))
    .sort((a, b) => b.count - a.count);
}
