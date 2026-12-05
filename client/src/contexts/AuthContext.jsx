import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import authApi from '../services/authApi';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/api';

export const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.email && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token'))
  );

  const persistSession = useCallback((token, user) => {
    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    };
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem('token', token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
    setCurrentUser(safeUser);
    return safeUser;
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem('token');
    localStorage.removeItem(USER_STORAGE_KEY);
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token =
        localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await authApi.getMe();
        if (active && res?.data?.user) {
          const user = res.data.user;
          const safeUser = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
          };
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
          setCurrentUser(safeUser);
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    const handleUnauthorized = () => {
      if (active) {
        clearSession();
      }
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const res = await authApi.login(credentials);
      const { token, user } = res.data;
      return persistSession(token, user);
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const res = await authApi.register(payload);
      const { token, user } = res.data;
      return persistSession(token, user);
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      loading,
      login,
      register,
      logout,
    }),
    [currentUser, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
