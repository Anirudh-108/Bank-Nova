/**
 * Authentication API Service
 * Handles all authentication-related API calls
 */

import { publicAxiosInstance } from '../axiosInstance';
import axiosInstance from '../axiosInstance';
import { API_ENDPOINTS } from '../endpoints';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken?: string;
  user: {
    id: number;
    email: string;
    name?: string;
  };
}

/**
 * Login with email and password
 */
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await publicAxiosInstance.post<AuthResponse>(
    API_ENDPOINTS.AUTH.LOGIN,
    credentials
  );
  return response.data;
};

/**
 * Register a new user account
 */
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await publicAxiosInstance.post<AuthResponse>(
    API_ENDPOINTS.AUTH.REGISTER,
    data
  );
  return response.data;
};

/**
 * Logout current user
 */
export const logout = async (): Promise<void> => {
  await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
};

/**
 * Refresh authentication token
 */
export const refreshToken = async (refreshToken: string): Promise<AuthResponse> => {
  const response = await publicAxiosInstance.post<AuthResponse>(
    API_ENDPOINTS.AUTH.REFRESH,
    { refreshToken }
  );
  return response.data;
};

/**
 * Get current user information
 */
export const getCurrentUser = async (): Promise<AuthResponse['user']> => {
  const response = await axiosInstance.get<AuthResponse['user']>(
    API_ENDPOINTS.AUTH.ME
  );
  return response.data;
};

/**
 * Authenticate with Google OAuth
 */
export const googleAuth = async (credential: string): Promise<AuthResponse> => {
  const response = await publicAxiosInstance.post<AuthResponse>(
    API_ENDPOINTS.AUTH.GOOGLE,
    { credential }
  );
  return response.data;
};

