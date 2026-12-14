import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { homePathFor } from "@/lib/authPaths";

export function ProtectedRoute({
  children,
  roles,
}: {
  children: ReactNode;
  /** If set, user must have one of these roles. */
  roles?: string[];
}) {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      localStorage.setItem("redirectAfterLogin", window.location.pathname);
      setLocation("/login");
      return;
    }
    if (roles && !roles.includes(user.role)) {
      setLocation(homePathFor(user));
    }
  }, [loading, user, roles, setLocation]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-500">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-xs">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <div className="flex items-center gap-1.5 text-sm font-medium text-brand-navy">
          <ShieldCheck className="h-4 w-4 text-brand-green" />
          Verifying secure session…
        </div>
      </div>
    );
  }

  if (!user) return null;
  if (roles && !roles.includes(user.role)) return null;
  return <>{children}</>;
}
