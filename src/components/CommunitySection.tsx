import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  TrendingUp,
  Send,
  AlertTriangle,
  CheckCircle2,
  MessageSquareWarning,
  LogIn,
} from 'lucide-react';
import { SCAM_CATEGORIES } from '../services/scamAnalyzer';
import {
  computeTrendingCategories,
  fetchApprovedReports,
  submitScamReport,
  type ApprovedScamReport,
  type ReportChannel,
} from '../services/community';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const CHANNELS: ReportChannel[] = [
  'SMS',
  'WhatsApp',
  'Call',
  'Email',
  'Website',
  'Other',
];

export function CommunitySection() {
  const { isConfigured, user } = useAuth();
  const { mode } = useApp();
  const isSenior = mode === 'senior';

  const [reports, setReports] = useState<ApprovedScamReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState<string>(
    SCAM_CATEGORIES[0]?.id ?? 'upi-payment'
  );
  const [channel, setChannel] = useState<ReportChannel>('SMS');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of SCAM_CATEGORIES) {
      map[c.id] = c.shortName;
    }
    return map;
  }, []);

  const loadReports = useCallback(async () => {
    if (!isConfigured) return;
    setLoadingReports(true);
    const { reports: fetched, error } = await fetchApprovedReports();
    setReports(fetched);
    setLoadError(error);
    setLoadingReports(false);
  }, [isConfigured]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const trending = useMemo(() => computeTrendingCategories(reports), [reports]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitError(null);
    setSubmitSuccess(false);
    setSubmitting(true);

    const res = await submitScamReport({
      userId: user.id,
      categoryId,
      channel,
      description,
    });

    if (res.error) {
      setSubmitError(res.error);
    } else {
      setSubmitSuccess(true);
      setDescription('');
    }
    setSubmitting(false);
  };

  return (
    <section aria-label="Community Scam Reports" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" />
          Community Alerts
        </h2>
      </div>

      {/* Trending Categories (Last 30 Days) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
          <TrendingUp className="w-4 h-4 text-indigo-600" />
          <span>Trending Scams (Last 30 Days)</span>
        </div>

        {!isConfigured ? (
          <p className="text-xs text-slate-500">
            Connect Supabase to see community-reported scam trends.
          </p>
        ) : loadingReports ? (
          <p className="text-xs text-slate-500">Loading trends...</p>
        ) : trending.length === 0 ? (
          <p className="text-xs text-slate-500">
            No approved reports in the last 30 days yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {trending.map((item) => (
              <span
                key={item.categoryId}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200"
              >
                <span>{categoryNameMap[item.categoryId] ?? item.categoryId}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px]">
                  {item.count}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Report a Scam Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <MessageSquareWarning className="w-4 h-4 text-amber-600" />
          Report a Scam
        </h3>

        {/* Privacy Warning */}
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-950 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Do NOT include personal details:</strong> never write names, phone
            numbers, OTPs, UPI IDs, or bank account numbers.
          </span>
        </div>

        {!isConfigured ? (
          <p className="text-xs text-slate-600">
            Reporting is unavailable in offline/guest mode.
          </p>
        ) : !user ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-700">
              Sign in with your account to submit a scam report for review.
            </p>
            <Link
              to="/profile"
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs text-white shrink-0 ${
                isSenior
                  ? 'bg-slate-900 hover:bg-slate-800'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="report-category"
                  className="block text-xs font-bold text-slate-700"
                >
                  Scam Category
                </label>
                <select
                  id="report-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {SCAM_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="report-channel"
                  className="block text-xs font-bold text-slate-700"
                >
                  Channel
                </label>
                <select
                  id="report-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as ReportChannel)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <label htmlFor="report-description">What happened?</label>
                <span className="font-normal text-slate-500">
                  {description.length}/500
                </span>
              </div>
              <textarea
                id="report-description"
                rows={3}
                maxLength={500}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the scam pattern (without personal info)..."
                className={`w-full rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isSenior ? 'text-base' : 'text-sm'
                }`}
              />
            </div>

            {submitError && (
              <p role="alert" className="text-xs font-semibold text-red-700">
                {submitError}
              </p>
            )}

            {submitSuccess && (
              <p
                role="status"
                className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Report submitted! It will appear publicly once approved.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !description.trim()}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                isSenior
                  ? 'bg-slate-900 hover:bg-slate-800'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        )}
      </div>

      {/* Approved Reports Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <h3 className="font-bold text-sm text-slate-900">
          Approved Community Reports
        </h3>

        {!isConfigured ? (
          <p className="text-xs text-slate-500">
            Community feed is unavailable in offline/guest mode.
          </p>
        ) : loadError ? (
          <p className="text-xs text-slate-500">{loadError}</p>
        ) : loadingReports ? (
          <p className="text-xs text-slate-500">Loading approved reports...</p>
        ) : reports.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center text-xs text-slate-600">
            No approved scam reports yet. Verified submissions will appear here to help
            others stay safe.
          </div>
        ) : (
          <ul className="space-y-2.5">
            {reports.map((report) => (
              <li
                key={report.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900">
                      {categoryNameMap[report.category_id] ?? report.category_id}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-800">
                      {report.channel}
                    </span>
                  </div>
                  <time
                    dateTime={report.created_at}
                    className="text-[11px] text-slate-500"
                  >
                    {new Date(report.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </time>
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {report.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
