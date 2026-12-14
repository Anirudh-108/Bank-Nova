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
    <div className="grid min-h-screen bg-background lg:grid-cols-12">
      {/* Left Brand & Security Panel */}
      <div className="bank-card-navy relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex">
            <BrandLogo variant="onDark" imgClassName="h-10 w-10" textClassName="text-2xl" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-sky-200 backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Enterprise Banking Security
          </div>
          <h1 className="font-outfit text-4xl font-semibold leading-tight tracking-tight">
            Banking built for clarity, speed, and trust.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-sky-100/75">
            Access your savings & current accounts, saga-orchestrated transfers,
            loan facilities, and our policy-grounded RAG AI Concierge.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-sky-100/90">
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
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-sky-200/70">
          <Lock className="h-3.5 w-3.5" />
          <span>256-bit TLS encrypted · Protected by BankNova API Gateway</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="relative flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:justify-end">
            <Link href="/" className="lg:hidden">
              <BrandLogo imgClassName="h-9 w-9" textClassName="text-xl" />
            </Link>
            <button
              type="button"
              onClick={() => setLocation("/")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-navy"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-elevated sm:p-8"
          >
            <div className="mb-6">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
                <Sparkles className="h-3.5 w-3.5" />
                Secure Sign In
              </p>
              <h2 className="mt-1.5 font-outfit text-2xl font-semibold text-brand-navy">
                Welcome back
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Sign in to access your BankNova accounts and AI Concierge.
              </p>
            </div>

            {isMockAuthEnabled() && (
              <div
                className="mb-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900"
                role="status"
              >
                <p className="font-semibold">Demo Mode (Mock Auth Enabled)</p>
                <div className="mt-2 space-y-1.5">
                  {MOCK_USERS.map((u) => (
                    <button
                      key={u.email}
                      type="button"
                      onClick={() => {
                        setEmail(u.email);
                        setPassword(u.password);
                      }}
                      className="flex w-full items-center justify-between rounded-lg bg-white/80 px-2.5 py-1.5 text-left font-mono text-[11px] transition hover:bg-white"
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

            <form className="space-y-4" onSubmit={onSubmit}>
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-navy"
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
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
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
              <div className="mt-5 space-y-4">
                <div className="relative text-center text-xs text-slate-400">
                  <span className="relative z-10 bg-white px-3">
                    or continue with
                  </span>
                  <div className="absolute inset-x-0 top-1/2 h-px bg-slate-200" />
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

            <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
              New to BankNova?{" "}
              <button
                type="button"
                className="font-semibold text-brand hover:text-brand-premium hover:underline"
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
