import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiLock, FiPhone, FiMail } from 'react-icons/fi';
import './Auth.css';

export default function Auth() {
  const [mode, setMode] = useState('login'); // login | register
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email || undefined, phone: form.phone || undefined, password: form.password });
        toast.success('Welcome back! 🌿');
      } else {
        if (!form.name) return toast.error('Name is required');
        await register({ name: form.name, email: form.email || undefined, phone: form.phone || undefined, password: form.password });
        toast.success('Account created! 🎉');
      }
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-banner">
        <div className="auth-banner-content">
          <div className="auth-logo">🌿</div>
          <h1 className="auth-brand">Purvanchal Pan</h1>
          <p className="auth-tagline">Your favourite pan shop — now at your doorstep in 10 minutes!</p>
          <div className="auth-features">
            {['⚡ 10-min delivery', '🌿 Fresh products', '💰 Best prices', '🔒 Secure payments'].map(f => (
              <div key={f} className="auth-feature">{f}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-form-section">
        <motion.div className="auth-card"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>

          {/* Tabs */}
          <div className="auth-tabs">
            {['login', 'register'].map(m => (
              <button key={m} className={`auth-tab ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.form key={mode} onSubmit={handleSubmit} className="auth-form"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}>

              {mode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div className="input-wrap">
                    <FiUser className="input-icon" />
                    <input className="form-input input-with-icon" placeholder="Your full name"
                      value={form.name} onChange={set('name')} required />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email or Phone</label>
                <div className="input-wrap">
                  <FiMail className="input-icon" />
                  <input className="form-input input-with-icon" placeholder="email@example.com"
                    value={form.email} onChange={set('email')} type="email" />
                </div>
                <div className="or-divider">or</div>
                <div className="input-wrap">
                  <FiPhone className="input-icon" />
                  <input className="form-input input-with-icon" placeholder="10-digit mobile number"
                    value={form.phone} onChange={set('phone')} type="tel" maxLength={10} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="input-wrap">
                  <FiLock className="input-icon" />
                  <input className="form-input input-with-icon" placeholder="••••••••"
                    value={form.password} onChange={set('password')} type="password" required minLength={6} />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? 'Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
              </button>

              <p className="auth-switch">
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button type="button" className="auth-switch-btn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
                  {mode === 'login' ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </motion.form>
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
