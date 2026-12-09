import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AudienceMode } from '../types/scam';

export interface UserProfile {
  id: string;
  displayName: string;
  preferredMode: AudienceMode;
}

interface AuthResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  isConfigured: boolean;
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
    preferredMode: AudienceMode
  ) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  updateProfile: (updates: {
    displayName?: string;
    preferredMode?: AudienceMode;
  }) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const fetchProfile = useCallback(async (userId: string): Promise<UserProfile | null> => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, display_name, preferred_mode')
        .eq('id', userId)
        .maybeSingle();

      if (error || !data) return null;

      const loaded: UserProfile = {
        id: data.id,
        displayName: data.display_name ?? '',
        preferredMode: data.preferred_mode === 'senior' ? 'senior' : 'student',
      };
      setProfile(loaded);
      return loaded;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session?.user) {
          void fetchProfile(data.session.user.id);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        void fetchProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Cloud account is unavailable in offline/guest mode.' };
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { error: error.message };
      return { error: null };
    } catch {
      return { error: 'Network error while signing in. Please try again.' };
    }
  }, []);

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      displayName: string,
      preferredMode: AudienceMode
    ): Promise<AuthResult> => {
      if (!supabase) return { error: 'Cloud account is unavailable in offline/guest mode.' };
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/profile`,
            data: {
              display_name: displayName.trim(),
              preferred_mode: preferredMode,
            },
          },
        });
        if (error) return { error: error.message };
        const needsEmailConfirmation = !data.session;
        return { error: null, needsEmailConfirmation };
      } catch {
        return { error: 'Network error while creating account. Please try again.' };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignore network errors during sign-out
      }
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (updates: { displayName?: string; preferredMode?: AudienceMode }) => {
      if (!supabase || !user) {
        return { error: 'You must be signed in to update your profile.' };
      }
      try {
        const payload = {
          id: user.id,
          display_name:
            updates.displayName !== undefined
              ? updates.displayName.trim()
              : profile?.displayName ?? '',
          preferred_mode: updates.preferredMode ?? profile?.preferredMode ?? 'student',
          updated_at: new Date().toISOString(),
        };

        const { error } = await supabase
          .from('profiles')
          .upsert(payload, { onConflict: 'id' });

        if (error) return { error: error.message };

        setProfile({
          id: user.id,
          displayName: payload.display_name,
          preferredMode: payload.preferred_mode,
        });
        return { error: null };
      } catch {
        return { error: 'Unable to update profile while offline.' };
      }
    },
    [user, profile]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return null;
    return fetchProfile(user.id);
  }, [user, fetchProfile]);

  return (
    <AuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        user,
        session,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
