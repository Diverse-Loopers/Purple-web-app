import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';
import socket from '../lib/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pan_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pan_token');
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          setUser(res.data.user);
          localStorage.setItem('pan_user', JSON.stringify(res.data.user));
          // Connect socket
          socket.connect();
          if (res.data.user?.role === 'admin') socket.emit('join_admin');
        })
        .catch(() => {
          localStorage.removeItem('pan_token');
          localStorage.removeItem('pan_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (data) => {
    const res = await api.post('/auth/login', data);
    const { token, user } = res.data;
    localStorage.setItem('pan_token', token);
    localStorage.setItem('pan_user', JSON.stringify(user));
    setUser(user);
    socket.connect();
    return user;
  };

  const register = async (data) => {
    const res = await api.post('/auth/register', data);
    const { token, user } = res.data;
    localStorage.setItem('pan_token', token);
    localStorage.setItem('pan_user', JSON.stringify(user));
    setUser(user);
    socket.connect();
    return user;
  };

  const logout = () => {
    localStorage.removeItem('pan_token');
    localStorage.removeItem('pan_user');
    setUser(null);
    socket.disconnect();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
