import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { GoogleLogin } from "@react-oauth/google";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { authApi } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APPLE_EASE } from "@/lib/animations";
import { homePathFor } from "@/lib/authPaths";
import { isMockAuthEnabled, MOCK_USERS } from "@/lib/mockAuth";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      setLocation(homePathFor(user));
    }
  }, [authLoading, user, setLocation]);

  async function afterAuth() {
    const profile = await refreshProfile();
    if (!profile) {
      throw new Error("Login succeeded but session could not be established");
    }
    const redirect = localStorage.getItem("redirectAfterLogin");
    localStorage.removeItem("redirectAfterLogin");
    const fallback = homePathFor(profile);
    const safeRedirect =
      redirect &&
      redirect !== "/login" &&
      redirect !== "/register" &&
      redirect !== "/oauth/callback"
        ? redirect
        : fallback;
    if (
      (safeRedirect.startsWith("/admin") && profile.role !== "ADMIN") ||
      (safeRedirect.startsWith("/dashboard") && profile.role === "ADMIN")
    ) {
      setLocation(fallback);
      return;
    }
    setLocation(safeRedirect);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      if (!res.success) throw new Error(res.message);
      await afterAuth();
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  }

  async function onGoogle(credential?: string) {
    if (!credential) {
      setError("Google did not return a credential");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await authApi.google(credential);
      if (!res.success) throw new Error(res.message);
      await afterAuth();
    } catch (err) {
      setError(getErrorMessage(err, "Google sign-in failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hero-gradient grid min-h-screen lg:h-screen lg:grid-cols-12 lg:overflow-hidden">
      {/* Left Obsidian Showcase Panel */}
      <div className="apple-bg-dark relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#0071E3]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex">
            <BrandLogo
              variant="onDark"
              imgClassName="h-9 w-9"
              textClassName="text-xl"
            />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: APPLE_EASE }}
          className="relative z-10 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xl">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Enterprise Banking Security
          </div>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-[-0.035em]">
            Banking built for clarity, speed, and trust.
          </h1>
          <p className="max-w-md text-[15px] leading-relaxed text-white/65">
            Access your savings &amp; current accounts, saga-orchestrated
            transfers, loan facilities, and our policy-grounded RAG AI
            Concierge.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-white/85">
            {[
              "JWT & Google OAuth 2.0 session protection",
              "Kafka-backed atomic money movement",
              "Policy-cited RAG AI Banking Concierge",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/50">
          <Lock className="h-3.5 w-3.5" />
          <span>256-bit TLS encrypted · Protected by BankNova API Gateway</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="relative flex flex-col justify-center px-4 py-5 sm:px-8 lg:col-span-7 lg:py-6">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-4 flex items-center justify-between lg:justify-end">
            <Link href="/" className="lg:hidden">
              <BrandLogo imgClassName="h-8 w-8" textClassName="text-lg" />
            </Link>
            <button
              type="button"
              onClick={() => setLocation("/")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E6E73] transition hover:text-[#1D1D1F]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: APPLE_EASE }}
            className="rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-elevated sm:p-7"
          >
            <div className="mb-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0071E3]">
                <Sparkles className="h-3.5 w-3.5" />
                Secure Sign In
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.03em] text-[#1D1D1F] sm:text-[28px]">
                Welcome back.
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                Sign in to access your BankNova accounts and AI Concierge.
              </p>
            </div>

            {isMockAuthEnabled() && (
              <div
                className="mb-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-900"
                role="status"
              >
                <p className="font-semibold">Demo Mode (Mock Auth Enabled)</p>
                <div className="mt-1.5 space-y-1.5">
                  {MOCK_USERS.map((u) => (
                    <button
                      key={u.email}
                      type="button"
                      onClick={() => {
                        setEmail(u.email);
                        setPassword(u.password);
                      }}
                      className="flex w-full items-center justify-between rounded-xl bg-white/85 px-3 py-1.5 text-left font-mono text-[11px] transition hover:bg-white"
                    >
                      <span>{u.email}</span>
                      <span className="font-sans font-semibold text-amber-700">
                        Fill ({u.profile.role})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form className="space-y-3" onSubmit={onSubmit}>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#86868B] transition hover:text-[#1D1D1F]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className="rounded-2xl border border-rose-500/20 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="mt-1 w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  "Sign in to BankNova"
                )}
              </Button>
            </form>

            {!isMockAuthEnabled() && (
              <div className="mt-6 space-y-4">
                <div className="relative text-center text-xs text-[#86868B]">
                  <span className="relative z-10 bg-white px-3">
                    or continue with
                  </span>
                  <div className="absolute inset-x-0 top-1/2 h-px bg-black/[0.08]" />
                </div>

                {/* Keep Google iframe clipped so it cannot steal clicks from links below */}
                <div className="relative z-0 mx-auto flex h-[44px] w-full max-w-[320px] flex-col items-center overflow-hidden">
                  <GoogleLogin
                    onSuccess={(res) => void onGoogle(res.credential)}
                    onError={() =>
                      setError(
                        "Google sign-in failed. Check VITE_GOOGLE_CLIENT_ID and that http://localhost:5173 is an Authorized JavaScript origin.",
                      )
                    }
                    theme="outline"
                    size="large"
                    shape="pill"
                    text="signin_with"
                    width={320}
                    useOneTap={false}
                    locale="en"
                  />
                </div>
                {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                  <p className="text-center text-xs text-amber-600">
                    Set VITE_GOOGLE_CLIENT_ID in frontend/.env and restart{" "}
                    <code>npm run dev</code>.
                  </p>
                )}
              </div>
            )}

            <p className="mt-5 border-t border-black/[0.06] pt-4 text-center text-sm text-[#6E6E73]">
              New to BankNova?{" "}
              <button
                type="button"
                className="font-medium text-[#0071E3] hover:underline"
                onClick={() => setLocation("/register")}
              >
                Open an account
              </button>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
