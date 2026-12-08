import { useState, useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  MessageSquare,
  Phone,
  Mail,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Flag,
} from 'lucide-react';
import { PRACTICE_SCENARIOS } from '../services/scamAnalyzer';
import { useApp } from '../context/AppContext';
import type { ScenarioChannel } from '../types/scam';

function ChannelIcon({ channel }: { channel: ScenarioChannel }) {
  switch (channel) {
    case 'WhatsApp':
      return <MessageSquare className="w-4 h-4 text-emerald-600" />;
    case 'Call':
      return <Phone className="w-4 h-4 text-blue-600" />;
    case 'Email':
      return <Mail className="w-4 h-4 text-purple-600" />;
    default:
      return <Smartphone className="w-4 h-4 text-slate-600" />;
  }
}

export function PracticePage() {
  const { mode, progress, recordPracticeAnswer } = useApp();
  const isSenior = mode === 'senior';
  const [filterMode, setFilterMode] = useState<'all' | 'recommended'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);

  const scenarios = useMemo(() => {
    if (filterMode === 'recommended') {
      return PRACTICE_SCENARIOS.filter(
        (s) => s.targetAudience === mode || s.targetAudience === 'both'
      );
    }
    return PRACTICE_SCENARIOS;
  }, [filterMode, mode]);

  const safeIndex = Math.min(currentIndex, Math.max(0, scenarios.length - 1));
  const scenario = scenarios[safeIndex];
  const savedAnswer = scenario ? progress.practiceAnswers[scenario.id] : undefined;

  const answeredCount = Object.keys(progress.practiceAnswers).length;
  const correctCount = Object.values(progress.practiceAnswers).filter(
    (a) => a.isCorrect
  ).length;

  const handleSelect = (selectedScam: boolean) => {
    if (!scenario) return;
    const isCorrect = selectedScam === scenario.isScam;
    recordPracticeAnswer(scenario.id, selectedScam, isCorrect);
  };

  if (!scenario) {
    return <p className="text-sm text-slate-600">No scenarios available.</p>;
  }

  return (
    <div className="space-y-4">
      <section className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">Scam Simulator</h2>
          <p className={`text-sm ${isSenior ? 'text-slate-800' : 'text-slate-600'}`}>
            Spot whether each real-world message is a <strong>Scam</strong> or{' '}
            <strong>Safe</strong>.
          </p>
        </div>
        <div className="text-right shrink-0 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
          <div className="text-xs text-slate-500">Accuracy</div>
          <div className="text-sm font-bold text-indigo-700">
            {correctCount}/{answeredCount}
          </div>
        </div>
      </section>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setFilterMode('all');
            setCurrentIndex(0);
          }}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
            filterMode === 'all'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-700 border-slate-300'
          }`}
        >
          All ({PRACTICE_SCENARIOS.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setFilterMode('recommended');
            setCurrentIndex(0);
          }}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
            filterMode === 'recommended'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-slate-700 border-slate-300'
          }`}
        >
          For {mode === 'senior' ? 'Seniors' : 'Students'}
        </button>
      </div>

      {/* Scenario Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800">
            <ChannelIcon channel={scenario.channel} />
            {scenario.channel}
          </span>
          <span className="font-medium">
            Scenario {safeIndex + 1} of {scenarios.length}
          </span>
        </div>

        <div>
          <div className="text-xs text-slate-500">From: {scenario.sender}</div>
          <h3 className="font-bold text-base text-slate-900 mt-0.5">
            {scenario.title}
          </h3>
        </div>

        {/* Message Bubble */}
        <div
          className={`rounded-xl p-3.5 border ${
            isSenior
              ? 'bg-amber-50/70 border-amber-200 text-base'
              : 'bg-slate-50 border-slate-200 text-sm'
          } text-slate-900 leading-relaxed`}
        >
          “{scenario.message}”
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelect(true)}
            className={`py-3 px-4 rounded-xl font-bold border-2 transition-all cursor-pointer ${
              savedAnswer?.selectedScam === true
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-red-50 text-red-700 border-red-200 hover:border-red-400'
            }`}
          >
            🚨 It&apos;s a Scam
          </button>
          <button
            type="button"
            onClick={() => handleSelect(false)}
            className={`py-3 px-4 rounded-xl font-bold border-2 transition-all cursor-pointer ${
              savedAnswer?.selectedScam === false
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:border-emerald-400'
            }`}
          >
            ✅ Looks Safe
          </button>
        </div>

        {/* Feedback */}
        {savedAnswer && (
          <div
            className={`rounded-xl p-4 border space-y-3 ${
              savedAnswer.isCorrect
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {savedAnswer.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-900">
                    Correct! This is {scenario.isScam ? 'a Scam' : 'Safe'}.
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <span className="text-red-900">
                    Not quite—this is actually {scenario.isScam ? 'a Scam' : 'Safe'}.
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-slate-800">{scenario.explanation}</p>

            {scenario.redFlags.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-bold uppercase tracking-wide text-red-800 flex items-center gap-1">
                  <Flag className="w-3.5 h-3.5" /> Red Flags Highlighted
                </div>
                <ul className="space-y-1.5">
                  {scenario.redFlags.map((rf, i) => (
                    <li
                      key={i}
                      className="text-xs bg-white/90 rounded-lg p-2 border border-red-200"
                    >
                      <mark className="bg-red-100 text-red-900 font-semibold px-1 rounded">
                        {rf.phrase}
                      </mark>{' '}
                      — <span className="text-slate-700">{rf.explanation}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={safeIndex === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((i) => Math.min(scenarios.length - 1, i + 1))
            }
            disabled={safeIndex === scenarios.length - 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40 cursor-pointer"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
