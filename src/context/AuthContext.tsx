import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/index.ts';
import { api } from '../services/api.ts';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (data: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    role: 'student' | 'owner';
    college?: string;
  }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  toggleSaveProperty: (propertyId: string) => Promise<boolean>;
  isSaved: (propertyId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('stayeasy_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('stayeasy_token');
      if (storedToken) {
        try {
          const res = await api.getMe();
          setUser(res.user);
        } catch {
          localStorage.removeItem('stayeasy_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await api.login({ email, password });
      localStorage.setItem('stayeasy_token', res.token);
      setToken(res.token);
      setUser(res.user);
      return { success: true, message: res.message };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to sign in';
      return { success: false, message: msg };
    }
  };

  const register = async (data: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    role: 'student' | 'owner';
    college?: string;
  }) => {
    try {
      const res = await api.register(data);
      localStorage.setItem('stayeasy_token', res.token);
      setToken(res.token);
      setUser(res.user);
      return { success: true, message: res.message };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem('stayeasy_token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.getMe();
      setUser(res.user);
    } catch {
      // ignore
    }
  };

  const toggleSaveProperty = async (propertyId: string): Promise<boolean> => {
    if (!user) return false;
    try {
      const res = await api.toggleSaveProperty(propertyId);
      setUser({
        ...user,
        savedPropertyIds: res.savedPropertyIds,
      });
      return res.isSaved;
    } catch {
      return false;
    }
  };

  const isSaved = (propertyId: string): boolean => {
    return Boolean(user?.savedPropertyIds?.includes(propertyId));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        toggleSaveProperty,
        isSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
