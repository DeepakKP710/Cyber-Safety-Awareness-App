import { useState, useMemo } from 'react';
import {
  PhoneCall,
  ExternalLink,
  Shield,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  BookOpen,
  Lightbulb,
  Users,
  Sparkles,
} from 'lucide-react';
import { SCAM_CATEGORIES, SAFETY_TIPS } from '../services/scamAnalyzer';
import { useApp } from '../context/AppContext';

export function HomePage() {
  const { mode, progress, markCategoryLearned, scoreBreakdown } = useApp();
  const isSenior = mode === 'senior';
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);
  const [showScoreDetails, setShowScoreDetails] = useState(false);

  // Prioritize categories matching the active mode first
  const orderedCategories = useMemo(() => {
    return [...SCAM_CATEGORIES].sort((a, b) => {
      const aMatch = a.targetAudience === mode ? 0 : a.targetAudience === 'both' ? 1 : 2;
      const bMatch = b.targetAudience === mode ? 0 : b.targetAudience === 'both' ? 1 : 2;
      return aMatch - bMatch;
    });
  }, [mode]);

  const modeTips = useMemo(() => {
    return SAFETY_TIPS.filter(
      (t) => t.targetAudience === mode || t.targetAudience === 'both'
    );
  }, [mode]);

  return (
    <div className="space-y-5">
      {/* Cyber Safety Score Card */}
      <section
        aria-label="Cyber Safety Score"
        className={`rounded-2xl p-4 border shadow-sm ${
          isSenior
            ? 'bg-slate-900 text-white border-slate-800'
            : 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-indigo-500'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold opacity-85">
              Your Cyber Safety Score
            </div>
            <div className="text-3xl font-extrabold mt-0.5">
              {scoreBreakdown.total}
              <span className="text-base font-medium opacity-80"> / 100</span>
            </div>
          </div>
          <div
            className={`p-3 rounded-2xl ${
              isSenior ? 'bg-amber-400 text-slate-950' : 'bg-white/15 text-white'
            }`}
          >
            <Shield className="w-7 h-7" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden mt-3">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isSenior ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
            style={{ width: `${scoreBreakdown.total}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowScoreDetails((s) => !s)}
          className="mt-3 text-xs font-semibold underline underline-offset-2 opacity-90 hover:opacity-100 cursor-pointer flex items-center gap-1"
        >
          {showScoreDetails ? 'Hide score breakdown' : 'How is this calculated?'}
          {showScoreDetails ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        {showScoreDetails && (
          <div className="mt-3 pt-3 border-t border-white/20 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>
                Practice Accuracy ({scoreBreakdown.correctCount}/
                {scoreBreakdown.answeredCount} correct)
              </span>
              <span className="font-bold">
                {scoreBreakdown.practicePoints} / {scoreBreakdown.practiceMax} pts
              </span>
            </div>
            <div className="flex justify-between">
              <span>
                Categories Learned ({scoreBreakdown.learnedCount}/
                {scoreBreakdown.totalCategories})
              </span>
              <span className="font-bold">
                {scoreBreakdown.learnedPoints} / {scoreBreakdown.learnedMax} pts
              </span>
            </div>
            <div className="flex justify-between">
              <span>
                Scam Checker Used ({Math.min(scoreBreakdown.checkerUsageCount, 3)}/3)
              </span>
              <span className="font-bold">
                {scoreBreakdown.checkerPoints} / {scoreBreakdown.checkerMax} pts
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Emergency Help Box */}
      <section
        aria-label="Emergency Cyber Crime Helpline"
        className="rounded-2xl bg-red-50 border-2 border-red-200 p-4 space-y-2.5"
      >
        <div className="flex items-center gap-2 text-red-900 font-bold">
          <PhoneCall className="w-5 h-5 text-red-600 shrink-0" />
          <span>Lost money or got scammed? Act fast!</span>
        </div>
        <p className="text-xs text-red-800">
          Report within the first hour (&ldquo;Golden Hour&rdquo;) to help freeze
          fraudulent bank transfers.
        </p>
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <a
            href="tel:1930"
            role="button"
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm text-center"
          >
            <PhoneCall className="w-4 h-4" /> Call 1930
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            role="button"
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white border border-red-300 hover:bg-red-100 text-red-900 font-bold text-sm text-center"
          >
            <span>cybercrime.gov.in</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* Quick Safety Tips */}
      <section className="space-y-2.5">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          {isSenior ? 'Key Safety Rules for Seniors' : 'Smart Safety Tips for Students'}
        </h2>
        <div className="grid gap-2.5">
          {modeTips.map((tip) => (
            <div
              key={tip.id}
              className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs"
            >
              <h3 className="font-bold text-sm text-slate-900">{tip.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {tip.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Scam Library by Category */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Scam Library ({SCAM_CATEGORIES.length})
          </h2>
          <span className="text-xs text-slate-500">
            {progress.learnedCategoryIds.length}/{SCAM_CATEGORIES.length} learned
          </span>
        </div>

        <div className="space-y-2.5">
          {orderedCategories.map((cat) => {
            const isExpanded = expandedCatId === cat.id;
            const isLearned = progress.learnedCategoryIds.includes(cat.id);
            const isPriority = cat.targetAudience === mode;

            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setExpandedCatId(isExpanded ? null : cat.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900">{cat.name}</span>
                      {isPriority && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                          {isSenior ? 'Senior Focus' : 'Student Focus'}
                        </span>
                      )}
                      {isLearned && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Learned
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {isSenior ? cat.seniorDescription : cat.description}
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3 text-sm">
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wide text-slate-500">
                        Warning Signs
                      </h4>
                      <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-800">
                        {cat.warningSigns.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                      <div className="text-xs font-bold text-slate-500 mb-1">
                        Example Scam Message
                      </div>
                      <p className="text-xs text-slate-800 italic">
                        &ldquo;{cat.exampleMessage}&rdquo;
                      </p>
                    </div>

                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wide text-emerald-700">
                        What To Do
                      </h4>
                      <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-800">
                        {cat.whatToDo.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                    </div>

                    {!isLearned && (
                      <button
                        type="button"
                        onClick={() => markCategoryLearned(cat.id)}
                        className="w-full py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs cursor-pointer"
                      >
                        Mark as Learned (+Score)
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Future Scope: Community (Coming Soon) */}
      <section
        aria-label="Community Coming Soon"
        className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/70 p-4 space-y-2"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <Users className="w-5 h-5 text-indigo-600" />
            <span>Community</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
            <Sparkles className="w-3 h-3" /> Coming Soon
          </span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Soon you&apos;ll be able to view crowd-sourced scam reports, trending regional
          fraud alerts, and verified warnings shared by students and families across
          India.
        </p>
      </section>
    </div>
  );
}
