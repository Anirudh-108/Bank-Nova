import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { getErrorMessage, tokenStore } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { captureOAuthTokensFromUrl, homePathFor } from "@/lib/authPaths";
import { Loader2 } from "lucide-react";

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
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-zinc-400">
      {error ? (
        <p className="text-red-400" role="alert">
          {error}
        </p>
      ) : (
        <>
          <Loader2 className="h-6 w-6 animate-spin text-[#FF5A48]" />
          <p>Completing Google sign-in…</p>
        </>
      )}
    </div>
  );
}
