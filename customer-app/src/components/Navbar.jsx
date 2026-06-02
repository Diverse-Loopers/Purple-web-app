import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import CartDrawer from './CartDrawer';
import { FiShoppingCart, FiUser, FiMenu, FiX, FiMapPin } from 'react-icons/fi';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner container">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <span className="logo-emoji">🌿</span>
            <span className="logo-text">Purvanchal <span className="logo-accent">Pan</span></span>
          </Link>

          {/* Delivery location */}
          <div className="navbar-location hide-mobile">
            <FiMapPin size={14} />
            <span>Delivering to <strong>your location</strong></span>
          </div>

          {/* Actions */}
          <div className="navbar-actions">
            {user ? (
              <div className="navbar-user hide-mobile">
                <Link to="/orders" className="nav-link">Orders</Link>
                <Link to="/profile" className="nav-link">{user.name?.split(' ')[0]}</Link>
                <button className="btn btn-sm btn-secondary" onClick={logout}>Logout</button>
              </div>
            ) : (
              <button className="btn btn-sm btn-primary hide-mobile" onClick={() => navigate('/auth')}>
                <FiUser size={14}/> Login
              </button>
            )}

            {/* Cart Button */}
            <button className="cart-btn" onClick={() => setCartOpen(true)}>
              <FiShoppingCart size={20} />
              {cartCount > 0 && (
                <motion.span
                  className="cart-badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  key={cartCount}
                >
                  {cartCount}
                </motion.span>
              )}
            </button>

            {/* Mobile menu */}
            <button className="menu-btn show-mobile" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <FiX size={22}/> : <FiMenu size={22}/>}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mobile-menu-links">
                <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
                <Link to="/products" onClick={() => setMenuOpen(false)}>Products</Link>
                {user ? (
                  <>
                    <Link to="/orders" onClick={() => setMenuOpen(false)}>My Orders</Link>
                    <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
                    <button onClick={() => { logout(); setMenuOpen(false); }}>Logout</button>
                  </>
                ) : (
                  <button onClick={() => { navigate('/auth'); setMenuOpen(false); }}>Login / Sign Up</button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
