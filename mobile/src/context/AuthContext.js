import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'code_her_token';
const USER_KEY = 'code_her_user';

const AuthContext = createContext(null);

const API_BASE = 'http://localhost:3000'; // Change to your API URL in dev (e.g. tunnel or LAN IP)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const getStored = async () => {
    try {
      const t = await SecureStore.getItemAsync(TOKEN_KEY);
      const u = await SecureStore.getItemAsync(USER_KEY);
      if (t && u) {
        setToken(t);
        setUser(JSON.parse(u));
      }
    } catch (e) {
      console.warn('Auth restore failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStored();
  }, []);

  const login = async (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    await SecureStore.setItemAsync(TOKEN_KEY, newToken);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(userData));
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
  };

  const getAuthHeader = () => (token ? { Authorization: `Bearer ${token}` } : {});

  const apiUrl = (path) => `${API_BASE}${path}`;

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, getAuthHeader, apiUrl }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
