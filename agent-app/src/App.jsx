import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import ActiveOrder from './pages/ActiveOrder';
import OrderDetail from './pages/OrderDetail';
import OTPVerify from './pages/OTPVerify';
import History from './pages/History';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children }) => {
  const { agent, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  return agent ? children : <Navigate to="/login" replace />;
};

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/',         icon: '🚴', label: 'Orders' },
    { path: '/history',  icon: '📋', label: 'History' },
    { path: '/profile',  icon: '👤', label: 'Profile' },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <button
          key={item.path}
          className={`bottom-nav-item ${isActive(item.path) ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

function AppContent() {
  const { agent } = useAuth();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <>
              <Routes>
                <Route path="/"               element={<ActiveOrder />} />
                <Route path="/order/:id"      element={<OrderDetail />} />
                <Route path="/order/:id/otp"  element={<OTPVerify />} />
                <Route path="/history"        element={<History />} />
                <Route path="/profile"        element={<Profile />} />
              </Routes>
              <BottomNav />
            </>
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return <AppContent />;
}
