import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import socket from '../lib/socket';
import './OrderTracking.css';

const STATUSES = [
  { key: 'pending', label: 'Order Placed', icon: '📋' },
  { key: 'confirmed', label: 'Confirmed', icon: '✅' },
  { key: 'preparing', label: 'Preparing', icon: '🛒' },
  { key: 'picked_up', label: 'Picked Up', icon: '🚴' },
  { key: 'out_for_delivery', label: 'On the Way', icon: '📍' },
  { key: 'delivered', label: 'Delivered', icon: '🎉' },
];

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [otp, setOtp] = useState(null);
  const [agentLocation, setAgentLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then(r => setOrder(r.data.order)).finally(() => setLoading(false));

    // Join order room for real-time updates
    socket.emit('join_order', id);
    socket.on('order_update', (data) => {
      if (data.order) setOrder(data.order);
    });
    socket.on('location_update', (loc) => setAgentLocation(loc));

    return () => {
      socket.off('order_update');
      socket.off('location_update');
    };
  }, [id]);

  useEffect(() => {
    if (order?.status === 'out_for_delivery' || order?.status === 'picked_up') {
      const fetchOtp = () => {
        api.get(`/otp/${id}`).then(r => {
          if (r.data.otp && !r.data.is_used) setOtp(r.data.otp);
        }).catch(() => {});
      };
      fetchOtp();
      // Retry every 5s in case OTP is generated slightly after status change
      const interval = setInterval(fetchOtp, 5000);
      return () => clearInterval(interval);
    }
  }, [order?.status, id]);

  const statusIdx = STATUSES.findIndex(s => s.key === order?.status);

  if (loading) return (
    <div className="container page">
      <div className="skeleton" style={{ height: 400, borderRadius: 16 }} />
    </div>
  );

  if (!order) return (
    <div className="container page">
      <div className="empty-state"><span className="icon">📋</span><h3>Order not found</h3></div>
    </div>
  );

  return (
    <div className="tracking-page page">
      <div className="container">
        <div className="tracking-header">
          <div>
            <h1 className="tracking-title">Order #{order.id.slice(-8).toUpperCase()}</h1>
            <p className="tracking-date">{new Date(order.created_at).toLocaleString()}</p>
          </div>
          <span className={`status-pill status-${order.status}`}>{order.status.replace(/_/g, ' ')}</span>
        </div>

        {/* Status Timeline */}
        <div className="tracking-card">
          <h3 className="card-section-title">Live Status</h3>
          <div className="status-timeline">
            {STATUSES.map((s, i) => {
              const done = i <= statusIdx;
              const active = i === statusIdx;
              return (
                <div key={s.key} className={`timeline-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                  <div className="step-left">
                    <motion.div
                      className="step-icon"
                      animate={active ? { scale: [1, 1.2, 1] } : {}}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      {done ? s.icon : <span className="step-circle" />}
                    </motion.div>
                    {i < STATUSES.length - 1 && <div className={`step-line ${done ? 'done' : ''}`} />}
                  </div>
                  <div className="step-info">
                    <p className="step-label">{s.label}</p>
                    {active && <p className="step-active-text">In progress...</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* OTP Display */}
        {otp && (order.status === 'out_for_delivery' || order.status === 'picked_up') && (
          <motion.div className="tracking-card otp-card"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <h3 className="card-section-title">🔐 Delivery OTP</h3>
            <p className="otp-desc">Share this OTP with your delivery agent to confirm delivery. <strong>Do not share with anyone else.</strong></p>
            <div className="otp-display">
              {otp.split('').map((d, i) => (
                <motion.span key={i} className="otp-digit"
                  initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}>
                  {d}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Order Items */}
        <div className="tracking-card">
          <h3 className="card-section-title">📦 Items</h3>
          {order.order_items?.map(item => (
            <div key={item.id} className="order-item-row">
              {item.product_image
                ? <img src={item.product_image} alt={item.product_name} className="order-item-img" />
                : <div className="order-item-img-ph">🌿</div>
              }
              <div className="order-item-info">
                <p className="order-item-name">{item.product_name}</p>
                <p className="order-item-qty">Qty: {item.qty} × ₹{item.unit_price}</p>
              </div>
              <span className="order-item-total">₹{item.total_price}</span>
            </div>
          ))}
        </div>

        {/* Bill Summary */}
        <div className="tracking-card">
          <h3 className="card-section-title">💰 Bill Details</h3>
          <div className="bill-row"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
          {order.discount > 0 && <div className="bill-row green"><span>Discount</span><span>-₹{order.discount}</span></div>}
          <div className="bill-row"><span>Delivery Fee</span><span>₹{order.delivery_fee}</span></div>
          <div className="divider" />
          <div className="bill-row total"><span>Total Paid</span><span>₹{order.total}</span></div>
        </div>

        {/* Delivery Address */}
        <div className="tracking-card">
          <h3 className="card-section-title">📍 Delivery Address</h3>
          <p className="delivery-address-text">{order.delivery_address}</p>
        </div>
      </div>
    </div>
  );
}
