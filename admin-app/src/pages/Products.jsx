import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const empty = { name:'',description:'',price:'',mrp:'',category_id:'',stock:'',unit:'piece',image_url:'',is_featured:false,is_active:true };
  const [form, setForm] = useState(empty);

  const fetch = async () => {
    setLoading(true);
    const [p,c] = await Promise.all([api.get('/products?limit=100'),api.get('/products/categories/all')]);
    setProducts(p.data.products||[]);
    setCategories(c.data.categories||[]);
    setLoading(false);
  };
  useEffect(()=>{ fetch(); },[]);

  const openCreate = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (p) => { setForm({...p,category_id:p.category_id||''}); setEditing(p.id); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/products/${editing}`, form);
      else await api.post('/products', form);
      toast.success(editing ? 'Product updated!' : 'Product created!');
      setShowModal(false); fetch();
    } catch(err) { toast.error(err.response?.data?.error||'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Product deleted'); fetch();
  };

  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));
  const setCheck = k => e => setForm(f=>({...f,[k]:e.target.checked}));

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h1 className="page-title" style={{marginBottom:0}}>Products</h1>
        <button className="btn btn-primary" onClick={openCreate}><FiPlus/> Add Product</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Featured</th><th>Active</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={7} style={{textAlign:'center',padding:32,color:'var(--text-muted)'}}>Loading...</td></tr>
              : products.map(p=>(
                <tr key={p.id}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      {p.image_url
                        ? <img src={p.image_url} alt="" style={{width:40,height:40,borderRadius:8,objectFit:'cover'}}/>
                        : <div style={{width:40,height:40,borderRadius:8,background:'var(--surface-2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18}}>🌿</div>
                      }
                      <div>
                        <p style={{fontWeight:600,fontSize:13}}>{p.name}</p>
                        <p style={{fontSize:11,color:'var(--text-muted)'}}>{p.unit}</p>
                      </div>
                    </div>
                  </td>
                  <td><span style={{fontSize:12,color:'var(--text-muted)'}}>{p.categories?.name||'—'}</span></td>
                  <td><span style={{fontWeight:700}}>₹{p.price}</span>{p.mrp&&<span style={{fontSize:11,color:'var(--text-muted)',marginLeft:4,textDecoration:'line-through'}}>₹{p.mrp}</span>}</td>
                  <td><span className={`badge ${p.stock>0?'badge-green':'badge-red'}`}>{p.stock}</span></td>
                  <td>{p.is_featured?'⭐':'—'}</td>
                  <td><span className={`badge ${p.is_active?'badge-green':'badge-red'}`}>{p.is_active?'Yes':'No'}</span></td>
                  <td>
                    <div style={{display:'flex',gap:8}}>
                      <button className="btn btn-sm btn-secondary" onClick={()=>openEdit(p)}><FiEdit2 size={12}/></button>
                      <button className="btn btn-sm btn-danger" onClick={()=>handleDelete(p.id)}><FiTrash2 size={12}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <motion.div className="modal" onClick={e=>e.stopPropagation()}
            initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}}>
            <div className="modal-header">
              <h2 className="modal-title">{editing?'Edit Product':'Add Product'}</h2>
              <button className="modal-close" onClick={()=>setShowModal(false)}><FiX/></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group"><label className="form-label">Name *</label><input className="form-input" required value={form.name} onChange={set('name')} placeholder="Product name"/></div>
              <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={2} value={form.description} onChange={set('description')} placeholder="Product description"/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Price *</label><input className="form-input" required type="number" value={form.price} onChange={set('price')} placeholder="0.00"/></div>
                <div className="form-group"><label className="form-label">MRP</label><input className="form-input" type="number" value={form.mrp} onChange={set('mrp')} placeholder="0.00"/></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Stock</label><input className="form-input" type="number" value={form.stock} onChange={set('stock')} placeholder="0"/></div>
                <div className="form-group"><label className="form-label">Unit</label><input className="form-input" value={form.unit} onChange={set('unit')} placeholder="piece"/></div>
              </div>
              <div className="form-group"><label className="form-label">Category</label>
                <select className="form-input" value={form.category_id} onChange={set('category_id')}>
                  <option value="">Select category</option>
                  {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Image URL</label><input className="form-input" value={form.image_url} onChange={set('image_url')} placeholder="https://..."/></div>
              <div style={{display:'flex',gap:16,marginBottom:16}}>
                <label style={{display:'flex',alignItems:'center',gap:8,fontSize:13,cursor:'pointer'}}>
                  <input type="checkbox" checked={form.is_featured} onChange={setCheck('is_featured')} style={{accentColor:'var(--primary)'}}/> Featured
                </label>
                <label style={{display:'flex',alignItems:'center',gap:8,fontSize:13,cursor:'pointer'}}>
                  <input type="checkbox" checked={form.is_active} onChange={setCheck('is_active')} style={{accentColor:'var(--primary)'}}/> Active
                </label>
              </div>
              <button type="submit" className="btn btn-primary btn-full">{editing?'Save Changes':'Add Product'}</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
