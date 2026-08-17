import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'evaluator' | 'teacher' | 'staff';
  phone?: string;
  image?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (provider: string, credentials: any) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('tprs_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        setUser(res.data);
      } catch (err) {
        console.error('Failed to load authenticated user:', err);
        localStorage.removeItem('tprs_token');
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const signIn = async (provider: string, credentials: any) => {
    try {
      const isSignUp = credentials.flow === 'signUp';
      const endpoint = isSignUp ? '/auth/register' : '/auth/login';

      const res = await api.post(endpoint, {
        name: credentials.name,
        email: credentials.email,
        password: credentials.password,
      });

      const data = res.data;
      localStorage.setItem('tprs_token', data.token);
      setToken(data.token);
      setUser({
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
      });
    } catch (err: any) {
      const serverMessage = err.response?.data?.message || err.message || 'Authentication failed. Please try again.';
      throw new Error(serverMessage);
    }
  };

  const signOut = async () => {
    localStorage.removeItem('tprs_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        signIn,
        signOut,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
