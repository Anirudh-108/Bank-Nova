import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Loader2, ShieldCheck } from "lucide-react";
import { getErrorMessage, tokenStore } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { APPLE_EASE } from "@/lib/animations";
import { captureOAuthTokensFromUrl, homePathFor } from "@/lib/authPaths";

export default function OAuthCallbackPage() {
  const [, setLocation] = useLocation();
  const { refreshProfile } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const captured = captureOAuthTokensFromUrl();
        if (!captured && !tokenStore.getAccess()) {
          throw new Error("No OAuth tokens in callback URL");
        }
        const profile = await refreshProfile();
        if (cancelled) return;
        if (!profile) throw new Error("Could not load profile after OAuth");
        setLocation(homePathFor(profile));
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, "OAuth callback failed"));
          setTimeout(() => setLocation("/login"), 2000);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshProfile, setLocation]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: APPLE_EASE }}
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F5F5F7] px-4 text-center text-[#6E6E73]"
    >
      {error ? (
        <div
          className="max-w-md rounded-2xl border border-rose-500/20 bg-white px-6 py-5 text-sm font-medium text-rose-700 shadow-card"
          role="alert"
        >
          {error}
        </div>
      ) : (
        <>
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-black/[0.06] bg-white text-[#0071E3] shadow-elevated">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-[#1D1D1F]">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Completing Google sign-in…
          </div>
        </>
      )}
    </motion.div>
  );
}
