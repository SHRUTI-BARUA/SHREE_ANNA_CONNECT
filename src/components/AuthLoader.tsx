import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { Skeleton } from "@/components/ui/skeleton";

export function AuthLoader() {
  const { loading } = useAuthStore();

  if (!loading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-green-50">
      <div className="text-center">
        <div className="w-24 h-24 bg-gradient-to-r from-brand-orange to-brand-green rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
          <Loader2 className="h-16 w-16 animate-spin text-white" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gray-800">
            Initializing Shree Anna Connect...
          </h2>
          <p className="text-gray-600">
            Connecting to millets marketplace
          </p>
        </div>
        <div className="flex items-center gap-2 mt-6 text-sm text-gray-500">
          <div className="w-2 h-2 bg-brand-orange rounded-full animate-pulse" />
          Preparing your dashboard...
        </div>
      </div>
    </div>
  );
}

