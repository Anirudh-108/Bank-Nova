import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import { useAppContext } from "../App";
import { Button } from "./ui/button";
import { useToast } from "../hooks/use-toast";
import finGenieLogo from "../assets/FinGenie-logo.png";
import authService from "../services/auth.service";
import { Avatar } from "./ui/avatar";
import { useState, useEffect, useRef } from "react";
import { LogOut, Settings, AlertCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

export default function Navigation() {
  const [, setLocation] = useLocationWithScrollTop();
  const { currentSection, setCurrentSection, user, setUser } = useAppContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [connectionWarningOpen, setConnectionWarningOpen] = useState(false);
  
  // Scroll behavior state
  const [isNavbarVisible, setIsNavbarVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const navbarRef = useRef<HTMLElement>(null);

  // Scroll behavior effect
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          
          // Show navbar when scrolling up or at the top
          if (currentScrollY < lastScrollY || currentScrollY < 10) {
            setIsNavbarVisible(true);
          } 
          // Hide navbar when scrolling down (but not at the very top)
          else if (currentScrollY > lastScrollY && currentScrollY > 100) {
            setIsNavbarVisible(false);
          }
          
          setLastScrollY(currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollY]);

  // Function to handle dashboard navigation with API prefetching
  const handleDashboardNavigation = async () => {
    setIsLoading(true);
    // Check if session ID exists
    const sessionId = localStorage.getItem("fingenieSessionId");

    if (!sessionId || sessionId === "null" || sessionId === "undefined") {
      // No valid session ID, just navigate without prefetching
      setCurrentSection("dashboard");
      setLocation("/dashboard");
      setIsLoading(false);
      return;
    }

    try {
      // Pre-fetch the analysis data before navigation
      const response = await fetch(`/api/analysis/${sessionId}`, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          // Session not found, show toast but still navigate
          toast({
            title: "Session expired",
            description:
              "Your data session has expired. Please upload data again.",
            variant: "destructive",
          });
        } else {
          throw new Error(`Error: ${response.status} ${response.statusText}`);
        }
      } else {
        // Successfully fetched data, invalidate query to ensure fresh data
        await response.json(); // Parse response but don't need to store it
        queryClient.invalidateQueries({
          queryKey: ["/api/analysis", sessionId],
        });
      }

      // Navigate on success
      setCurrentSection("dashboard");
      setLocation("/dashboard");
    } catch (error) {
      console.error("Dashboard navigation error:", error);
      // Open connection warning dialog instead of just showing toast
      setConnectionWarningOpen(true);
    } finally {
      setIsLoading(false);
    }
  };

  // General navigation function for non-dashboard routes
  const handleNavigation = (section: string, path: string) => {
    // Special handling for dashboard navigation
    if (section === "dashboard") {
      handleDashboardNavigation();
      return;
    }

    // Special handling for new dashboard
    if (section === "user-dashboard") {
      setCurrentSection("user-dashboard");
      setLocation("/user-dashboard");
      return;
    }

    // Regular navigation for other sections
    setCurrentSection(section);
    setLocation(path);
  };

  const handleLogout = async () => {
    try {
      // Sign out from backend and clear session
      await authService.signOut();

      // This will update the global state and remove from localStorage
      setUser(null);

      // Clear any cached data
      queryClient.clear();

      // Redirect to home page
      setCurrentSection("landing");
      setLocation("/");

      toast({
        title: "Logged Out",
        description: "You have been successfully logged out",
      });
    } catch (error) {
      console.error("Logout error:", error);
      // Still clear local state even if backend call fails
      setUser(null);
      queryClient.clear();
      setCurrentSection("landing");
      setLocation("/");

      toast({
        title: "Logged Out",
        description: "You have been logged out",
      });
    }
  };

  // Demo function removed as it's not being used

  // Handle retry connection from the dialog
  const handleRetryConnection = async () => {
    setConnectionWarningOpen(false);
    setIsLoading(true);

    try {
      const sessionId = localStorage.getItem("fingenieSessionId");
      if (!sessionId) {
        setCurrentSection("dashboard");
        setLocation("/dashboard");
        return;
      }

      const response = await fetch(`/api/analysis/${sessionId}`, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        // Invalidate query to ensure fresh data
        queryClient.invalidateQueries({
          queryKey: ["/api/analysis", sessionId],
        });

        toast({
          title: "Connection restored",
          description: "Dashboard data loaded successfully.",
        });
      }

      // Navigate regardless of outcome on retry
      setCurrentSection("dashboard");
      setLocation("/dashboard");
    } catch (error) {
      console.error("Retry connection failed:", error);
      toast({
        title: "Connection failed",
        description: "Still unable to connect. Please try again later.",
        variant: "destructive",
      });
      // Navigate anyway as a fallback
      setCurrentSection("dashboard");
      setLocation("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Connection Warning Dialog */}
      <AlertDialog
        open={connectionWarningOpen}
        onOpenChange={setConnectionWarningOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              Connection Lost
            </AlertDialogTitle>
            <AlertDialogDescription>
              Unable to connect to the server. Your data might not be available
              until the connection is restored.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setConnectionWarningOpen(false);
                // Navigate anyway when canceled
                setCurrentSection("dashboard");
                setLocation("/dashboard");
              }}
            >
              Continue Anyway
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleRetryConnection}>
              Retry Connection
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Featured Banner */}
      {/* <div className="fixed top-0 left-0 right-0 z-50 bg-blue-600 text-white text-center py-2 px-4 text-sm">
        <span className="bg-red-500 px-2 py-0.5 rounded-full text-xs mr-2">NEW</span>
        <span className="font-medium">AI-Powered Financial Insights</span>
        <span className="mx-2">•</span>
        <button 
          onClick={handleDemo}
          className="underline hover:no-underline font-medium"
          data-testid="banner-demo-link"
        >
          Try the demo
        </button>
      </div> */}

      <nav 
        ref={navbarRef}
        className={`fixed left-0 right-0 z-40 bg-black backdrop-blur-sm border-b border-zinc-800 transition-transform duration-300 ease-in-out ${
          isNavbarVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div
              className="flex items-center cursor-pointer"
              onClick={() => handleNavigation("landing", "/")}
            >
              <img
                src={finGenieLogo}
                alt="FinGenie Logo"
                className="w-14 h-14 object-contain"
              />
              <span className="font-outfit text-xl font-semibold text-gray-900 dark:text-white">
                FinGenie
              </span>
            </div>

            {/* Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Button
                variant={currentSection === "landing" ? "default" : "ghost"}
                size="sm"
                onClick={() => handleNavigation("landing", "/")}
                className={`font-medium text-base ${
                  currentSection === "landing"
                    ? "bg-inherit border-b-2 border-[#FF5A48]"
                    : "text-zinc-400 hover:bg-inherit hover:text-gray-900 dark:hover:text-white"
                }`}
                data-testid="nav-home"
              >
                Home
              </Button>

              {!user && (
                <Button
                  variant={currentSection === "dashboard" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleNavigation("dashboard", "/dashboard")}
                  className={`font-medium text-base ${
                    currentSection === "dashboard"
                      ? "bg-inherit border-b-2 border-[#FF5A48]"
                      : "text-zinc-400 hover:bg-inherit hover:text-gray-900 dark:hover:text-white"
                  }`}
                  data-testid="nav-dashboard"
                  disabled={isLoading}
                >
                  Explore Insights
                </Button>
              )}

              {user && (
                <Button
                  variant={
                    currentSection === "user-dashboard" ? "default" : "ghost"
                  }
                  size="sm"
                  onClick={() =>
                    handleNavigation("user-dashboard", "/user-dashboard")
                  }
                  className={`font-medium text-base ${
                    currentSection === "user-dashboard"
                      ? "bg-inherit border-b-2 border-[#FF5A48]"
                      : "text-zinc-400 hover:bg-inherit hover:text-gray-900 dark:hover:text-white"
                  }`}
                  data-testid="nav-user-dashboard"
                >
                  Dashboard
                </Button>
              )}
              {
                <Button
                  variant={currentSection === "chat" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleNavigation("chat", "/chat")}
                  className={`font-medium text-base ${
                    currentSection === "chat"
                      ? "bg-inherit border-b-2 border-[#FF5A48]"
                      : "text-zinc-400 hover:bg-inherit hover:text-gray-900 dark:hover:text-white"
                  }`}
                  data-testid="nav-chat"
                >
                  AI Chat
                </Button>
              }
              {user && (
                <Button
                  variant={currentSection === "portfolio" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleNavigation("portfolio", "/portfolio")}
                  className={`font-medium text-base ${
                    currentSection === "portfolio"
                      ? "bg-inherit border-b-2 border-[#FF5A48]"
                      : "text-zinc-400 hover:bg-inherit hover:text-gray-900 dark:hover:text-white"
                  }`}
                  data-testid="nav-portfolio"
                >
                  Portfolio
                </Button>
              )}
              {user && (
                <Button
                  variant={currentSection === "insights" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handleNavigation("insights", "/insights")}
                  className={`font-medium text-base ${
                    currentSection === "insights"
                      ? "bg-inherit border-b-2 border-[#FF5A48]"
                      : "text-zinc-400 hover:bg-inherit hover:text-gray-900 dark:hover:text-white"
                  }`}
                  data-testid="nav-insights"
                >
                  Insights
                </Button>
              )}
              <Button
                variant={currentSection === "about" ? "default" : "ghost"}
                size="sm"
                onClick={() => handleNavigation("about", "/about")}
                className={`font-medium text-base ${
                  currentSection === "about"
                    ? "bg-inherit border-b-2 border-[#FF5A48]"
                    : "text-zinc-400 hover:bg-inherit hover:text-gray-900 dark:hover:text-white"
                }`}
                data-testid="nav-about"
              >
                About Us
              </Button>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center space-x-3">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center space-x-3 outline-none focus:outline-none group">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                        Hi, {user.name.split(" ")[0]}
                      </span>
                      <Avatar className="h-9 w-9 overflow-hidden rounded-full border-2 border-transparent transition-colors group-hover:border-zinc-600 ">
                        <img
                          src={user.picture}
                          alt={user.name}
                          className="h-full w-full object-cover"
                        />
                      </Avatar>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 p-1.5 bg-zinc-900/90 backdrop-blur-lg border border-zinc-800/70 rounded-lg shadow-xl animate-in fade-in-80 zoom-in-95"
                  >
                    <div className="px-2 py-2.5 mb-1">
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-10 w-10 border-2 border-zinc-700">
                          <img
                            src={user.picture}
                            alt={user.name}
                            className="h-full w-full object-cover"
                          />
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-white">
                            {user.name}
                          </span>
                          <span className="text-xs text-zinc-400">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </div>

                    <DropdownMenuSeparator className="h-px bg-zinc-800 my-1" />

                    <DropdownMenuItem
                      className="flex items-center gap-2 px-3 py-2.5 cursor-pointer text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-md transition-colors focus:bg-zinc-800 focus:text-white"
                      onClick={() => {
                        setCurrentSection("settings");
                        setLocation("/settings");
                      }}
                    >
                      <Settings className="h-4 w-4 text-[#FF5A48]" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="flex items-center gap-2 px-3 py-2.5 cursor-pointer text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-md transition-colors focus:bg-zinc-800 focus:text-white"
                      onClick={handleLogout}
                    >
                      <LogOut className="h-4 w-4 text-[#FF5A48]" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  size="sm"
                  onClick={() => handleNavigation("login", "/login")}
                  className={`${
                    currentSection === "login"
                      ? "bg-zinc-800"
                      : "bg-zinc-900 hover:bg-zinc-800"
                  } text-white px-4 py-2 rounded-md font-light`}
                  data-testid="login-button"
                >
                  Sign in
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
