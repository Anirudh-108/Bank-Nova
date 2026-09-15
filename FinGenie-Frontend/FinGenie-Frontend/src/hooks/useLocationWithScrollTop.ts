import { useLocation } from "wouter";
import { useEffect } from "react";

/**
 * Custom hook that wraps wouter's useLocation and automatically scrolls to top
 * whenever the route changes. This ensures consistent scroll-to-top behavior
 * across all navigation events in the application.
 */
export function useLocationWithScrollTop(): [string, (to: string) => void] {
  const [location, setLocation] = useLocation();

  // Scroll to top whenever location changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }, [location]);

  return [location, setLocation];
}