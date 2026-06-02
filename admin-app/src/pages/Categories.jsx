import { useState, useEffect } from 'react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiPlus, FiX } from 'react-icons/fi';

export default function Categories() {
  const [cats, setCats] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', icon:'🌿', sort_order:0 });
  const fetch = async () => { const r = await api.get('/products/categories/all'); setCats(r.data.categories||[]); };
  useEffect(()=>{ fetch(); },[]);
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  const handleSave = async (e) => {
    e.preventDefault();
    try { await api.post('/products/categories', form); toast.success('Category added!'); setShowModal(false); fetch(); }
    catch { toast.error('Failed to add category'); }
  };

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h1 className="page-title" style={{marginBottom:0}}>Categories</h1>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}><FiPlus/> Add Category</button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table><thead><tr><th>Icon</th><th>Name</th><th>Sort Order</th><th>Status</th></tr></thead>
          <tbody>{cats.map(c=>(
            <tr key={c.id}>
              <td style={{fontSize:24}}>{c.icon||'🌿'}</td>
              <td style={{fontWeight:600}}>{c.name}</td>
              <td>{c.sort_order}</td>
              <td><span className="badge badge-green">Active</span></td>
            </tr>
          ))}</tbody></table>
        </div>
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <motion.div className="modal" onClick={e=>e.stopPropagation()} initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}}>
            <div className="modal-header">
              <h2 className="modal-title">Add Category</h2>
              <button className="modal-close" onClick={()=>setShowModal(false)}><FiX/></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Name *</label><input className="form-input" required value={form.name} onChange={set('name')} placeholder="Category name"/></div>
              <div className="form-group"><label className="form-label">Icon (emoji)</label><input className="form-input" value={form.icon} onChange={set('icon')} placeholder="🌿"/></div>
              <div className="form-group"><label className="form-label">Sort Order</label><input className="form-input" type="number" value={form.sort_order} onChange={set('sort_order')}/></div>
              <button type="submit" className="btn btn-primary btn-full">Add Category</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
