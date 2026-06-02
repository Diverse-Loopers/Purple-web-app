import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';

const STATUS_COLOR = {
  delivered:        { bg: '#dcfce7', color: '#15803d', label: '✅ Delivered' },
  cancelled:        { bg: '#fee2e2', color: '#dc2626', label: '❌ Cancelled' },
  out_for_delivery: { bg: '#dbeafe', color: '#1d4ed8', label: '🏍️ On the Way' },
  picked_up:        { bg: '#ede9fe', color: '#7c3aed', label: '📦 Picked Up' },
  preparing:        { bg: '#ede9fe', color: '#7c3aed', label: '🛒 Preparing' },
  pending:          { bg: '#fef9c3', color: '#854d0e', label: '⏳ Pending' },
};

export default function History() {
  const { agent } = useAuth();
  const [orders, setOrders]       = useState([]);
  const [earnings, setEarnings]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [tab, setTab]             = useState('all'); // 'all' | 'today'

  useEffect(() => {
    Promise.all([
      api.get('/agent/history'),
      api.get('/agent/earnings'),
    ]).then(([h, e]) => {
      setOrders(h.data.orders || []);
      setEarnings(e.data);
    }).finally(() => setLoading(false));
  }, []);

  const today = new Date().toDateString();
  const displayOrders = tab === 'today'
    ? orders.filter(o => new Date(o.created_at).toDateString() === today)
    : orders;

  const totalEarnings = earnings?.total || 0;
  const todayEarnings = earnings?.today || 0;
  const totalDeliveries = orders.filter(o => o.status === 'delivered').length;

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      {/* Header */}
      <div className="agent-header">
        <div>
          <div className="agent-header-title">📋 Delivery History</div>
          <div className="agent-header-sub">{agent?.name}</div>
        </div>
      </div>

      <div className="agent-page">
        {/* Earnings Summary */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(135deg, #0C831F 0%, #064d12 100%)',
            borderRadius: 18, padding: '20px 20px 24px', marginBottom: 20,
            boxShadow: '0 8px 32px rgba(12,131,31,0.28)',
          }}
        >
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>TOTAL EARNINGS</p>
          <div style={{ fontSize: 36, fontWeight: 800, color: '#F8C800', marginBottom: 16 }}>
            ₹{totalEarnings.toFixed(0)}
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: '12px 14px' }}>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: 600 }}>TODAY</div>
              <div style={{ color: '#fff', fontSize: 18, fontWeight: 700, marginTop: 2 }}>₹{todayEarnings.toFixed(0)}</div>
            </div>
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: '12px 14px' }}>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: 600 }}>DELIVERIES</div>
              <div style={{ color: '#fff', fontSize: 18, fontWeight: 700, marginTop: 2 }}>{totalDeliveries}</div>
            </div>
          </div>
        </motion.div>

        {/* Filter Tabs */}
        <div style={{
          display: 'flex', gap: 8, marginBottom: 18,
          background: 'var(--surface)', borderRadius: 10, padding: 4,
        }}>
          {[{ key: 'all', label: 'All Orders' }, { key: 'today', label: "Today's" }].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                flex: 1, padding: '9px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
                background: tab === t.key ? 'var(--primary)' : 'transparent',
                color: tab === t.key ? '#1a1a1a' : 'var(--text-muted)',
                fontWeight: 700, fontSize: 13, transition: 'all 0.2s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {displayOrders.length === 0 ? (
          <div className="empty-state">
            <span className="icon">📋</span>
            <h3>No orders {tab === 'today' ? 'today' : 'yet'}</h3>
            <p>Your completed deliveries will appear here.</p>
          </div>
        ) : (
          displayOrders.map((order, i) => {
            const cfg = STATUS_COLOR[order.status] || STATUS_COLOR.pending;
            return (
              <motion.div
                key={order.id}
                className="card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{ marginBottom: 12 }}
              >
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        #{order.id.slice(-8).toUpperCase()}
                      </div>
                      <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
                        {new Date(order.created_at).toLocaleString([], {
                          month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        background: cfg.bg, color: cfg.color,
                        padding: '4px 10px', borderRadius: 50, fontSize: 11, fontWeight: 700,
                        display: 'block', marginBottom: 4,
                      }}>
                        {cfg.label}
                      </span>
                      <span style={{ fontWeight: 700, color: '#0C831F', fontSize: 15 }}>
                        ₹{order.total}
                      </span>
                    </div>
                  </div>
                  <div style={{
                    marginTop: 10, fontSize: 12, color: '#6B7280',
                    paddingTop: 10, borderTop: '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    <span>📍</span>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {order.delivery_address}
                    </span>
                    {order.status === 'delivered' && (
                      <span style={{ color: '#0C831F', fontWeight: 700, flexShrink: 0 }}>+₹30</span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
