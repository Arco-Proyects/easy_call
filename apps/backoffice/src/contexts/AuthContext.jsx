import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';
import { connectSocket, disconnectSocket } from '../lib/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('qflow_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('qflow_token');
    if (token) {
      api.get('/auth/me')
        .then((r) => { setUser(r.data); connectSocket(); })
        .catch(() => { localStorage.removeItem('qflow_token'); localStorage.removeItem('qflow_user'); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('qflow_token', data.token);
    localStorage.setItem('qflow_user', JSON.stringify(data.user));
    setUser(data.user);
    connectSocket();
    return data.user;
  }

  function logout() {
    localStorage.removeItem('qflow_token');
    localStorage.removeItem('qflow_user');
    setUser(null);
    disconnectSocket();
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
