import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, userApi } from '../api/services';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('smartpay_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('smartpay_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('smartpay_token');
      if (savedToken) {
        try {
          const res = await userApi.getProfile();
          if (res.data) {
            setUser(res.data);
            localStorage.setItem('smartpay_user', JSON.stringify(res.data));
          }
        } catch {
          // Token expired or invalid
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();

    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('smartpay:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('smartpay:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token: jwtToken, ...userData } = res.data;
    localStorage.setItem('smartpay_token', jwtToken);
    localStorage.setItem('smartpay_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
    return res;
  };

  const register = async (formData) => {
    const res = await authApi.register(formData);
    const { token: jwtToken, ...userData } = res.data;
    localStorage.setItem('smartpay_token', jwtToken);
    localStorage.setItem('smartpay_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('smartpay_token');
    localStorage.removeItem('smartpay_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedFields) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedFields };
      localStorage.setItem('smartpay_user', JSON.stringify(merged));
      return merged;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

