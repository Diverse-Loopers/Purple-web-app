import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import socket from '../lib/socket';
import toast from 'react-hot-toast';

const NEXT_STATUS = {
  confirmed:        { next: 'preparing',        label: '🛒 Start Preparing',     color: '#8B5CF6' },
  preparing:        { next: 'picked_up',         label: '📦 Mark as Picked Up',   color: '#3B82F6' },
  picked_up:        { next: 'out_for_delivery',  label: '🏍️ Start Delivery',      color: '#0C831F' },
  out_for_delivery: { next: 'delivered',          label: '🔐 Verify OTP & Deliver', color: '#22C55E', otp: true },
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agent } = useAuth();
  const [order, setOrder]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [updating, setUpdating] = useState(false);
  const watchRef = useRef(null);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(r => setOrder(r.data.order))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));

    socket.emit('join_order', id);
    socket.on('order_update', (data) => {
      if (data.order) setOrder(data.order);
    });

    // Start broadcasting location when out for delivery
    return () => {
      socket.off('order_update');
      if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, [id]);

  useEffect(() => {
    if (order?.status === 'out_for_delivery') {
      watchRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          // Send location to socket
          socket.emit('agent_location', { orderId: id, agentId: agent?.id, lat, lng });
          // Persist to DB
          api.post('/delivery/update-location', { order_id: id, lat, lng }).catch(() => {});
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
    }
    return () => {
      if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, [order?.status]);

  const updateStatus = async () => {
    const config = NEXT_STATUS[order?.status];
    if (!config) return;

    if (config.otp) {
      // Navigate to OTP page for final delivery confirmation
      navigate(`/order/${id}/otp`);
      return;
    }

    setUpdating(true);
    try {
      const res = await api.patch(`/orders/${id}/status`, { status: config.next });
      setOrder(res.data.order);
      toast.success(`Status updated: ${config.next.replace(/_/g, ' ')}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const openMaps = () => {
    if (!order) return;
    const addr = encodeURIComponent(order.delivery_address);
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${addr}`, '_blank');
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!order) return (
    <div className="agent-page">
      <div className="empty-state"><span className="icon">📋</span><h3>Order not found</h3></div>
    </div>
  );

  const actionConfig = NEXT_STATUS[order.status];
  const itemCount = order.order_items?.reduce((s, i) => s + i.qty, 0) || 0;

  return (
    <div>
      {/* Header */}
      <div className="agent-header">
        <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', padding: '0 8px 0 0' }}>
          ←
        </button>
        <div style={{ flex: 1 }}>
          <div className="agent-header-title">Order #{order.id.slice(-8).toUpperCase()}</div>
          <div className="agent-header-sub">{new Date(order.created_at).toLocaleString()}</div>
        </div>
      </div>

      <div className="agent-page">
        {/* Customer Info */}
        <motion.div className="card" style={{ marginBottom: 16 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card-body">
            <p className="section-title">👤 Customer</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%',
                background: 'linear-gradient(135deg, #F8C800, #0C831F)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, flexShrink: 0,
              }}>👤</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  {order.customer?.name || 'Customer'}
                </div>
                {order.customer?.phone && (
                  <a href={`tel:${order.customer.phone}`} style={{ color: '#0C831F', fontSize: 13, fontWeight: 600 }}>
                    📞 {order.customer.phone}
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Delivery Address + Navigate */}
        <motion.div className="card" style={{ marginBottom: 16 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <p className="section-title" style={{ marginBottom: 0 }}>📍 Delivery Address</p>
              <button className="btn btn-primary btn-sm" onClick={openMaps}>
                🗺️ Navigate
              </button>
            </div>
            <div style={{
              background: 'var(--bg)', borderRadius: 10, padding: '12px 14px',
              fontSize: 14, fontWeight: 500, lineHeight: 1.5,
            }}>
              {order.delivery_address}
            </div>
            {order.notes && (
              <div style={{ marginTop: 10, padding: '8px 12px', background: '#fef9c3', borderRadius: 8, fontSize: 13, color: '#854d0e' }}>
                <strong>📝 Note:</strong> {order.notes}
              </div>
            )}
          </div>
        </motion.div>

        {/* Order Items */}
        <motion.div className="card" style={{ marginBottom: 16 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
          <div className="card-body">
            <p className="section-title">📦 Items ({itemCount})</p>
            {order.order_items?.map(item => (
              <div key={item.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {item.product_image
                    ? <img src={item.product_image} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                    : <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--secondary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🌿</div>
                  }
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{item.product_name}</div>
                    <div style={{ fontSize: 12, color: '#6B7280' }}>Qty: {item.qty} × ₹{item.unit_price}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: '#0C831F' }}>₹{item.total_price}</div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 8, fontWeight: 700, fontSize: 15 }}>
              <span>Total</span>
              <span style={{ color: '#0C831F' }}>₹{order.total}</span>
            </div>
          </div>
        </motion.div>

        {/* Action Button */}
        {actionConfig && order.status !== 'delivered' && order.status !== 'cancelled' && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <button
              className="btn btn-full btn-lg"
              style={{ background: actionConfig.color, color: '#fff', borderRadius: 14, boxShadow: `0 8px 24px ${actionConfig.color}44` }}
              onClick={updateStatus}
              disabled={updating}
            >
              {updating ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2, borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} />
                  Updating...
                </span>
              ) : actionConfig.label}
            </button>
          </motion.div>
        )}

        {order.status === 'delivered' && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 48 }}>🎉</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#22C55E', marginTop: 8 }}>Delivered Successfully!</div>
          </div>
        )}
      </div>
    </div>
  );
}
