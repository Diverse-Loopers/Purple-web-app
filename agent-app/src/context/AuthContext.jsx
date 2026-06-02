import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';
import socket from '../lib/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [agent, setAgent] = useState(() => {
    const saved = localStorage.getItem('agent_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('agent_token');
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          if (res.data.user?.role !== 'agent') throw new Error('Not an agent');
          setAgent(res.data.user);
          localStorage.setItem('agent_user', JSON.stringify(res.data.user));
          socket.connect();
          socket.emit('join_agent', res.data.user.id);
        })
        .catch(() => {
          localStorage.removeItem('agent_token');
          localStorage.removeItem('agent_user');
          setAgent(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async ({ email, password }) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data;
    if (user.role !== 'agent') throw new Error('This account is not a delivery agent.');
    localStorage.setItem('agent_token', token);
    localStorage.setItem('agent_user', JSON.stringify(user));
    setAgent(user);
    socket.connect();
    socket.emit('join_agent', user.id);
    return user;
  };

  const logout = () => {
    localStorage.removeItem('agent_token');
    localStorage.removeItem('agent_user');
    setAgent(null);
    socket.disconnect();
  };

  return (
    <AuthContext.Provider value={{ agent, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
