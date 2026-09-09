import { Route, Switch } from "wouter";
import { Navigation } from "@/components/Navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuthProvider } from "@/context/AuthContext";
import AdminDashboardPage from "@/pages/AdminDashboard";
import DashboardPage from "@/pages/Dashboard";
import LandingPage from "@/pages/Landing";
import LoginPage from "@/pages/Login";
import OAuthCallbackPage from "@/pages/OAuthCallback";
import RegisterPage from "@/pages/Register";

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-black text-foreground">
        <Navigation />
        <Switch>
          <Route path="/" component={LandingPage} />
          <Route path="/login" component={LoginPage} />
          <Route path="/register" component={RegisterPage} />
          <Route path="/oauth/callback" component={OAuthCallbackPage} />
          <Route path="/dashboard">
            <ProtectedRoute roles={["CUSTOMER"]}>
              <DashboardPage />
            </ProtectedRoute>
          </Route>
          <Route path="/admin">
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          </Route>
          <Route>
            <div className="flex min-h-[50vh] flex-col items-center justify-center gap-2">
              <h1 className="font-outfit text-2xl text-white">404</h1>
              <p className="text-zinc-400">Page not found</p>
            </div>
          </Route>
        </Switch>
      </div>
    </AuthProvider>
  );
}
