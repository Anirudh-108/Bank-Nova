import { Suspense, lazy } from "react";
import { MotionConfig } from "framer-motion";
import { Link, Route, Switch } from "wouter";
import { ArrowLeft, Compass } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { AuthProvider } from "@/context/AuthContext";
import AboutPage from "@/pages/About";
import LandingPage from "@/pages/Landing";
import LoginPage from "@/pages/Login";
import RegisterPage from "@/pages/Register";

const AdminDashboardPage = lazy(() => import("@/pages/AdminDashboard"));
const AssistantPage = lazy(() => import("@/pages/Assistant"));
const DashboardPage = lazy(() => import("@/pages/Dashboard"));
const OAuthCallbackPage = lazy(() => import("@/pages/OAuthCallback"));

function PageFallback() {
  return (
    <div
      className="apple-bg-workspace min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Page header skeleton */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2.5">
            <div className="skeleton-shimmer h-3 w-24 rounded-full" />
            <div className="skeleton-shimmer h-8 w-64 rounded-xl" />
            <div className="skeleton-shimmer h-4 w-80 max-w-full rounded-lg" />
          </div>
          <div className="skeleton-shimmer h-10 w-36 rounded-full" />
        </div>

        {/* Summary metric cards skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-black/[0.06] bg-white/90 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="skeleton-shimmer h-3.5 w-28 rounded-full" />
                <div className="skeleton-shimmer h-8 w-8 rounded-xl" />
              </div>
              <div className="skeleton-shimmer mt-4 h-7 w-36 rounded-lg" />
              <div className="skeleton-shimmer mt-3 h-3 w-24 rounded-full" />
            </div>
          ))}
        </div>

        {/* Main content + side panel skeleton */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-2xl border border-black/[0.06] bg-white/90 p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-5 w-44 rounded-lg" />
              <div className="skeleton-shimmer h-4 w-20 rounded-full" />
            </div>
            <div className="space-y-3 pt-2">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between rounded-xl border border-black/[0.04] p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="skeleton-shimmer h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <div className="skeleton-shimmer h-3.5 w-36 rounded-full" />
                      <div className="skeleton-shimmer h-3 w-24 rounded-full" />
                    </div>
                  </div>
                  <div className="skeleton-shimmer h-4 w-20 rounded-full" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-black/[0.06] bg-white/90 p-6 shadow-sm">
            <div className="skeleton-shimmer h-5 w-32 rounded-lg" />
            <div className="skeleton-shimmer h-32 w-full rounded-xl" />
            <div className="space-y-2.5 pt-1">
              <div className="skeleton-shimmer h-3.5 w-full rounded-full" />
              <div className="skeleton-shimmer h-3.5 w-4/5 rounded-full" />
              <div className="skeleton-shimmer h-10 w-full rounded-xl pt-2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Navigation />
          <Switch>
            <Route path="/" component={LandingPage} />
            <Route path="/about" component={AboutPage} />
            <Route path="/login" component={LoginPage} />
            <Route path="/register" component={RegisterPage} />
            <Route path="/oauth/callback">
              <Suspense fallback={<PageFallback />}>
                <OAuthCallbackPage />
              </Suspense>
            </Route>
            <Route path="/dashboard">
              <ProtectedRoute roles={["CUSTOMER"]}>
                <Suspense fallback={<PageFallback />}>
                  <DashboardPage />
                </Suspense>
              </ProtectedRoute>
            </Route>
            <Route path="/assistant">
              <ProtectedRoute>
                <Suspense fallback={<PageFallback />}>
                  <AssistantPage />
                </Suspense>
              </ProtectedRoute>
            </Route>
            <Route path="/chat">
              <ProtectedRoute>
                <Suspense fallback={<PageFallback />}>
                  <AssistantPage />
                </Suspense>
              </ProtectedRoute>
            </Route>
            <Route path="/admin">
              <ProtectedRoute roles={["ADMIN"]}>
                <Suspense fallback={<PageFallback />}>
                  <AdminDashboardPage />
                </Suspense>
              </ProtectedRoute>
            </Route>
            <Route>
              <div className="apple-bg-workspace flex min-h-[72vh] flex-col items-center justify-center px-4 text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-black/[0.06] bg-white text-[#0071E3] shadow-elevated">
                  <Compass className="h-7 w-7" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0071E3]">
                  Error 404
                </p>
                <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.03em] text-[#1D1D1F]">
                  Page not found.
                </h1>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#6E6E73]">
                  The page you’re looking for doesn’t exist or may have been
                  moved.
                </p>
                <Link href="/" className="mt-7">
                  <Button size="lg">
                    <ArrowLeft className="h-4 w-4" />
                    Return to BankNova
                  </Button>
                </Link>
              </div>
            </Route>
          </Switch>
        </div>
      </AuthProvider>
    </MotionConfig>
  );
}
