import { useState, useEffect } from 'react';
import api from '../lib/axios';
import socket from '../lib/socket';
import toast from 'react-hot-toast';
import { FiRefreshCw } from 'react-icons/fi';

const statusBadge = (s) => {
  const map = { pending:'badge-orange',confirmed:'badge-blue',preparing:'badge-blue',
    picked_up:'badge-blue',out_for_delivery:'badge-blue',delivered:'badge-green',cancelled:'badge-red'};
  return <span className={`badge ${map[s]||'badge-gray'}`}>{s.replace(/_/g,' ')}</span>;
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [agents, setAgents] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const [oRes, aRes] = await Promise.all([
        api.get(`/orders/admin/all${filter ? `?status=${filter}` : ''}`),
        api.get('/delivery/agents')
      ]);
      setOrders(oRes.data.orders || []);
      setAgents(aRes.data.agents || []);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [filter]);
  useEffect(() => {
    socket.on('new_order', fetchOrders);
    socket.on('order_update', fetchOrders);
    return () => { socket.off('new_order'); socket.off('order_update'); };
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success(`Order ${status.replace(/_/g,' ')}`);
      fetchOrders();
    } catch { toast.error('Failed to update status'); }
  };

  const assignAgent = async (orderId, agentId) => {
    try {
      await api.post(`/orders/${orderId}/assign`, { agent_id: agentId });
      toast.success('Agent assigned!');
      fetchOrders();
    } catch { toast.error('Failed to assign agent'); }
  };

  const statuses = ['','pending','confirmed','preparing','picked_up','out_for_delivery','delivered','cancelled'];

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <h1 className="page-title" style={{ marginBottom:0 }}>Orders</h1>
        <button className="btn btn-secondary btn-sm" onClick={fetchOrders}><FiRefreshCw size={14}/> Refresh</button>
      </div>

      <div style={{ display:'flex', gap:8, marginBottom:16, flexWrap:'wrap' }}>
        {statuses.map(s => (
          <button key={s} className={`btn btn-sm ${filter===s?'btn-primary':'btn-outline'}`}
            onClick={() => setFilter(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Order ID</th><th>Customer</th><th>Address</th><th>Items</th><th>Total</th>
              <th>Status</th><th>Agent</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>Loading...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>No orders found</td></tr>
              ) : orders.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight:600 }}>#{o.id.slice(-6).toUpperCase()}</td>
                  <td>
                    <p style={{ fontWeight:500 }}>{o.customer?.name||'—'}</p>
                    <p style={{ fontSize:11, color:'var(--text-muted)' }}>{o.customer?.phone}</p>
                  </td>
                  <td>
                    <p style={{ fontSize:12, maxWidth:180, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }} title={o.delivery_address}>
                      {o.delivery_address || '—'}
                    </p>
                  </td>
                  <td>{o.order_items?.reduce((s,i)=>s+i.qty,0)||0} items</td>
                  <td style={{ fontWeight:700 }}>₹{o.total}</td>
                  <td>{statusBadge(o.status)}</td>
                  <td>
                    {o.status === 'confirmed' || o.status === 'preparing' ? (
                      <select className="form-input" style={{ padding:'4px 8px', fontSize:12, width:140 }}
                        defaultValue="" onChange={e => e.target.value && assignAgent(o.id, e.target.value)}>
                        <option value="">Assign Agent</option>
                        {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                      </select>
                    ) : <span style={{ color:'var(--text-muted)', fontSize:12 }}>—</span>}
                  </td>
                  <td>
                    <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                      {o.status === 'pending' && <>
                        <button className="btn btn-sm btn-primary" onClick={() => updateStatus(o.id,'confirmed')}>Confirm</button>
                        <button className="btn btn-sm btn-danger" onClick={() => updateStatus(o.id,'cancelled')}>Cancel</button>
                      </>}
                      {o.status === 'confirmed' && (
                        <button className="btn btn-sm btn-secondary" onClick={() => updateStatus(o.id,'preparing')}>Preparing</button>
                      )}
                      {o.status === 'preparing' && (
                        <button className="btn btn-sm btn-secondary" onClick={() => updateStatus(o.id,'picked_up')}>Picked Up</button>
                      )}
                      {o.status === 'picked_up' && (
                        <button className="btn btn-sm btn-secondary" onClick={() => updateStatus(o.id,'out_for_delivery')}>Out for Delivery</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
