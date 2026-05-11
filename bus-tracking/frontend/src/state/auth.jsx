import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../lib/api';

const AuthCtx = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem('csb_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function save(v) {
  try {
    if (!v) localStorage.removeItem('csb_auth');
    else localStorage.setItem('csb_auth', JSON.stringify(v));
  } catch {}
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => load()?.token || null);
  const [user, setUser] = useState(() => load()?.user || null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    setAuthToken(token);
    save(token ? { token, user } : null);
  }, [token, user]);

  useEffect(() => {
    let alive = true;
    async function boot() {
      try {
        if (!token) return;
        const { data } = await api.get('/auth/me');
        if (!alive) return;
        setUser(data.user);
      } catch {
        if (!alive) return;
        setToken(null);
        setUser(null);
      } finally {
        if (alive) setBooting(false);
      }
    }
    boot();
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      booting,
      isAuthed: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      async login(email, password) {
        const { data } = await api.post('/auth/login', { email, password });
        setToken(data.token);
        setUser(data.user);
      },
      async register(payload) {
        const { data } = await api.post('/auth/register', payload);
        setToken(data.token);
        setUser(data.user);
      },
      logout() {
        setToken(null);
        setUser(null);
      }
    }),
    [token, user, booting]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const v = useContext(AuthCtx);
  if (!v) throw new Error('useAuth must be used within AuthProvider');
  return v;
}

