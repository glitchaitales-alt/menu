import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, settingsAPI } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('userSession');
    return saved ? JSON.parse(saved) : null;
  });
  const [settings, setSettings] = useState({ cafeName: 'Glitch Cafe', cafeLogoUrl: '', onlinePaymentEnabled: false });
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      const { data } = await settingsAPI.getPublic();
      setSettings(data.settings);
    } catch {
      /* use defaults */
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.me();
      setSession(data.session);
      localStorage.setItem('userSession', JSON.stringify(data.session));
      connectSocket(data.session.tableNumber);
    } catch {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userSession');
      setSession(null);
      disconnectSocket();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
    refreshSession();
  }, [loadSettings, refreshSession]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('userToken', data.token);
    localStorage.setItem('userSession', JSON.stringify(data.session));
    setSession(data.session);
    connectSocket(data.session.tableNumber);
    return data;
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      /* ignore */
    }
    localStorage.removeItem('userToken');
    localStorage.removeItem('userSession');
    setSession(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider value={{ session, settings, loading, login, logout, refreshSession, setSettings }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
