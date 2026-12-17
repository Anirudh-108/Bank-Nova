import { MotionConfig } from "framer-motion";
import { Link, Route, Switch } from "wouter";
import { ArrowLeft, Compass } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { AuthProvider } from "@/context/AuthContext";
import AboutPage from "@/pages/About";
import AdminDashboardPage from "@/pages/AdminDashboard";
import AssistantPage from "@/pages/Assistant";
import DashboardPage from "@/pages/Dashboard";
import LandingPage from "@/pages/Landing";
import LoginPage from "@/pages/Login";
import OAuthCallbackPage from "@/pages/OAuthCallback";
import RegisterPage from "@/pages/Register";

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
            <Route path="/oauth/callback" component={OAuthCallbackPage} />
            <Route path="/dashboard">
              <ProtectedRoute roles={["CUSTOMER"]}>
                <DashboardPage />
              </ProtectedRoute>
            </Route>
            <Route path="/assistant">
              <ProtectedRoute>
                <AssistantPage />
              </ProtectedRoute>
            </Route>
            <Route path="/chat">
              <ProtectedRoute>
                <AssistantPage />
              </ProtectedRoute>
            </Route>
            <Route path="/admin">
              <ProtectedRoute roles={["ADMIN"]}>
                <AdminDashboardPage />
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
