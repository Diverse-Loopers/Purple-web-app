import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import socket from '../lib/socket';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending:          { color: '#F59E0B', label: 'Pending',          icon: '⏳' },
  confirmed:        { color: '#3B82F6', label: 'Confirmed',         icon: '✅' },
  preparing:        { color: '#8B5CF6', label: 'Preparing',         icon: '🛒' },
  picked_up:        { color: '#0C831F', label: 'Picked Up',         icon: '📦' },
  out_for_delivery: { color: '#0C831F', label: 'Out for Delivery',  icon: '🏍️' },
  delivered:        { color: '#22C55E', label: 'Delivered',         icon: '🎉' },
  cancelled:        { color: '#EF4444', label: 'Cancelled',         icon: '❌' },
};

export default function ActiveOrder() {
  const { agent } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    api.get('/agent/orders')
      .then(r => setOrders(r.data.orders || []))
      .catch(() => toast.error('Could not load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
    socket.on('new_order_assigned', () => {
      toast.success('🔔 New order assigned!', { duration: 5000 });
      fetchOrders();
    });
    socket.on('order_update', fetchOrders);
    return () => { socket.off('new_order_assigned'); socket.off('order_update'); };
  }, []);

  const activeOrders = orders.filter(o =>
    ['confirmed', 'preparing', 'picked_up', 'out_for_delivery'].includes(o.status)
  );
  const pendingOrders = orders.filter(o => o.status === 'pending');

  if (loading) return (
    <div className="loading-screen"><div className="spinner" /></div>
  );

  return (
    <div>
      {/* Header */}
      <div className="agent-header">
        <div>
          <div className="agent-header-title">🏍️ My Orders</div>
          <div className="agent-header-sub">Welcome, {agent?.name || 'Agent'}</div>
        </div>
        <div style={{
          background: activeOrders.length > 0 ? '#dcfce7' : '#f3f4f6',
          color: activeOrders.length > 0 ? '#15803d' : '#6B7280',
          padding: '6px 14px', borderRadius: 50, fontSize: 12, fontWeight: 700,
        }}>
          {activeOrders.length} Active
        </div>
      </div>

      <div className="agent-page">
        {/* Active Orders */}
        {activeOrders.length > 0 && (
          <section style={{ marginBottom: 24 }}>
            <p className="section-title">🔥 Active Deliveries</p>
            <AnimatePresence>
              {activeOrders.map((order, i) => (
                <OrderCard key={order.id} order={order} navigate={navigate} index={i} active />
              ))}
            </AnimatePresence>
          </section>
        )}

        {/* Pending (newly assigned) */}
        {pendingOrders.length > 0 && (
          <section style={{ marginBottom: 24 }}>
            <p className="section-title">📬 New Assignments</p>
            {pendingOrders.map((order, i) => (
              <OrderCard key={order.id} order={order} navigate={navigate} index={i} />
            ))}
          </section>
        )}

        {/* Empty */}
        {orders.length === 0 && (
          <motion.div
            className="empty-state"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          >
            <span className="icon">🏍️</span>
            <h3>No Orders Yet</h3>
            <p>You'll see assigned orders here once they come in.</p>
            <button className="btn btn-ghost btn-sm" onClick={fetchOrders} style={{ marginTop: 12 }}>
              🔄 Refresh
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function OrderCard({ order, navigate, index, active }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const itemCount = order.order_items?.reduce((s, i) => s + i.qty, 0) || 0;

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.06 }}
      style={{
        marginBottom: 14,
        border: active ? `2px solid ${cfg.color}44` : '1px solid var(--border)',
      }}
      onClick={() => navigate(`/order/${order.id}`)}
    >
      <div className="card-body">
        {/* Top row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              Order #{order.id.slice(-8).toUpperCase()}
            </div>
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
              {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          <span style={{
            background: cfg.color + '22', color: cfg.color,
            padding: '4px 12px', borderRadius: 50, fontSize: 12, fontWeight: 700,
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
            {cfg.icon} {cfg.label}
          </span>
        </div>

        {/* Address */}
        <div style={{
          background: 'var(--bg)', borderRadius: 10, padding: '10px 14px', marginBottom: 12,
          display: 'flex', alignItems: 'flex-start', gap: 8,
        }}>
          <span style={{ fontSize: 16, flexShrink: 0, marginTop: 2 }}>📍</span>
          <div>
            <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600, marginBottom: 2 }}>DELIVER TO</div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{order.delivery_address}</div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 13, color: '#6B7280' }}>
            {itemCount} item{itemCount !== 1 ? 's' : ''}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0C831F' }}>₹{order.total}</span>
            <span style={{
              background: 'var(--primary)', color: '#1a1a1a',
              padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 700,
            }}>
              View →
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
