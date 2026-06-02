import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiX } from 'react-icons/fi';

export default function Banners() {
  const [banners, setBanners] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title:'', image_url:'', link:'', sort_order:0 });
  const fetch = async () => { const r = await api.get('/admin/banners'); setBanners(r.data.banners||[]); };
  useEffect(()=>{ fetch(); },[]);
  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.image_url) return toast.error('Image URL is required');
    try { await api.post('/admin/banners', form); toast.success('Banner added!'); setShowModal(false); fetch(); }
    catch { toast.error('Failed to add banner'); }
  };

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h1 className="page-title" style={{marginBottom:0}}>Banners</h1>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}><FiPlus/> Add Banner</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
        {banners.length===0
          ? <div style={{gridColumn:'1/-1',textAlign:'center',padding:48,color:'var(--text-muted)'}}>No banners yet. Add one to display on the home page.</div>
          : banners.map(b=>(
            <div key={b.id} className="card card-body" style={{display:'flex',flexDirection:'column',gap:12}}>
              <img src={b.image_url} alt={b.title||'Banner'} style={{width:'100%',height:140,objectFit:'cover',borderRadius:8}}
                onError={e=>e.target.style.display='none'}/>
              <p style={{fontWeight:600,fontSize:13}}>{b.title||'Untitled Banner'}</p>
              {b.link&&<p style={{fontSize:11,color:'var(--text-muted)'}}>{b.link}</p>}
              <span className={`badge ${b.is_active?'badge-green':'badge-red'}`}>{b.is_active?'Active':'Inactive'}</span>
            </div>
          ))
        }
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <motion.div className="modal" onClick={e=>e.stopPropagation()} initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}}>
            <div className="modal-header">
              <h2 className="modal-title">Add Banner</h2>
              <button className="modal-close" onClick={()=>setShowModal(false)}><FiX/></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={set('title')} placeholder="Banner title"/></div>
              <div className="form-group"><label className="form-label">Image URL *</label><input className="form-input" required value={form.image_url} onChange={set('image_url')} placeholder="https://..."/></div>
              {form.image_url&&<img src={form.image_url} style={{width:'100%',height:120,objectFit:'cover',borderRadius:8,marginBottom:12}} onError={e=>e.target.style.display='none'}/>}
              <div className="form-group"><label className="form-label">Link</label><input className="form-input" value={form.link} onChange={set('link')} placeholder="/products?category=..."/></div>
              <div className="form-group"><label className="form-label">Sort Order</label><input className="form-input" type="number" value={form.sort_order} onChange={set('sort_order')}/></div>
              <button type="submit" className="btn btn-primary btn-full">Add Banner</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
