import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  id: string;
  user_id: string;
  name: string | null;
  avatar_url: string | null;
  role: "customer" | "venue_owner" | "service_owner" | "admin";
  phone: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  getUserRole: () => Promise<string>;
  updateMobile: (mobile: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const getUserRole = async (): Promise<string> => {
    if (!user) return "customer";
    try {
      const { data: listings } = await supabase
        .from("listings")
        .select("id, type")
        .eq("owner_id", user.id)
        .eq("status", "published")
        .limit(1);

      if (listings && listings.length > 0) {
        return listings[0].type === "venue" ? "venue_owner" : "service_owner";
      }

      return profile?.role || "customer";
    } catch (error) {
      console.error("Error determining user role:", error);
      return profile?.role || "customer";
    }
  };

  // ✅ Fix: move updateMobile inside the provider
  const updateMobile = async (mobile: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ phone: mobile })
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;

      // Update local state
      setProfile(prev => prev ? { ...prev, phone: mobile } : prev);
      return true;
    } catch (err) {
      console.error("Failed to update mobile:", err);
      return false;
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          setTimeout(async () => {
            const { data: profileData } = await supabase
              .from("profiles")
              .select("*")
              .eq("user_id", session.user.id)
              .single();

            if (profileData) {
              const actualRole = await getUserRole();
              if (actualRole !== profileData.role && (actualRole === "venue_owner" || actualRole === "service_owner")) {
                await supabase
                  .from("profiles")
                  .update({ role: actualRole })
                  .eq("user_id", session.user.id);

                setProfile({ ...profileData, role: actualRole as any });
              } else {
                setProfile(profileData);
              }
            }
          }, 0);
        } else {
          setProfile(null);
        }

        setLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = {
    user,
    session,
    profile,
    loading,
    getUserRole,
    updateMobile, // ✅ expose updateMobile in context
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
