import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiFetch, ensureCsrfToken, setCsrfToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      await ensureCsrfToken();
      const data = await apiFetch('/auth/me');
      setUser(data.user);
    } catch (_) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    setUser(data.user);
    return data.user;
  };

  const registerResident = async (payload) => {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: payload,
    });
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    setUser(data.user);
    return data.user;
  };

  const applyVolunteer = async (payload) => {
    const data = await apiFetch('/volunteers/application', {
      method: 'POST',
      body: payload,
    });
    if (data.csrfToken) setCsrfToken(data.csrfToken);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setCsrfToken(null);
      await ensureCsrfToken().catch(() => {});
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, setUser, refreshUser, login, registerResident, applyVolunteer, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
