import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { WebStorage as SecureStorage } from '../utils/webStorage';
import { apolloClient } from '../lib/apollo';

interface User {
  id: string;
  email: string;
  fullName?: string;
  profileCompleted: boolean;
  onboardingCompleted?: boolean;
  dateOfBirth?: string;
  city?: string;
  state?: string;
  country?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
  markOnboardingComplete: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const token = await SecureStorage.getItemAsync('authToken');
      const userData = await SecureStorage.getItemAsync('userData');
      
      if (token && userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (token: string, userData: User) => {
    try {
      await SecureStorage.setItemAsync('authToken', token);
      await SecureStorage.setItemAsync('userData', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Error storing auth data:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await SecureStorage.deleteItemAsync('authToken');
      await SecureStorage.deleteItemAsync('userData');
      setUser(null);
      
      // Clear Apollo cache
      await apolloClient.clearStore();
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    try {
      if (user) {
        const updatedUser = { ...user, ...userData };
        await SecureStorage.setItemAsync('userData', JSON.stringify(updatedUser));
        setUser(updatedUser);
      }
    } catch (error) {
      console.error('Error updating user data:', error);
      throw error;
    }
  };

  const refreshUser = async () => {
    try {
      const userData = await SecureStorage.getItemAsync('userData');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
      throw error;
    }
  };

  const markOnboardingComplete = async () => {
    try {
      if (user) {
        const updatedUser = { ...user, onboardingCompleted: true };
        await SecureStorage.setItemAsync('userData', JSON.stringify(updatedUser));
        setUser(updatedUser);
      }
    } catch (error) {
      console.error('Error marking onboarding complete:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    updateUser,
    refreshUser,
    markOnboardingComplete,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}