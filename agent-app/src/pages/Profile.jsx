import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { agent, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const infoItems = [
    { icon: '👤', label: 'Full Name',  value: agent?.name     || '—' },
    { icon: '📧', label: 'Email',      value: agent?.email    || '—' },
    { icon: '📞', label: 'Phone',      value: agent?.phone    || '—' },
    { icon: '🏷️', label: 'Role',       value: 'Delivery Agent'       },
    { icon: '📅', label: 'Member Since', value: agent?.created_at
        ? new Date(agent.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
        : '—' },
  ];

  return (
    <div>
      <div className="agent-header">
        <div className="agent-header-title">👤 My Profile</div>
      </div>

      <div className="agent-page">
        {/* Avatar Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{
            textAlign: 'center', marginBottom: 24,
            background: 'linear-gradient(135deg, #0C831F, #064d12)',
            borderRadius: 20, padding: '32px 20px 28px',
            boxShadow: '0 8px 32px rgba(12,131,31,0.25)',
          }}
        >
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, #F8C800, #e0b300)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, margin: '0 auto 14px',
            boxShadow: '0 4px 20px rgba(248,200,0,0.5)',
          }}>🏍️</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{agent?.name}</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
            Delivery Agent · Purvanchal Pan Shop
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.15)', borderRadius: 50,
            padding: '5px 14px', marginTop: 12,
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80' }} />
            <span style={{ color: '#fff', fontSize: 12, fontWeight: 600 }}>Active</span>
          </div>
        </motion.div>

        {/* Info List */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ marginBottom: 16 }}
        >
          {infoItems.map((item, i) => (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 20px',
                borderBottom: i < infoItems.length - 1 ? '1px solid var(--border)' : 'none',
              }}
            >
              <span style={{ fontSize: 20, flexShrink: 0 }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#1e1e1e', marginTop: 2 }}>
                  {item.value}
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* App Info */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          style={{ marginBottom: 16 }}
        >
          <div style={{ padding: '16px 20px' }}>
            <div style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 600, marginBottom: 12 }}>ABOUT</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>🌿</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>Purvanchal Pan Shop</div>
                  <div style={{ fontSize: 12, color: '#6B7280' }}>Agent App v1.0.0</div>
                </div>
              </div>
              <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: 50, fontSize: 11, fontWeight: 700 }}>
                Live
              </span>
            </div>
          </div>
        </motion.div>

        {/* Logout */}
        <motion.button
          className="btn btn-danger btn-full"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          onClick={handleLogout}
          style={{ borderRadius: 14, fontSize: 15, fontWeight: 700 }}
        >
          🚪 Logout
        </motion.button>
      </div>
    </div>
  );
}
