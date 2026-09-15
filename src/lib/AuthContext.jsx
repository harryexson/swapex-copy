import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/api/supabaseClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    checkSession();

    if (isSupabaseConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (event === 'SIGNED_IN' && session?.user) {
            setUser(session.user);
            setIsAuthenticated(true);
            await loadProfile(session.user);
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
            setProfile(null);
            setIsAuthenticated(false);
            localStorage.removeItem('swapex_active_user');
          } else if (event === 'TOKEN_REFRESHED' && session?.user) {
            setUser(session.user);
          }
          setIsLoadingAuth(false);
        }
      );

      return () => {
        subscription?.unsubscribe();
      };
    }
  }, []);

  const checkSession = async () => {
    try {
      setIsLoadingAuth(true);

      if (isSupabaseConfigured) {
        // Supabase's own session (validated JWT) is the only source of truth for auth.
        const { data: { session }, error } = await supabase.auth.getSession();
        if (!error && session?.user) {
          setUser(session.user);
          setIsAuthenticated(true);
          await loadProfile(session.user);
          setIsLoadingAuth(false);
          return;
        }
      }

      // No valid session — make sure any stale cached profile can't be mistaken for auth.
      localStorage.removeItem('swapex_active_user');
      sessionStorage.removeItem('swapex_active_user');
      setUser(null);
      setProfile(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.warn('Auth check failed:', error);
      setUser(null);
      setProfile(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const loadProfile = async (authUser) => {
    try {
      if (isSupabaseConfigured) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();

        if (data) {
          const mergedProfile = {
            ...data,
            id: authUser.id,
            email: authUser.email,
            full_name: data.full_name || authUser.user_metadata?.full_name || authUser.email,
          };
          setProfile(mergedProfile);
          localStorage.setItem('swapex_active_user', JSON.stringify(mergedProfile));
          return;
        }
      }

      const mergedProfile = {
        id: authUser.id || 'usr-default',
        email: authUser.email,
        full_name: authUser.user_metadata?.full_name || authUser.full_name || authUser.email,
        membership_status: authUser.membership_status || 'active',
      };
      setProfile(mergedProfile);
      localStorage.setItem('swapex_active_user', JSON.stringify(mergedProfile));
    } catch (error) {
      console.warn('Profile load warning:', error);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user);
    }
  };

  const updateProfile = async (updates) => {
    if (!user) throw new Error('You must be signed in to update your profile.');
    const current = profile || user;
    const updated = { ...current, ...updates, updated_at: new Date().toISOString() };
    
    if (isSupabaseConfigured && user?.id) {
      try {
        await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id);
      } catch (err) {
        console.warn('Supabase updateProfile error:', err);
      }
    }

    setProfile(updated);
    setUser(updated);
    localStorage.setItem('swapex_active_user', JSON.stringify(updated));
    return updated;
  };

  const login = async (identifier, password, rememberMe = true) => {
    setIsLoadingAuth(true);
    setAuthError(null);
    try {
      if (!isSupabaseConfigured) {
        throw new Error('Authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: identifier,
        password,
      });
      if (error) throw error;

      setUser(data.user);
      setIsAuthenticated(true);
      await loadProfile(data.user);
      return data;
    } catch (error) {
      setAuthError(error.message || 'Failed to sign in.');
      throw error;
    } finally {
      setIsLoadingAuth(false);
    }
  };

  // Dev-only convenience for local preview builds. Never reachable in production
  // (import.meta.env.DEV is stripped/false in a production Vite build), and it
  // never bypasses the real Supabase session — it only exists so screens can be
  // clicked through without a seeded Supabase user while developing locally.
  const loginWithDemoUser = (demoUser) => {
    if (!import.meta.env.DEV) return;
    setUser(demoUser);
    setProfile(demoUser);
    setIsAuthenticated(true);
    sessionStorage.setItem('swapex_active_user', JSON.stringify(demoUser));
  };

  const register = async (email, password, metadata = {}) => {
    if (!isSupabaseConfigured) {
      throw new Error('Authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
    if (error) throw error;

    if (data.user) {
      setUser(data.user);
      setIsAuthenticated(Boolean(data.session));
      await loadProfile(data.user);
    }
    return data;
  };

  const loginWithGoogle = async () => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/Dashboard`,
        },
      });
      if (error) throw error;
      return data;
    }
    throw new Error('Authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    localStorage.removeItem('swapex_active_user');
    sessionStorage.removeItem('swapex_active_user');
    setUser(null);
    setProfile(null);
    setIsAuthenticated(false);
  };

  const resetPassword = async (email) => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/ResetPassword`,
        });
      } catch {
        // ignore
      }
    }
    return { success: true, message: `Reset token sent to ${email}` };
  };

  const updatePassword = async (newPassword) => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.updateUser({ password: newPassword });
      } catch (err) {
        console.warn('Supabase updatePassword error:', err);
      }
    }
    return { success: true };
  };

  const navigateToLogin = () => {
    window.location.href = '/Login';
  };

  const effectiveUser = isAuthenticated ? (profile || user) : null;

  return (
    <AuthContext.Provider value={{
      user: effectiveUser,
      authUser: user,
      profile: effectiveUser,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings: false,
      authError,
      appPublicSettings: null,
      login,
      loginWithDemoUser,
      register,
      loginWithGoogle,
      logout,
      resetPassword,
      updatePassword,
      updateProfile,
      refreshProfile,
      navigateToLogin,
      checkAppState: checkSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
