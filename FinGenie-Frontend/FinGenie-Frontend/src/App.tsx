import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import {
  useState,
  createContext,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { flushSync } from "react-dom";
import Landing from "./pages/landing";
import Dashboard from "./pages/dashboard";
import NewDashboard from "./pages/new-dashboard";
import Chat from "./pages/chat";
import About from "./pages/about";
import Navigation from "./components/navigation";
import Login from "./pages/login";
import { Insights, Portfolio, Settings } from "./components/dashboard";
import authService from "./services/auth.service";
import SessionExpiredModal from "./components/auth/SessionExpiredModal";

// Define the user info type
interface UserInfo {
  name: string;
  email: string;
  picture: string;
  token: string;
}

interface AppContextType {
  sessionId: string | null;
  setSessionId: (id: string) => void;
  currentSection: string;
  setCurrentSection: (section: string) => void;
  // User information
  user: UserInfo | null;
  setUser: (user: UserInfo | null) => void;
  // Additional debugging info
  _debugInfo?: {
    contextRenderCount: number;
    lastSessionIdUpdate: number;
  };
}

const AppContext = createContext<AppContextType>({
  sessionId: null,
  setSessionId: () => {},
  currentSection: "landing",
  setCurrentSection: () => {},
  user: null,
  setUser: () => {},
});

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
};

// Import NotFound and ProtectedRoute components
import NotFound from "./pages/not-found";
import ProtectedRoute from "./components/protected-route";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/about" component={About} />
      <Route path="/login" component={Login} />
      
      {/* Protected routes - require authentication */}
      <Route path="/user-dashboard">
        <ProtectedRoute>
          <NewDashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/chat">
        <ProtectedRoute>
          <Chat />
        </ProtectedRoute>
      </Route>
      
      <Route path="/settings">
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      </Route>
      
      <Route path="/portfolio">
        <ProtectedRoute>
          <Portfolio />
        </ProtectedRoute>
      </Route>
      
      <Route path="/insights">
        <ProtectedRoute>
          <Insights />
        </ProtectedRoute>
      </Route>
      
      {/* Not found route - catches all undefined routes */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [sessionId, setSessionId] = useState<string | null>(() => {
    // Initialize from localStorage if available AND upload was successful
    const storedId = localStorage.getItem("fingenieSessionId");
    const hasUploadedCSV = localStorage.getItem("hasUploadedCSV") === "true";

    console.log(
      "🚀 App.tsx: Initializing App with sessionId:",
      storedId,
      "hasUploadedCSV:",
      hasUploadedCSV
    );

    // Only return sessionId if upload was actually completed
    if (storedId && hasUploadedCSV) {
      return storedId;
    } else if (storedId && !hasUploadedCSV) {
      // Clean up incomplete session
      localStorage.removeItem("fingenieSessionId");
      console.log("🚀 App.tsx: Cleaned up incomplete session without upload");
    }

    return null;
  });
  const [currentSection, setCurrentSection] = useState("landing");
  const [showSessionExpiredModal, setShowSessionExpiredModal] = useState(false);

  // Initialize user state from localStorage
  const [user, setUser] = useState<UserInfo | null>(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch (e) {
        console.error("Failed to parse user data from localStorage:", e);
        return null;
      }
    }
    return null;
  });

  // Validate session on app startup
  useEffect(() => {
    const validateUserSession = async () => {
      if (authService.isAuthenticated()) {
        try {
          const sessionData = await authService.validateSession();
          if (sessionData && sessionData.user) {
            // Update user context with validated session data
            const userData = {
              name: sessionData.user.name,
              email: sessionData.user.email,
              picture: sessionData.user.picture,
              token: authService.getAuthToken() || '',
            };
            setUserWithPersistence(userData);
          } else {
            // Session invalid, clear user data
            setUserWithPersistence(null);
          }
        } catch (error) {
          console.error("Session validation failed:", error);
          setUserWithPersistence(null);
        }
      }
    };

    validateUserSession();
  }, []); // Run once on app startup

  // Enforce dark theme by default
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  // Global error handler for session expiration
  useEffect(() => {
    const handleSessionExpired = (event: CustomEvent) => {
      console.log('Session expired event received:', event.detail);
      setShowSessionExpiredModal(true);
    };

    window.addEventListener('auth:session-expired', handleSessionExpired as EventListener);
    
    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired as EventListener);
    };
  }, []);

  // Enhanced setSessionId with immediate updates and fallback mechanisms
  const setSessionIdWithPersistence = useCallback((id: string) => {
    console.log("🔄 App.tsx: setSessionIdWithPersistence called with:", id);
    console.log(
      "🔄 App.tsx: Current sessionId state before update:",
      sessionId
    );

    // Use flushSync to ensure immediate React update
    flushSync(() => {
      console.log("🔄 App.tsx: Setting sessionId state with flushSync...");
      setSessionId(id);
    });

    console.log(
      "🔄 App.tsx: SessionId state updated. New value should be:",
      id
    );

    // Persist to localStorage immediately
    localStorage.setItem("fingenieSessionId", id);
    console.log(
      "🔄 App.tsx: SessionId persisted to localStorage:",
      localStorage.getItem("fingenieSessionId")
    );

    // Dispatch custom event to notify other components
    window.dispatchEvent(
      new CustomEvent("fingenieSessionIdChanged", { detail: id })
    );
    console.log("🔄 App.tsx: Custom event dispatched with sessionId:", id);
  }, []); // Removed sessionId dependency to prevent infinite loops

  // Handle user data persistence and immediate updates
  const setUserWithPersistence = useCallback((userData: UserInfo | null) => {
    console.log("🔄 App.tsx: setUserWithPersistence called with:", userData);

    // Use flushSync to ensure immediate React update
    flushSync(() => {
      setUser(userData);
    });

    if (userData) {
      // Persist to localStorage
      localStorage.setItem("user", JSON.stringify(userData));

      // Dispatch custom event to notify other components
      window.dispatchEvent(
        new CustomEvent("userDataChanged", { detail: userData })
      );
    } else {
      // Remove from localStorage if null
      localStorage.removeItem("user");

      // Dispatch custom event with null
      window.dispatchEvent(
        new CustomEvent("userDataChanged", { detail: null })
      );
    }
  }, []);

  // Enhanced sessionId monitoring and synchronization
  useEffect(() => {
    console.log(
      "🔍 App.tsx: SessionId effect triggered. Current sessionId:",
      sessionId
    );
    // Verify localStorage sync
    const storedSessionId = localStorage.getItem("fingenieSessionId");
    console.log("🔍 App.tsx: localStorage sessionId:", storedSessionId);

    if (storedSessionId !== sessionId) {
      console.log("🔍 App.tsx: SessionId mismatch detected!");
      // If localStorage has a value but state doesn't, sync from localStorage
      if (storedSessionId && !sessionId) {
        console.log("🔍 App.tsx: Syncing sessionId from localStorage to state");
        setSessionId(storedSessionId);
      }
    }
  }, [sessionId]);

  // Listen for localStorage changes from other tabs/components
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "fingenieSessionId" && e.newValue) {
        if (e.newValue !== sessionId) {
          setSessionId(e.newValue);
        }
      }
    };

    const handleCustomStorageChange = (e: CustomEvent) => {
      if (e.detail !== sessionId) {
        setSessionId(e.detail);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener(
      "fingenieSessionIdChanged",
      handleCustomStorageChange as EventListener
    );

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener(
        "fingenieSessionIdChanged",
        handleCustomStorageChange as EventListener
      );
    };
  }, [sessionId]);

  const [location] = useLocation();
  
  // Hide navigation on login page
  const showNavigation = location !== "/login";

  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider
        value={{
          sessionId,
          setSessionId: setSessionIdWithPersistence,
          currentSection,
          setCurrentSection,
          user,
          setUser: setUserWithPersistence,
        }}
      >
        <TooltipProvider>
          <div className="min-h-screen bg-background text-foreground">
            {showNavigation && <Navigation />}
            <Toaster />
            <Router />
            
            {/* Global Session Expired Modal */}
            <SessionExpiredModal
              isOpen={showSessionExpiredModal}
              onClose={() => setShowSessionExpiredModal(false)}
              onRetry={() => {
                setShowSessionExpiredModal(false);
                // Refresh the page to reinitialize the app
                window.location.reload();
              }}
            />
          </div>
        </TooltipProvider>
      </AppContext.Provider>
    </QueryClientProvider>
  );
}

export default App;
