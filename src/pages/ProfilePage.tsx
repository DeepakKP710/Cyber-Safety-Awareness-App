import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCircle2,
  LogIn,
  UserPlus,
  LogOut,
  CheckCircle2,
  AlertCircle,
  CloudOff,
  Cloud,
  RefreshCw,
  Save,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export function ProfilePage() {
  const { isConfigured, user, profile, loading, signIn, signUp, signOut, updateProfile } =
    useAuth();
  const { mode, setMode, syncStatus } = useApp();
  const navigate = useNavigate();
  const isSenior = mode === 'senior';

  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editName, setEditName] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName);
    }
  }, [profile]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    if (authTab === 'login') {
      const res = await signIn(email, password);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setPassword('');
        setSubmitting(false);
        navigate('/');
        return;
      }
    } else {
      const res = await signUp(email, password, displayName, mode);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.needsEmailConfirmation) {
        setSuccessMsg(
          'Account created! Please check your email inbox and click the confirmation link before logging in.'
        );
        setPassword('');
      } else {
        setPassword('');
        setSubmitting(false);
        navigate('/');
        return;
      }
    }
    setSubmitting(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSavingProfile(true);
    const res = await updateProfile({ displayName: editName, preferredMode: mode });
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setSuccessMsg('Saved');
    }
    setSavingProfile(false);
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    await signOut();
    navigate('/');
  };

  if (!isConfigured) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Account &amp; Sync</h2>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <CloudOff className="w-5 h-5 text-slate-500" />
            <span>Running in Guest Mode</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Cloud sync and community reporting are currently unavailable because Supabase
            environment variables are not configured. All learning tools, Practice
            scenarios, and the Check analyzer continue to work offline on your device.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Checking account status...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="space-y-1">
        <h2 className="text-xl font-bold">
          {user ? 'Your Profile & Sync' : 'Sign In for Cloud Sync'}
        </h2>
        <p className={`text-sm ${isSenior ? 'text-slate-800' : 'text-slate-600'}`}>
          {user
            ? 'Your safety progress backs up to your account and syncs across devices.'
            : 'Optional: sign in to save your score across devices and submit community scam reports. The app works fully without an account.'}
        </p>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-300 p-3.5 text-sm text-red-900 flex items-start gap-2"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 text-sm text-emerald-900 flex items-start gap-2"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {!user ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
          {/* Login / Sign Up Switch */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 px-3 rounded-lg font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                authTab === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-4 h-4" /> Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 px-3 rounded-lg font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                authTab === 'signup'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authTab === 'signup' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-name"
                  className="block font-bold text-sm text-slate-800"
                >
                  Display Name (optional)
                </label>
                <input
                  id="signup-name"
                  type="text"
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Aarav or Ramesh Ji"
                  className={`w-full rounded-xl border-2 border-slate-300 px-3.5 py-3 focus:outline-none focus:border-indigo-600 ${
                    isSenior ? 'text-lg' : 'text-base'
                  }`}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block font-bold text-sm text-slate-800"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-full rounded-xl border-2 border-slate-300 px-3.5 py-3 focus:outline-none focus:border-indigo-600 ${
                  isSenior ? 'text-lg' : 'text-base'
                }`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block font-bold text-sm text-slate-800"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                autoComplete={
                  authTab === 'login' ? 'current-password' : 'new-password'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className={`w-full rounded-xl border-2 border-slate-300 px-3.5 py-3 focus:outline-none focus:border-indigo-600 ${
                  isSenior ? 'text-lg' : 'text-base'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-white text-base cursor-pointer disabled:opacity-50 ${
                isSenior
                  ? 'bg-slate-900 hover:bg-slate-800'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {submitting
                ? 'Please wait...'
                : authTab === 'login'
                ? 'Log In'
                : 'Create Account'}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`p-2.5 rounded-full shrink-0 ${
                    isSenior
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-indigo-100 text-indigo-700'
                  }`}
                >
                  <UserCircle2 className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">
                    {profile?.displayName || 'Cyber Raksha Member'}
                  </div>
                  <div className="text-xs text-slate-600 truncate">{user.email}</div>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-100 text-emerald-800'
                    : syncStatus === 'syncing'
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {syncStatus === 'syncing' ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : syncStatus === 'synced' ? (
                  <Cloud className="w-3.5 h-3.5" />
                ) : (
                  <CloudOff className="w-3.5 h-3.5" />
                )}
                {syncStatus === 'syncing'
                  ? 'Syncing'
                  : syncStatus === 'synced'
                  ? 'Synced'
                  : 'Pending Sync'}
              </span>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block font-bold text-sm text-slate-800"
                >
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  maxLength={80}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                  className={`w-full rounded-xl border-2 border-slate-300 px-3.5 py-3 focus:outline-none focus:border-indigo-600 ${
                    isSenior ? 'text-lg' : 'text-base'
                  }`}
                />
              </div>

              <div className="space-y-1.5">
                <span className="block font-bold text-sm text-slate-800">
                  Preferred Mode
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('student')}
                    className={`py-3 px-3 rounded-xl border-2 font-bold text-sm cursor-pointer ${
                      mode === 'student'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    Student Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('senior')}
                    className={`py-3 px-3 rounded-xl border-2 font-bold text-sm cursor-pointer ${
                      mode === 'senior'
                        ? 'border-amber-500 bg-amber-50 text-slate-950'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    Senior Mode
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className={`w-full py-3 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                  isSenior
                    ? 'bg-slate-900 hover:bg-slate-800'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <p className="text-xs text-slate-600">
              Logging out clears this device&apos;s local progress. Your saved progress
              remains safe in your cloud account when you log back in.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full py-3 px-4 rounded-xl border-2 border-red-300 bg-red-50 hover:bg-red-100 text-red-800 font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Log Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
