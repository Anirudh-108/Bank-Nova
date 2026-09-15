import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAppContext } from "../App";
import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import { useLocation } from "wouter";

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user } = useAppContext();
  const [, setLocation] = useLocationWithScrollTop();
  const [currentLocation] = useLocation();

  useEffect(() => {
    // If not authenticated, save the current path and redirect to login
    if (!user) {
      // Store the URL the user was trying to access
      localStorage.setItem("redirectAfterLogin", currentLocation);
      setLocation("/login");
    }
  }, [user, setLocation, currentLocation]);

  // If the user is not authenticated, don't render the children components
  if (!user) {
    return null; // Return null while redirecting to prevent flashing of protected content
  }

  // If authenticated, render the protected content
  return <>{children}</>;
}