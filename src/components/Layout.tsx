import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ShieldCheck, GraduationCap, Users, SearchCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { mode, setMode } = useApp();
  const isSenior = mode === 'senior';

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isSenior ? 'bg-amber-50/40 text-slate-950' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Top Header with Mode Toggle */}
      <header
        className={`sticky top-0 z-30 border-b px-4 py-3 ${
          isSenior
            ? 'bg-slate-900 text-white border-slate-800'
            : 'bg-white/95 backdrop-blur border-slate-200'
        }`}
      >
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className={`p-1.5 rounded-lg ${
                isSenior ? 'bg-amber-400 text-slate-950' : 'bg-indigo-600 text-white'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold leading-tight text-base">Cyber Raksha</h1>
              <p
                className={`text-xs ${
                  isSenior ? 'text-amber-200' : 'text-slate-500'
                }`}
              >
                Digital Fraud Awareness
              </p>
            </div>
          </div>

          {/* Student / Senior Mode Toggle */}
          <div
            role="group"
            aria-label="Select audience mode"
            className={`inline-flex rounded-full p-1 border ${
              isSenior
                ? 'bg-slate-800 border-slate-700'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={() => setMode('student')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'student'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isSenior
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              Student
            </button>
            <button
              type="button"
              onClick={() => setMode('senior')}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'senior'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Senior
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-xl mx-auto px-4 pt-4 pb-24">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav
        aria-label="Primary navigation"
        className={`fixed bottom-0 inset-x-0 z-30 border-t ${
          isSenior
            ? 'bg-slate-900 border-slate-800 text-slate-200'
            : 'bg-white/95 backdrop-blur border-slate-200 text-slate-600'
        }`}
      >
        <div className="max-w-xl mx-auto grid grid-cols-3">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-semibold transition-colors ${
                isActive
                  ? isSenior
                    ? 'text-amber-400'
                    : 'text-indigo-600'
                  : isSenior
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`
            }
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/practice"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-semibold transition-colors ${
                isActive
                  ? isSenior
                    ? 'text-amber-400'
                    : 'text-indigo-600'
                  : isSenior
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`
            }
          >
            <GraduationCap className="w-5 h-5" />
            <span>Practice</span>
          </NavLink>

          <NavLink
            to="/check"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-semibold transition-colors ${
                isActive
                  ? isSenior
                    ? 'text-amber-400'
                    : 'text-indigo-600'
                  : isSenior
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`
            }
          >
            <SearchCheck className="w-5 h-5" />
            <span>Check</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
