import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { GoogleLogin } from "@react-oauth/google";
import Typewriter from "typewriter-effect";
import { ArrowLeft, Sparkles } from "lucide-react";
import { authApi } from "@/api/banking";
import { getErrorMessage } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homePathFor } from "@/lib/authPaths";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    // Role mismatch: e.g. customer bookmarking /admin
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
    <div className="relative min-h-screen bg-background">
      <div className="pointer-events-none absolute inset-0 hero-gradient" />
      <div className="pointer-events-none absolute inset-0 financial-grid-bg opacity-30" />

      <motion.header
        className="relative z-10 flex items-center gap-3 p-6 md:p-8"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link href="/" className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <BrandLogo imgClassName="h-11 w-11" textClassName="text-2xl" />
          <div className="flex flex-wrap items-center text-sm text-slate-500">
            <span className="mr-1">Your smart banking</span>
            <span className="text-brand">
              <Typewriter
                options={{
                  strings: ["companion", "vault", "gateway"],
                  autoStart: true,
                  loop: true,
                }}
              />
            </span>
          </div>
        </Link>
      </motion.header>

      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 pb-16 pt-4 lg:flex-row lg:items-stretch lg:justify-between lg:gap-12">
        <motion.div
          className="mb-10 hidden flex-1 flex-col justify-center lg:mb-0 lg:flex"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-outfit text-4xl font-semibold text-brand-navy">
            Welcome back
          </h2>
          <p className="mt-4 max-w-md text-slate-500">
            Sign in with email or Google to access accounts, transfers, loans,
            and notifications.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-slate-600">
            {[
              "JWT-secured API gateway",
              "Kafka transfer saga",
              "Real-time notifications",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brand" />
                {item}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="overflow-visible">
            <CardHeader>
              <CardTitle>Welcome Back</CardTitle>
              <p className="text-sm text-brand">Sign in to continue</p>
            </CardHeader>
            <CardContent className="space-y-5 overflow-visible">
              <form className="space-y-4" onSubmit={onSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {error && (
                  <p className="text-sm text-red-600" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Signing in…" : "Sign in"}
                </Button>
              </form>

              <div className="relative py-2 text-center text-xs text-slate-400">
                <span className="relative z-10 bg-white px-2">or</span>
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

              <div className="relative z-10 space-y-4">
                <p className="text-center text-sm text-slate-500">
                  No account?{" "}
                  <button
                    type="button"
                    className="font-medium text-brand hover:underline"
                    onClick={() => setLocation("/register")}
                  >
                    Register
                  </button>
                </p>

                <button
                  type="button"
                  onClick={() => setLocation("/")}
                  className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-premium"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to home
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
