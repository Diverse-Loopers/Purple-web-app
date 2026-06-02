import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiGrid, FiShoppingBag, FiPackage, FiTag, FiUsers,
  FiCreditCard, FiPercent, FiImage, FiBarChart2, FiLogOut
} from 'react-icons/fi';
import './Sidebar.css';

const links = [
  { to: '/', icon: <FiGrid />, label: 'Dashboard' },
  { to: '/orders', icon: <FiShoppingBag />, label: 'Orders' },
  { to: '/products', icon: <FiPackage />, label: 'Products' },
  { to: '/categories', icon: <FiTag />, label: 'Categories' },
  { to: '/agents', icon: <FiUsers />, label: 'Agents' },
  { to: '/payments', icon: <FiCreditCard />, label: 'Payments' },
  { to: '/coupons', icon: <FiPercent />, label: 'Coupons' },
  { to: '/banners', icon: <FiImage />, label: 'Banners' },
  { to: '/analytics', icon: <FiBarChart2 />, label: 'Analytics' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">🌿</span>
        <div>
          <p className="sidebar-logo-text">Purvanchal Pan</p>
          <p className="sidebar-logo-sub">Admin Panel</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-icon">{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">{user?.name}</p>
            <p className="sidebar-user-role">Administrator</p>
          </div>
        </div>
        <button className="sidebar-logout" onClick={logout} title="Logout">
          <FiLogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
