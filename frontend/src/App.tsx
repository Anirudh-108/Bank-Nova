import { Route, Switch } from "wouter";
import { Navigation } from "@/components/Navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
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
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-2">
              <h1 className="font-outfit text-2xl text-brand-navy">404</h1>
              <p className="text-slate-500">Page not found</p>
            </div>
          </Route>
        </Switch>
      </div>
    </AuthProvider>
  );
}
