import { useState, useEffect } from 'react';
import { User } from '../types';

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('mediscan_admin_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mediscan_admin_user');
    return saved ? JSON.parse(saved) : null;
  });

  const saveAuth = (newToken: string, newUser: User) => {
    localStorage.setItem('mediscan_admin_token', newToken);
    localStorage.setItem('mediscan_admin_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('mediscan_admin_token');
    localStorage.removeItem('mediscan_admin_user');
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    // If user role is not admin, force logout
    if (user && user.role !== 'admin') {
      logout();
    }
  }, [user]);

  return {
    token,
    user,
    isAuthenticated: !!token && user?.role === 'admin',
    saveAuth,
    logout,
  };
}
