import { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppSidebar } from "./AppSidebar";
import { ProtectedRoute } from "./ProtectedRoute";
import { useAuthStore } from "@/stores/authStore";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";
import { ChatBot } from "@/components/ai/ChatBot";

interface AppLayoutProps {
  children: ReactNode;
}

type ProfileRole = "farmer" | "buyer" | "consumer";

export function AppLayout({ children }: AppLayoutProps) {
  const { user } = useAuthStore();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["layout-profile", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      // PGRST116 = "row not found" (abhi profile nahi bani)
      if (error && error.code !== "PGRST116") {
        console.error("Error loading layout profile:", error);
      }

      return data; // ho sakta hai null ho
    },
  });

  // Jab tak profile load ho rahi hai
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-orange" />
      </div>
    );
  }

  // ⚠️ Agar profile hi nahi hai:
  //    - SIDEBAR MAT DIKHANA
  //    - sirf children (Dashboard) ko full screen pe dikhao
  if (!profile) {
    return (
      <ProtectedRoute>
        <main className="min-h-screen w-full">{children}</main>
        <ChatBot />
      </ProtectedRoute>
    );
  }

  // ✅ Profile hai → sidebar + role-based menu
  const role: ProfileRole | null =
    profile.profile_type === "farmer" ||
      profile.profile_type === "buyer" ||
      profile.profile_type === "consumer"
      ? profile.profile_type
      : null;

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full">
        {/* yahan profile bhi pass kar rahe */}
        <AppSidebar profileType={role} profile={profile} />
        <main className="flex-1">{children}</main>
      </div>
      <ChatBot />
    </ProtectedRoute>
  );
}
