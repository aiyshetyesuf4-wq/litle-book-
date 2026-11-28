import React from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(authService.getSession());
    setLoading(false);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async signIn(email, password) {
      const session = await authService.signIn(email, password);
      setUser(session);
      return session;
    },
    async signUp(name, email, password) {
      const session = await authService.signUp(name, email, password);
      setUser(session);
      return session;
    },
    async signOut() {
      await authService.signOut();
      setUser(null);
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
