import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '@/services/api';
import { authStorage } from '@/services/authStorage';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  created_at: string;
}

interface Admin {
  admin_id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  admin: Admin | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  userType: 'user' | 'admin' | 'agent' | null;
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
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userType, setUserType] = useState<'user' | 'admin' | 'agent' | null>(null);

  const isAuthenticated = (!!user || !!admin) && !!token;

  useEffect(() => {
    // Check for existing token on app load
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Try to get token from storage
      const storedToken = await authStorage.getItem('authToken');
      const storedUserType = await authStorage.getItem('userType');
      if (storedToken) {
        apiService.setToken(storedToken);
        // For now, skip verification and trust stored data
        // TODO: implement proper token verification endpoint
        setToken(storedToken);
        if (storedUserType) {
          setUserType(storedUserType as 'user' | 'admin' | 'agent');
        }
        
        // Try to restore user/admin info
        const storedUserData = await authStorage.getItem('userData');
        if (storedUserData) {
          const userData = JSON.parse(storedUserData);
          if (userData.user) setUser(userData.user);
          if (userData.admin) setAdmin(userData.admin);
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
      if (result.token) {
        setToken(result.token);
        apiService.setToken(result.token);
        await authStorage.setItem('authToken', result.token);
        
        if (result.user) {
          setUser(result.user);
          setUserType('user');
          await authStorage.setItem('userType', 'user');
          await authStorage.setItem('userData', JSON.stringify({ user: result.user }));
        } else if (result.admin) {
          setAdmin(result.admin);
          setUserType('admin');
          await authStorage.setItem('userType', 'admin');
          await authStorage.setItem('userData', JSON.stringify({ admin: result.admin }));
        } else if (result.agent) {
          setUserType('agent');
          await authStorage.setItem('userType', 'agent');
          await authStorage.setItem('userData', JSON.stringify({ agent: result.agent }));
        } else {
          throw new Error('Invalid login response - no user data');
        }
      } else {
        throw new Error('Invalid login response - no token');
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
        await authStorage.setItem('authToken', result.token);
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
    setAdmin(null);
    setToken(null);
    setUserType(null);
    apiService.setToken(null);
    await authStorage.deleteItem('authToken');
    await authStorage.deleteItem('userType');
    await authStorage.deleteItem('userData');
  };

  const value: AuthContextType = {
    user,
    admin,
    token,
    isLoading,
    isAuthenticated,
    userType,
    login,
    logout,
    register,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
