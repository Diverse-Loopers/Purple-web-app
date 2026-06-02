import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';
import socket from '../lib/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('admin_user');
    return s ? JSON.parse(s) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      api.get('/auth/me').then(r => {
        if (r.data.user?.role !== 'admin') { logout(); return; }
        setUser(r.data.user);
        socket.connect();
        socket.emit('join_admin');
      }).catch(() => logout()).finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (data) => {
    const res = await api.post('/auth/login', data);
    const { token, user } = res.data;
    if (user.role !== 'admin') throw new Error('Not an admin account');
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_user', JSON.stringify(user));
    setUser(user);
    socket.connect();
    socket.emit('join_admin');
    return user;
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setUser(null);
    socket.disconnect();
  };

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
