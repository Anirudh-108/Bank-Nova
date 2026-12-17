import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { APPLE_EASE } from "@/lib/animations";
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
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: APPLE_EASE }}
        className="flex min-h-[65vh] flex-col items-center justify-center gap-4 text-[#6E6E73]"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-black/[0.06] bg-white text-[#0071E3] shadow-elevated">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium tracking-[-0.01em] text-[#1D1D1F]">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Verifying secure session…
        </div>
      </motion.div>
    );
  }

  if (!user) return null;
  if (roles && !roles.includes(user.role)) return null;
  return <>{children}</>;
}
