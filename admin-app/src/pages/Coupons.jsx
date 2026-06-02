import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiToggleLeft, FiToggleRight } from 'react-icons/fi';

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ code:'', discount_type:'flat', discount_value:'', min_order:'', max_discount:'', max_uses:100, expires_at:'' });
  const fetch = async () => { const r = await api.get('/admin/coupons'); setCoupons(r.data.coupons||[]); };
  useEffect(()=>{ fetch(); },[]);
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  const handleSave = async (e) => {
    e.preventDefault();
    try { await api.post('/admin/coupons', form); toast.success('Coupon created!'); setShowModal(false); fetch(); }
    catch(err) { toast.error(err.response?.data?.error||'Failed'); }
  };

  const toggle = async (id) => {
    await api.patch(`/admin/coupons/${id}/toggle`);
    toast.success('Coupon toggled!'); fetch();
  };

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h1 className="page-title" style={{marginBottom:0}}>Coupons</h1>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}><FiPlus/> Create Coupon</button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table><thead><tr><th>Code</th><th>Type</th><th>Discount</th><th>Min Order</th><th>Uses</th><th>Expires</th><th>Status</th><th>Toggle</th></tr></thead>
          <tbody>
            {coupons.length===0
              ? <tr><td colSpan={8} style={{textAlign:'center',padding:32,color:'var(--text-muted)'}}>No coupons yet</td></tr>
              : coupons.map(c=>(
                <tr key={c.id}>
                  <td><span style={{fontFamily:'monospace',fontWeight:700,fontSize:13,color:'var(--primary)'}}>{c.code}</span></td>
                  <td style={{textTransform:'capitalize'}}>{c.discount_type}</td>
                  <td>{c.discount_type==='flat'?`₹${c.discount_value}`:`${c.discount_value}%`}</td>
                  <td>₹{c.min_order||0}</td>
                  <td>{c.used_count}/{c.max_uses}</td>
                  <td style={{fontSize:12,color:'var(--text-muted)'}}>{c.expires_at?new Date(c.expires_at).toLocaleDateString('en-IN'):'Never'}</td>
                  <td><span className={`badge ${c.is_active?'badge-green':'badge-red'}`}>{c.is_active?'Active':'Off'}</span></td>
                  <td>
                    <button onClick={()=>toggle(c.id)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--primary)',fontSize:22}}>
                      {c.is_active?<FiToggleRight/>:<FiToggleLeft/>}
                    </button>
                  </td>
                </tr>
              ))
            }
          </tbody></table>
        </div>
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <motion.div className="modal" onClick={e=>e.stopPropagation()} initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}}>
            <div className="modal-header">
              <h2 className="modal-title">Create Coupon</h2>
              <button className="modal-close" onClick={()=>setShowModal(false)}><FiX/></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Code *</label><input className="form-input" required value={form.code} onChange={set('code')} placeholder="SAVE50" style={{textTransform:'uppercase'}}/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Type</label>
                  <select className="form-input" value={form.discount_type} onChange={set('discount_type')}>
                    <option value="flat">Flat (₹)</option>
                    <option value="percent">Percent (%)</option>
                  </select>
                </div>
                <div className="form-group"><label className="form-label">Discount Value *</label><input className="form-input" required type="number" value={form.discount_value} onChange={set('discount_value')} placeholder="50"/></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Min Order</label><input className="form-input" type="number" value={form.min_order} onChange={set('min_order')} placeholder="199"/></div>
                <div className="form-group"><label className="form-label">Max Uses</label><input className="form-input" type="number" value={form.max_uses} onChange={set('max_uses')}/></div>
              </div>
              <div className="form-group"><label className="form-label">Expires At</label><input className="form-input" type="datetime-local" value={form.expires_at} onChange={set('expires_at')}/></div>
              <button type="submit" className="btn btn-primary btn-full">Create Coupon</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
