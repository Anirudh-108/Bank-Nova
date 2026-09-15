import { QueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";

// Get API base URL from environment or default to localhost:5000
const getApiBaseUrl = () => {
  return process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
};

// Helper function to build full URL
const buildUrl = (url: string): string => {
  // If URL is already absolute, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // If URL starts with /, it's a relative path, prepend base URL
  if (url.startsWith('/')) {
    return `${getApiBaseUrl()}${url}`;
  }
  
  // Otherwise, assume it's a relative path and prepend base URL with /
  return `${getApiBaseUrl()}/${url}`;
};

// Global error handler for authentication errors
const handleAuthError = (error: Error) => {
  console.error('Authentication error:', error);
  
  // Clear session and redirect to login
  authService.clearSession();
  
  // Dispatch custom event for global error handling
  window.dispatchEvent(new CustomEvent('auth:session-expired', {
    detail: { error: error.message }
  }));
  
  // Redirect to login page
  if (window.location.pathname !== '/login' && window.location.pathname !== '/signin') {
    window.location.href = '/login';
  }
};

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    const error = new Error(`${res.status}: ${text}`);
    
    // Handle authentication errors globally
    if (res.status === 401) {
      handleAuthError(error);
    }
    
    throw error;
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
  isFormData: boolean = false,
): Promise<Response> {
  // Don't set Content-Type for FormData as browser will set it with boundary
  const headers: Record<string, string> = {};
  if (data && !isFormData) {
    headers["Content-Type"] = "application/json";
  }
  
  const fullUrl = buildUrl(url);
  console.log(`Making API request to: ${fullUrl}`); // Debug log
  
  const res = await fetch(fullUrl, {
    method,
    headers,
    body: isFormData ? data as FormData : data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

export async function authenticatedApiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
  isFormData: boolean = false,
): Promise<Response> {
  console.log(`authenticatedApiRequest: Starting ${method} request to ${url}`);
  
  // Get a valid token, refreshing if necessary
  const token = await authService.getValidToken();
  console.log(`authenticatedApiRequest: Token available:`, !!token);
  
  if (!token) {
    console.error('authenticatedApiRequest: No valid authentication token available');
    throw new Error('No valid authentication token available');
  }

  // Don't set Content-Type for FormData as browser will set it with boundary
  const headers: Record<string, string> = {
    'Authorization': `Bearer ${token}`,
  };
  
  if (data && !isFormData) {
    headers["Content-Type"] = "application/json";
  }
  
  const fullUrl = buildUrl(url);
  console.log(`authenticatedApiRequest: Making request to: ${fullUrl}`); // Debug log
  
  const res = await fetch(fullUrl, {
    method,
    headers,
    body: isFormData ? data as FormData : data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });
  
  // Handle 401 errors globally
  if (res.status === 401) {
    // Try to get a valid token (which will refresh if needed)
    const newToken = await authService.getValidToken();
    if (!newToken) {
      handleAuthError(new Error('Session expired and refresh failed'));
      throw new Error('Session expired');
    }
    
    // Retry the request with the new token
    headers['Authorization'] = `Bearer ${newToken}`;
    const retryRes = await fetch(fullUrl, {
      method,
      headers,
      body: isFormData ? data as FormData : data ? JSON.stringify(data) : undefined,
      credentials: "include",
    });
    
    if (retryRes.status === 401) {
      handleAuthError(new Error('Session expired after refresh'));
      throw new Error('Session expired');
    }
    
    await throwIfResNotOk(retryRes);
    return retryRes;
  }
  
  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";

// Define a custom fetchData function that can be used with React Query v5
export async function fetchData<T>(
  url: string, 
  options: { 
    unauthorizedBehavior: UnauthorizedBehavior 
  } = { unauthorizedBehavior: "throw" }
): Promise<T | null> {
  const res = await fetch(url, {
    credentials: "include",
  });

  if (options.unauthorizedBehavior === "returnNull" && res.status === 401) {
    return null;
  }

  await throwIfResNotOk(res);
  return await res.json();
}

// Create a new QueryClient
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 0, // Allow immediate re-fetches
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
