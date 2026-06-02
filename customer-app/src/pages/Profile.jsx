import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { FiUser, FiPhone, FiMapPin, FiEdit2, FiLogOut } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './Profile.css';

export default function Profile() {
  const { user, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/auth/profile', form);
      toast.success('Profile updated!');
      setEditing(false);
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  };

  return (
    <div className="profile-page page">
      <div className="container">
        <div className="profile-header">
          <div className="profile-avatar">{user?.name?.[0]?.toUpperCase() || '?'}</div>
          <div>
            <h1 className="profile-name">{user?.name}</h1>
            <p className="profile-email">{user?.email || user?.phone}</p>
            <span className="tag tag-green">{user?.role}</span>
          </div>
        </div>

        <div className="profile-card">
          <div className="profile-card-header">
            <h3 className="card-section-title" style={{ marginBottom: 0 }}>Account Details</h3>
            <button className="edit-btn" onClick={() => setEditing(!editing)}>
              <FiEdit2 size={14} /> {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          <div className="form-group">
            <label className="form-label"><FiUser size={13} /> Full Name</label>
            {editing
              ? <input className="form-input" value={form.name} onChange={set('name')} />
              : <p className="profile-value">{user?.name || '—'}</p>
            }
          </div>
          <div className="form-group">
            <label className="form-label"><FiPhone size={13} /> Phone</label>
            {editing
              ? <input className="form-input" value={form.phone} onChange={set('phone')} type="tel" />
              : <p className="profile-value">{user?.phone || '—'}</p>
            }
          </div>
          <div className="form-group">
            <label className="form-label"><FiMapPin size={13} /> Default Address</label>
            {editing
              ? <textarea className="form-input" rows={2} value={form.address} onChange={set('address')} />
              : <p className="profile-value">{user?.address || 'No address saved'}</p>
            }
          </div>

          {editing && (
            <button className="btn btn-primary btn-full" onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>

        <div className="profile-links">
          <Link to="/orders" className="profile-link-item">
            📦 My Orders <span>→</span>
          </Link>
        </div>

        <button className="logout-btn" onClick={logout}>
          <FiLogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
}
