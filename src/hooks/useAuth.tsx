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
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  getUserRole: async () => "customer",
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const getUserRole = async (): Promise<string> => {
    if (!user) return "customer";
    
    try {
      // Check if user has published listings to determine their role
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

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Fetch user profile
          setTimeout(async () => {
            const { data: profileData } = await supabase
              .from("profiles")
              .select("*")
              .eq("user_id", session.user.id)
              .single();
            
            // Update profile role based on actual listings if they have published ones
            if (profileData) {
              const actualRole = await getUserRole();
              if (actualRole !== profileData.role && (actualRole === "venue_owner" || actualRole === "service_owner")) {
                // Update profile role in database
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

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, getUserRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};