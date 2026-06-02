import { FiMapPin, FiPhone, FiMail, FiClock, FiHeart, FiInstagram, FiTwitter, FiFacebook } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-wave">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" />
        </svg>
      </div>

      <div className="footer-content">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="footer-logo-icon">🌿</span>
              <h3>Purvanchal Pan</h3>
            </div>
            <p className="footer-desc">
              Your favourite pan shop — now delivering premium pan, snacks & beverages at your doorstep in just 10 minutes!
            </p>
            <div className="footer-socials">
              <a href="#" className="social-link" aria-label="Instagram"><FiInstagram /></a>
              <a href="#" className="social-link" aria-label="Twitter"><FiTwitter /></a>
              <a href="#" className="social-link" aria-label="Facebook"><FiFacebook /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-links-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/orders">My Orders</Link></li>
              <li><Link to="/profile">My Profile</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="footer-links-col">
            <h4>Categories</h4>
            <ul>
              <li><Link to="/products?category=Pan">🍃 Pan</Link></li>
              <li><Link to="/products?category=Cigarettes">🚬 Cigarettes</Link></li>
              <li><Link to="/products?category=Soft Drinks">🥤 Soft Drinks</Link></li>
              <li><Link to="/products?category=Snacks">🍟 Snacks</Link></li>
              <li><Link to="/products?category=Biscuits">🍪 Biscuits</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-links-col">
            <h4>Contact Us</h4>
            <ul className="footer-contact">
              <li><FiMapPin className="contact-icon" /> Purvanchal, Uttar Pradesh</li>
              <li><FiPhone className="contact-icon" /> +91 99999 99999</li>
              <li><FiMail className="contact-icon" /> hello@purvanchalpan.com</li>
              <li><FiClock className="contact-icon" /> Open 7am – 11pm</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-inner">
            <p>© {new Date().getFullYear()} Purvanchal Pan Shop. All rights reserved.</p>
            <p className="footer-made-with">Made with <FiHeart className="heart-icon" /> in India</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
