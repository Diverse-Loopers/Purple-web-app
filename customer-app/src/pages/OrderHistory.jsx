import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import { FiPackage, FiChevronRight } from 'react-icons/fi';
import './OrderHistory.css';

const statusColor = {
  pending: 'status-pending', confirmed: 'status-confirmed',
  preparing: 'status-preparing', picked_up: 'status-picked_up',
  out_for_delivery: 'status-out_for_delivery', delivered: 'status-delivered',
  cancelled: 'status-cancelled',
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my').then(r => setOrders(r.data.orders || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="orders-page page">
      <div className="container">
        <h1 className="page-heading">My Orders</h1>

        {loading ? (
          <div className="orders-list">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 12 }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <span className="icon"><FiPackage size={48} /></span>
            <h3>No orders yet</h3>
            <p>Start shopping to see your orders here</p>
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order, i) => (
              <motion.div key={order.id}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}>
                <Link to={`/order/${order.id}`} className="order-card">
                  <div className="order-card-left">
                    <div className="order-icon-wrap"><FiPackage size={22} /></div>
                    <div>
                      <p className="order-id">#{order.id.slice(-8).toUpperCase()}</p>
                      <p className="order-items-count">
                        {order.order_items?.length || 0} item{order.order_items?.length !== 1 ? 's' : ''} · ₹{order.total}
                      </p>
                      <p className="order-date">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  </div>
                  <div className="order-card-right">
                    <span className={`status-pill ${statusColor[order.status] || 'status-pending'}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <FiChevronRight size={18} color="var(--text-muted)" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
