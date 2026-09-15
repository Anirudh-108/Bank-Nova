import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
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
      <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
        Loading session…
      </div>
    );
  }

  if (!user) return null;
  if (roles && !roles.includes(user.role)) return null;
  return <>{children}</>;
}
