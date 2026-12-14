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
            <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Compass className="h-7 w-7" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-widest text-brand">
                Error 404
              </p>
              <h1 className="mt-2 font-outfit text-3xl font-semibold text-brand-navy">
                Page not found
              </h1>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                The page you’re looking for doesn’t exist or may have been moved.
              </p>
              <Link href="/" className="mt-6">
                <Button>
                  <ArrowLeft className="h-4 w-4" />
                  Return to BankNova
                </Button>
              </Link>
            </div>
          </Route>
        </Switch>
      </div>
    </AuthProvider>
  );
}
