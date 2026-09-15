/**
 * Authentication Service
 * Handles user authentication, session management, and token refresh
 * Refactored to use Axios-based API layer
 */

import * as authApi from '../api/services/auth.api';
import { publicAxiosInstance } from '../api/axiosInstance';
import { API_ENDPOINTS } from '../api/endpoints';

interface GoogleCredentialResponse {
  credential: string;
  clientId?: string;
}

interface AuthResponse {
  success: boolean;
  data: {
    user: {
      id: number;
      name: string;
      email: string;
      picture: string;
      accountType: string;
      theme: string;
      currency: string;
      language: string;
    };
    session: {
      token: string;
      expiresAt: string;
    };
    isNewUser: boolean;
  };
  message: string;
}

interface UserProfile {
  id: number;
  name: string;
  email: string;
  picture: string;
  phone?: string;
  timezone?: string;
  language: string;
  currency: string;
  theme: string;
  accountType: string;
  twoFactorEnabled: boolean;
  memberSince: string;
  lastLoginAt: string;
}

class AuthService {
  private refreshPromise: Promise<boolean> | null = null;

  constructor() {
    // Axios instance handles base URL configuration
  }

  /**
   * Check if token is expired or will expire soon (within 5 minutes)
   */
  private isTokenExpiredOrExpiringSoon(): boolean {
    const expiry = localStorage.getItem('tokenExpiry');
    if (!expiry) return true;
    
    const expiryDate = new Date(expiry);
    const now = new Date();
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);
    
    return expiryDate <= fiveMinutesFromNow;
  }

  /**
   * Attempt to refresh the session token
   */
  private async refreshToken(): Promise<boolean> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.performTokenRefresh();
    
    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      this.refreshPromise = null;
    }
  }

  /**
   * Perform token refresh using stored token
   * Refactored to use Axios
   */
  private async performTokenRefresh(): Promise<boolean> {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return false;

      // Use public axios instance with manual token header
      const response = await publicAxiosInstance.post(
        API_ENDPOINTS.AUTH.REFRESH,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.data.success && response.data.data.session) {
        localStorage.setItem('authToken', response.data.data.session.token);
        localStorage.setItem('tokenExpiry', response.data.data.session.expiresAt);
        console.log('Token refreshed successfully');
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  /**
   * Get a valid token, refreshing if necessary
   */
  async getValidToken(): Promise<string | null> {
    const token = localStorage.getItem('authToken');
    if (!token) return null;

    // If token is expired or expiring soon, try to refresh
    if (this.isTokenExpiredOrExpiringSoon()) {
      const refreshed = await this.refreshToken();
      if (!refreshed) {
        this.clearSession();
        return null;
      }
      return localStorage.getItem('authToken');
    }

    return token;
  }

  /**
   * Authenticate with Google credential
   * Refactored to use Axios
   */
  async googleSignIn(credentialResponse: GoogleCredentialResponse): Promise<AuthResponse> {
    try {
      const response = await publicAxiosInstance.post<AuthResponse>(
        API_ENDPOINTS.AUTH.GOOGLE,
        {
          credential: credentialResponse.credential,
          clientId: credentialResponse.clientId,
        }
      );

      const data = response.data;
      
      // Store session token in localStorage
      if (data.success && data.data.session.token) {
        localStorage.setItem('authToken', data.data.session.token);
        localStorage.setItem('tokenExpiry', data.data.session.expiresAt);
      }

      return data;
    } catch (error) {
      console.error('Google sign-in error:', error);
      throw error;
    }
  }

  /**
   * Validate current session
   * Refactored to use Axios
   */
  async validateSession(): Promise<{ user: UserProfile } | null> {
    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        return null;
      }

      // Check if token is expired
      const expiry = localStorage.getItem('tokenExpiry');
      if (expiry && new Date(expiry) <= new Date()) {
        this.clearSession();
        return null;
      }

      const response = await publicAxiosInstance.get(
        '/api/auth/validate',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data.success ? response.data.data : null;
    } catch (error) {
      console.error('Session validation error:', error);
      this.clearSession();
      return null;
    }
  }

  /**
   * Get user profile
   * Refactored to use Axios
   */
  async getProfile(): Promise<UserProfile | null> {
    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        return null;
      }

      const response = await publicAxiosInstance.get(
        '/api/auth/profile',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data.success ? response.data.data.user : null;
    } catch (error) {
      console.error('Get profile error:', error);
      return null;
    }
  }

  /**
   * Update user profile
   * Refactored to use Axios
   */
  async updateProfile(updates: {
    name?: string;
    phone?: string;
    timezone?: string;
    language?: string;
    currency?: string;
    theme?: string;
  }): Promise<UserProfile | null> {
    try {
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        throw new Error('No authentication token');
      }

      const response = await publicAxiosInstance.put(
        '/api/auth/profile',
        updates,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      return response.data.success ? response.data.data.user : null;
    } catch (error: any) {
      if (error.response?.status === 401) {
        this.clearSession();
        throw new Error('Authentication required');
      }
      console.error('Update profile error:', error);
      throw error;
    }
  }

  /**
   * Sign out user
   * Refactored to use Axios
   */
  async signOut(): Promise<void> {
    try {
      const token = localStorage.getItem('authToken');
      
      if (token) {
        // Notify backend about sign out
        await publicAxiosInstance.post(
          '/api/auth/signout',
          {},
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        ).catch(() => {
          // Ignore errors on sign out
        });
      }
    } finally {
      // Always clear local session data
      this.clearSession();
    }
  }

  /**
   * Clear session data from localStorage
   */
  clearSession(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('tokenExpiry');
    localStorage.removeItem('user'); // Legacy user data
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    const expiry = localStorage.getItem('tokenExpiry');
    
    if (!token || !expiry) {
      return false;
    }

    // Check if token is expired
    return new Date(expiry) > new Date();
  }

  /**
   * Get stored auth token
   */
  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
