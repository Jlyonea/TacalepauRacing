import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getProfile } from '../api/profiles';
import type { Profile } from '../api/types';
import { supabase } from '../lib/supabase';

export interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  /** True while the session or the profile of the signed-in user is being loaded. */
  loading: boolean;
  /** True after the user opened a password recovery link. */
  passwordRecovery: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(Boolean(supabase));
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const userId = session?.user.id ?? null;

  useEffect(() => {
	if (!supabase) {
	  return;
	}

	let active = true;
	supabase.auth.getSession().then(({ data }) => {
	  if (active) {
		setSession(data.session);
		setSessionLoading(false);
	  }
	});

	const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
	  setSession(nextSession);
	  if (event === 'PASSWORD_RECOVERY') {
		setPasswordRecovery(true);
	  }
	  if (event === 'SIGNED_OUT') {
		setPasswordRecovery(false);
	  }
	});

	return () => {
	  active = false;
	  data.subscription.unsubscribe();
	};
  }, []);

  const loadProfile = useCallback(async (id: string | null) => {
	let next: Profile | null = null;
	if (id) {
	  try {
		next = await getProfile(id);
	  } catch {
		next = null;
	  }
	}
	setProfile(next);
	setProfileUserId(id);
  }, []);

  // Reloads only when the user changes, so token refreshes do not remount protected pages.
  useEffect(() => {
	void loadProfile(userId);
  }, [userId, loadProfile]);

  const refreshProfile = useCallback(() => loadProfile(userId), [loadProfile, userId]);

  const signOut = useCallback(async () => {
	await supabase?.auth.signOut();
	setSession(null);
  }, []);

  const loading = sessionLoading || profileUserId !== userId;

  const value = useMemo<AuthContextValue>(
	() => ({
	  session,
	  profile: loading ? null : profile,
	  isAdmin: !loading && profile?.role === 'admin',
	  loading,
	  passwordRecovery,
	  refreshProfile,
	  signOut,
	}),
	[session, profile, loading, passwordRecovery, refreshProfile, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
	throw new Error('useAuth must be used inside AuthProvider.');
  }
  return context;
}
