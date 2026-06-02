import { useState, useEffect } from 'react';
import api from '../lib/axios';

export default function Agents() {
  const [agents, setAgents] = useState([]);
  useEffect(()=>{ api.get('/admin/users?role=agent').then(r=>setAgents(r.data.users||[])); },[]);

  return (
    <div>
      <h1 className="page-title">Delivery Agents</h1>
      <div className="card">
        <div className="table-wrap">
          <table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Joined</th></tr></thead>
          <tbody>
            {agents.length===0
              ? <tr><td colSpan={5} style={{textAlign:'center',padding:32,color:'var(--text-muted)'}}>No agents registered yet</td></tr>
              : agents.map(a=>(
                <tr key={a.id}>
                  <td><div style={{display:'flex',alignItems:'center',gap:10}}>
                    <div style={{width:36,height:36,background:'var(--primary)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:14,color:'#1a1a1a'}}>{a.name?.[0]?.toUpperCase()}</div>
                    <span style={{fontWeight:600}}>{a.name}</span>
                  </div></td>
                  <td style={{color:'var(--text-muted)'}}>{a.email||'—'}</td>
                  <td>{a.phone||'—'}</td>
                  <td><span className={`badge ${a.is_active?'badge-green':'badge-red'}`}>{a.is_active?'Active':'Inactive'}</span></td>
                  <td style={{color:'var(--text-muted)',fontSize:12}}>{new Date(a.created_at).toLocaleDateString('en-IN')}</td>
                </tr>
              ))
            }
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
