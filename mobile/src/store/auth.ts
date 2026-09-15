import { create } from "zustand";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import type { Session, User } from "@supabase/supabase-js";

export type Profile = {
  id: string;
  email: string;
  full_name?: string;
  profile_photo?: string;
  membership_status?: string;
  membership_plan?: string;
  marketplace_membership_status?: string;
  bundle_subscription?: boolean;
  role?: string;
};

type AuthState = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  init: () => () => void;
};

// Same auth boundary as the web app's fixed AuthContext: Supabase's own
// session is the only source of truth, never a locally cached flag.
export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  isLoading: true,

  init: () => {
    if (!isSupabaseConfigured) {
      set({ isLoading: false });
      return () => {};
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      set({ session, user: session?.user ?? null, isLoading: false });
      if (session?.user) await get().refreshProfile();
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ session, user: session?.user ?? null });
      if (session?.user) {
        await get().refreshProfile();
      } else {
        set({ profile: null });
      }
    });

    return () => sub.subscription.unsubscribe();
  },

  refreshProfile: async () => {
    const { user } = get();
    if (!user) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    if (data) set({ profile: data as Profile });
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  signUp: async (email, password, fullName) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, profile: null });
  },
}));
