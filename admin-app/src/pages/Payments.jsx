import { useState, useEffect } from 'react';
import api from '../lib/axios';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  useEffect(()=>{ api.get('/payments/admin/all').then(r=>setPayments(r.data.payments||[])); },[]);

  return (
    <div>
      <h1 className="page-title">Payments</h1>
      <div className="card">
        <div className="table-wrap">
          <table><thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {payments.length===0
              ? <tr><td colSpan={6} style={{textAlign:'center',padding:32,color:'var(--text-muted)'}}>No payments yet</td></tr>
              : payments.map(p=>(
                <tr key={p.id}>
                  <td style={{fontWeight:600}}>#{p.order_id?.slice(-6).toUpperCase()}</td>
                  <td>{p.orders?.customer?.name||'—'}</td>
                  <td style={{fontWeight:700,color:'var(--primary)'}}>₹{p.amount}</td>
                  <td style={{color:'var(--text-muted)'}}>{p.method||'Online'}</td>
                  <td><span className={`badge ${p.status==='paid'?'badge-green':p.status==='failed'?'badge-red':'badge-orange'}`}>{p.status}</span></td>
                  <td style={{fontSize:12,color:'var(--text-muted)'}}>{new Date(p.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))
            }
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
