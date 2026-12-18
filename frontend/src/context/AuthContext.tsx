import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRoleName } from '../types';
import { apiRequest } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  currentRole: UserRoleName;
  setCurrentRole: (role: UserRoleName) => void;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  quickSwitch: (rolePreset: 'admin' | 'creative' | 'business' | 'host' | 'agent' | 'customer') => Promise<void>;
  activateRole: (roleName: UserRoleName) => Promise<void>;
  refreshUser: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('g_empire_token'));
  const [currentRole, setCurrentRole] = useState<UserRoleName>('CUSTOMER');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const data = await apiRequest<User>('/auth/me/');
      setUser(data);
      if (data.active_roles && data.active_roles.length > 0) {
        if (!data.active_roles.includes(currentRole)) {
          setCurrentRole(data.active_roles[0]);
        }
      }
    } catch {
      localStorage.removeItem('g_empire_token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await apiRequest<{ user: User; tokens: { access: string } }>('/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ email, password: pass }),
      });
      localStorage.setItem('g_empire_token', res.tokens.access);
      setToken(res.tokens.access);
      setUser(res.user);
      if (res.user.active_roles.length > 0) {
        setCurrentRole(res.user.active_roles[0]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const quickSwitch = async (preset: 'admin' | 'creative' | 'business' | 'host' | 'agent' | 'customer') => {
    const credentials = {
      admin: { email: 'admin@gempire.co.zw', pass: 'AdminPass123!' },
      creative: { email: 'creative@gempire.co.zw', pass: 'CreativePass123!' },
      business: { email: 'business@gempire.co.zw', pass: 'BizPass123!' },
      host: { email: 'host@gempire.co.zw', pass: 'HostPass123!' },
      agent: { email: 'agent@gempire.co.zw', pass: 'AgentPass123!' },
      customer: { email: 'customer@gempire.co.zw', pass: 'CustomerPass123!' },
    };
    const target = credentials[preset];
    await login(target.email, target.pass);
  };

  const logout = () => {
    localStorage.removeItem('g_empire_token');
    setToken(null);
    setUser(null);
    setCurrentRole('CUSTOMER');
  };

  const activateRole = async (roleName: UserRoleName) => {
    const res = await apiRequest<{ user: User; detail: string }>('/auth/activate-role/', {
      method: 'POST',
      body: JSON.stringify({ role_name: roleName }),
    });
    setUser(res.user);
    setCurrentRole(roleName);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        currentRole,
        setCurrentRole,
        login,
        logout,
        quickSwitch,
        activateRole,
        refreshUser,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
