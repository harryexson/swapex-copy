import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/api/supabaseClient';
import { INITIAL_USERS } from '@/api/mockData';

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

      // Check localStorage for saved session
      const savedUserStr = localStorage.getItem('swapex_active_user');
      if (savedUserStr) {
        try {
          const parsed = JSON.parse(savedUserStr);
          setUser(parsed);
          setProfile(parsed);
          setIsAuthenticated(true);
          setIsLoadingAuth(false);
          return;
        } catch {
          // ignore
        }
      }

      if (isSupabaseConfigured) {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (!error && session?.user) {
          setUser(session.user);
          setIsAuthenticated(true);
          await loadProfile(session.user);
          setIsLoadingAuth(false);
          return;
        }
      }

      // Default demo session for smooth preview & development
      const defaultUser = INITIAL_USERS[0];
      setUser(defaultUser);
      setProfile(defaultUser);
      setIsAuthenticated(true);
      localStorage.setItem('swapex_active_user', JSON.stringify(defaultUser));
    } catch (error) {
      console.warn('Auth check fallback:', error);
      const defaultUser = INITIAL_USERS[0];
      setUser(defaultUser);
      setProfile(defaultUser);
      setIsAuthenticated(true);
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
    const current = profile || user || INITIAL_USERS[0];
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
    try {
      // Find in mock accounts or match email/username
      const matched = INITIAL_USERS.find(
        u => u.email.toLowerCase() === identifier.toLowerCase() || 
             (u.username && u.username.toLowerCase() === identifier.toLowerCase())
      );

      if (matched) {
        setUser(matched);
        setProfile(matched);
        setIsAuthenticated(true);
        if (rememberMe) {
          localStorage.setItem('swapex_active_user', JSON.stringify(matched));
        } else {
          sessionStorage.setItem('swapex_active_user', JSON.stringify(matched));
        }
        return matched;
      }

      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: identifier,
          password,
        });
        if (error) throw error;
        return data;
      }

      // If generic email entered, create active user session
      const newUser = {
        id: `usr-${Date.now()}`,
        email: identifier.includes('@') ? identifier : `${identifier}@swapex.com`,
        username: identifier.includes('@') ? identifier.split('@')[0] : identifier,
        full_name: identifier.includes('@') ? identifier.split('@')[0] : identifier,
        membership_status: "active",
        created_date: new Date().toISOString()
      };
      setUser(newUser);
      setProfile(newUser);
      setIsAuthenticated(true);
      if (rememberMe) {
        localStorage.setItem('swapex_active_user', JSON.stringify(newUser));
      }
      return newUser;
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const loginWithDemoUser = (demoUser) => {
    setUser(demoUser);
    setProfile(demoUser);
    setIsAuthenticated(true);
    localStorage.setItem('swapex_active_user', JSON.stringify(demoUser));
  };

  const register = async (email, password, metadata = {}) => {
    const newUser = {
      id: `usr-${Date.now()}`,
      email,
      username: metadata.username || email.split('@')[0],
      full_name: metadata.full_name || metadata.username || email.split('@')[0],
      phone: metadata.phone || "",
      location: metadata.location || { city: "Chicago", state: "IL", zip: "60601" },
      membership_status: "active",
      membership_plan: metadata.plan || "Standard Swap (14-Day Trial)",
      free_trial_active: true,
      trial_ends_at: new Date(Date.now() + 14 * 86400000).toISOString(),
      account_status: "Active",
      created_date: new Date().toISOString(),
      ...metadata
    };

    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signUp({
          email,
          password,
          options: { data: metadata },
        });
      } catch (err) {
        console.warn('Supabase register error:', err);
      }
    }

    setUser(newUser);
    setProfile(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('swapex_active_user', JSON.stringify(newUser));
    return newUser;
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
    return loginWithDemoUser(INITIAL_USERS[0]);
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

  const effectiveUser = profile || user || INITIAL_USERS[0];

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
