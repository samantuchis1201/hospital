import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('valmont_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('valmont_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch('/auth/me')
      .then((res) => {
        setUser(res.user);
        localStorage.setItem('valmont_user', JSON.stringify(res.user));
      })
      .catch(() => {
        localStorage.removeItem('valmont_token');
        localStorage.removeItem('valmont_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token, userObj) => {
    localStorage.setItem('valmont_token', token);
    localStorage.setItem('valmont_user', JSON.stringify(userObj));
    setUser(userObj);
  };

  const login = async (email, password) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    saveSession(res.token, res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    saveSession(res.token, res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('valmont_token');
    localStorage.removeItem('valmont_user');
    setUser(null);
  };

  const getPortalPath = (role = user?.role) => {
    if (role === 'doctor') return '/portal/doctor';
    if (role === 'admin') return '/portal/admin';
    if (role === 'proveedor') return '/portal/proveedor';
    return '/portal/paciente';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, getPortalPath }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
