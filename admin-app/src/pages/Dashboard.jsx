import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import socket from '../lib/socket';
import { FiShoppingBag, FiDollarSign, FiUsers, FiClock } from 'react-icons/fi';
import './Dashboard.css';

const StatCard = ({ icon, label, value, color, change }) => (
  <motion.div className="stat-card card card-body"
    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
    <div className="stat-top">
      <div className="stat-icon" style={{ background: color + '22', color }}>{icon}</div>
      <span className="stat-change">{change}</span>
    </div>
    <p className="stat-value">{value}</p>
    <p className="stat-label">{label}</p>
  </motion.div>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = () => {
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/orders/admin/all?limit=5'),
    ]).then(([s, o]) => {
      setStats(s.data.stats);
      setRecentOrders(o.data.orders || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats();
    socket.on('new_order', fetchStats);
    socket.on('order_update', fetchStats);
    return () => { socket.off('new_order'); socket.off('order_update'); };
  }, []);

  const statusBadge = (s) => {
    const map = { pending: 'badge-orange', confirmed: 'badge-blue', preparing: 'badge-blue',
      picked_up: 'badge-blue', out_for_delivery: 'badge-blue', delivered: 'badge-green', cancelled: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s.replace(/_/g,' ')}</span>;
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="dashboard-page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stats-grid">
        <StatCard icon={<FiShoppingBag />} label="Total Orders" value={stats?.totalOrders || 0}
          color="#6366f1" change={`${stats?.todayOrders || 0} today`} />
        <StatCard icon={<FiDollarSign />} label="Total Revenue" value={`₹${stats?.totalRevenue?.toFixed(0) || 0}`}
          color="#F8C800" change={`₹${stats?.todayRevenue?.toFixed(0) || 0} today`} />
        <StatCard icon={<FiUsers />} label="Active Agents" value={stats?.activeAgents || 0}
          color="#22c55e" change="online" />
        <StatCard icon={<FiClock />} label="Pending Orders" value={stats?.pendingOrders || 0}
          color="#ef4444" change="needs attention" />
      </div>

      {/* Status breakdown */}
      <div className="dashboard-row">
        <div className="card card-body status-breakdown">
          <h3 className="section-title">Orders by Status</h3>
          <div className="status-bars">
            {Object.entries(stats?.statusCounts || {}).map(([status, count]) => (
              <div key={status} className="status-bar-row">
                <span className="status-bar-label">{status.replace(/_/g,' ')}</span>
                <div className="status-bar-track">
                  <div className="status-bar-fill"
                    style={{ width: `${Math.min((count / (stats?.totalOrders || 1)) * 100, 100)}%` }} />
                </div>
                <span className="status-bar-count">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card recent-orders-card">
          <div className="card-body" style={{ paddingBottom: 0 }}>
            <h3 className="section-title">Recent Orders</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr>
                <th>Order</th><th>Customer</th><th>Amount</th><th>Status</th>
              </tr></thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o.id}>
                    <td>#{o.id.slice(-6).toUpperCase()}</td>
                    <td>{o.customer?.name || '—'}</td>
                    <td>₹{o.total}</td>
                    <td>{statusBadge(o.status)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No orders yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
