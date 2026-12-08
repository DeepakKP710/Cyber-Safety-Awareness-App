import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Trash2,
  Lock,
} from 'lucide-react';
import { analyzeMessage } from '../services/scamAnalyzer';
import { useApp } from '../context/AppContext';
import type { AnalysisResult } from '../types/scam';

const SAMPLE_MESSAGES = [
  {
    label: 'Fake KYC SMS',
    text: 'URGENT: Your SBI YONO account will be blocked today because PAN/KYC is pending. Update immediately at http://sbi-kyc-update99.xyz',
  },
  {
    label: 'UPI Cashback',
    text: 'Congratulations! You won ₹2,500 Google Pay cashback. Scan this QR code and enter your UPI PIN to claim it.',
  },
  {
    label: 'Digital Arrest',
    text: 'This is CBI Cyber Cell. Your Aadhaar is linked to a FedEx drugs parcel. You are under Digital Arrest. Do not disconnect the video call.',
  },
];

export function CheckPage() {
  const { mode, incrementCheckerUsage } = useApp();
  const isSenior = mode === 'senior';
  const [input, setInput] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = () => {
    if (!input.trim()) return;
    const analysis = analyzeMessage(input);
    setResult(analysis);
    incrementCheckerUsage();
  };

  const handleClear = () => {
    setInput('');
    setResult(null);
  };

  const riskStyles = {
    High: {
      bg: 'bg-red-50 border-red-300',
      badge: 'bg-red-600 text-white',
      icon: <ShieldAlert className="w-6 h-6 text-red-600 shrink-0" />,
    },
    Medium: {
      bg: 'bg-amber-50 border-amber-300',
      badge: 'bg-amber-500 text-slate-950',
      icon: <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />,
    },
    Low: {
      bg: 'bg-emerald-50 border-emerald-300',
      badge: 'bg-emerald-600 text-white',
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />,
    },
  };

  return (
    <div className="space-y-4">
      <section className="space-y-1">
        <h2 className="text-xl font-bold">Scam Message & Link Checker</h2>
        <p className={`text-sm ${isSenior ? 'text-slate-800' : 'text-slate-600'}`}>
          Paste any suspicious SMS, WhatsApp message, email, or link below. Everything is
          checked on your device—nothing is sent to any server.
        </p>
      </section>

      {/* Sample quick-fill chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> Try sample:
        </span>
        {SAMPLE_MESSAGES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setInput(sample.text);
              setResult(null);
            }}
            className="text-xs px-2.5 py-1 rounded-full bg-white border border-slate-300 hover:border-indigo-500 text-slate-700 font-medium cursor-pointer"
          >
            {sample.label}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <label htmlFor="scam-input" className="sr-only">
          Paste message or link
        </label>
        <textarea
          id="scam-input"
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste suspicious SMS, WhatsApp text, or URL here..."
          className={`w-full rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
            isSenior ? 'text-lg' : 'text-sm'
          }`}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!input.trim()}
            className={`flex-1 py-2.5 px-4 rounded-xl font-semibold text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              isSenior
                ? 'bg-slate-900 hover:bg-slate-800'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            Check Now
          </button>
          {input && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear message"
              className="p-2.5 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>

        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          100% on-device analysis. Works offline.
        </p>
      </div>

      {/* Analysis Result */}
      {result && (
        <div
          className={`rounded-2xl border p-4 space-y-4 ${
            riskStyles[result.riskLevel].bg
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {riskStyles[result.riskLevel].icon}
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      riskStyles[result.riskLevel].badge
                    }`}
                  >
                    {result.riskLevel} Risk
                  </span>
                  <span className="text-xs font-semibold text-slate-600">
                    Score: {result.score}/100
                  </span>
                </div>
                {result.matchedCategory ? (
                  <p className="font-bold text-slate-900 mt-1">
                    Likely Category: {result.matchedCategory.name}
                  </p>
                ) : (
                  <p className="font-bold text-slate-900 mt-1">
                    No common scam patterns matched
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Highlighted Red Flags */}
          {result.matchedFlags.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">
                Detected Red Flags ({result.matchedFlags.length})
              </h3>
              <ul className="space-y-1.5">
                {result.matchedFlags.map((flag) => (
                  <li
                    key={flag.ruleId}
                    className="bg-white/80 rounded-lg p-2.5 border border-slate-200 text-sm"
                  >
                    <span className="font-semibold text-red-700">{flag.label}</span>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Matched:{' '}
                      <mark className="bg-red-100 text-red-900 px-1 rounded">
                        {flag.matchedText}
                      </mark>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommended Actions */}
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">What You Should Do</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-800">
              {result.recommendedActions.map((action, idx) => (
                <li key={idx}>{action}</li>
              ))}
            </ul>
          </div>

          {/* Low risk disclaimer */}
          <div className="bg-white/90 rounded-xl p-3 border border-slate-200 text-xs text-slate-700">
            <strong>Important:</strong> A <strong>Low</strong> result does not guarantee
            safety. Scammers constantly invent new messages. Never share OTPs, UPI PINs, or
            money with unverified callers.
          </div>
        </div>
      )}
    </div>
  );
}
