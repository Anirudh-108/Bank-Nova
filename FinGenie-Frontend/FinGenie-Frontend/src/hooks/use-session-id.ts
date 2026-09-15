import { useState, useEffect } from 'react';

/**
 * Custom hook that manages sessionId using localStorage as the single source of truth
 * This eliminates React state timing issues that cause 404 errors
 */
export function useSessionId() {
  const [sessionId, setSessionIdState] = useState<string | null>(() => {
    // Initialize directly from localStorage
    return localStorage.getItem('fingenieSessionId') || null;
  });

  // Listen for localStorage changes (handles updates from other tabs/components)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'fingenieSessionId') {
        setSessionIdState(e.newValue);
      }
    };

    // Also listen for custom events for same-tab updates
    const handleCustomStorageChange = () => {
      const currentSessionId = localStorage.getItem('fingenieSessionId');
      setSessionIdState(currentSessionId);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('fingenieSessionIdChanged', handleCustomStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('fingenieSessionIdChanged', handleCustomStorageChange);
    };
  }, []);

  // Function to set sessionId that updates both state and localStorage
  const setSessionId = (newSessionId: string | null) => {
    if (newSessionId) {
      localStorage.setItem('fingenieSessionId', newSessionId);
    } else {
      localStorage.removeItem('fingenieSessionId');
    }
    
    setSessionIdState(newSessionId);
    
    // Dispatch custom event for same-tab updates
    window.dispatchEvent(new CustomEvent('fingenieSessionIdChanged'));
  };

  // Function to get fresh sessionId directly from localStorage (useful for queries)
  const getFreshSessionId = () => {
    return localStorage.getItem('fingenieSessionId');
  };

  return {
    sessionId,
    setSessionId,
    getFreshSessionId,
  };
}