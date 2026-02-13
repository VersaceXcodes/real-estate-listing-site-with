import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '@/services/api';
import * as SecureStore from 'expo-secure-store';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (userData: {
    email: string;
    password: string;
    name: string;
    role: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  useEffect(() => {
    // Check for existing token on app load
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Try to get token from secure storage
      const storedToken = await SecureStore.getItemAsync('authToken');
      if (storedToken) {
        apiService.setToken(storedToken);
        const result = await apiService.verifyToken();
        if (result.user) {
          setUser(result.user);
          setToken(storedToken);
        }
      }
    } catch (error) {
      console.log('Not authenticated');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const result = await apiService.login(email, password);
      if (result.user && result.token) {
        setUser(result.user);
        setToken(result.token);
        apiService.setToken(result.token);
        await SecureStore.setItemAsync('authToken', result.token);
      } else {
        throw new Error('Invalid login response');
      }
    } catch (error: any) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    name: string;
    role: string;
  }) => {
    try {
      const result = await apiService.register(userData);
      if (result.user && result.token) {
        setUser(result.user);
        setToken(result.token);
        apiService.setToken(result.token);
        await SecureStore.setItemAsync('authToken', result.token);
      } else {
        throw new Error('Invalid registration response');
      }
    } catch (error: any) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    apiService.setToken(null);
    await SecureStore.deleteItemAsync('authToken');
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    logout,
    register,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
