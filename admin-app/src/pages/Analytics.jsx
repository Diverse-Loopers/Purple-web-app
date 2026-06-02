import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import api from '../lib/axios';

export default function Analytics() {
  const [data, setData] = useState({ chartData:[], topProducts:[] });
  useEffect(()=>{ api.get('/admin/analytics').then(r=>setData(r.data)); },[]);

  return (
    <div>
      <h1 className="page-title">Analytics</h1>
      <div style={{display:'grid',gap:20}}>
        <div className="card card-body">
          <h3 style={{fontSize:14,fontWeight:700,marginBottom:20,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.5px'}}>Revenue Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{fontSize:11,fill:'var(--text-muted)'}} tickFormatter={d=>new Date(d).toLocaleDateString('en-IN',{month:'short',day:'numeric'})} />
              <YAxis tick={{fontSize:11,fill:'var(--text-muted)'}} tickFormatter={v=>`₹${v}`} />
              <Tooltip formatter={(v,n)=>[`₹${v}`,n]} contentStyle={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)'}}/>
              <Line type="monotone" dataKey="revenue" stroke="#F8C800" strokeWidth={2.5} dot={{fill:'#F8C800',r:4}} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card card-body">
          <h3 style={{fontSize:14,fontWeight:700,marginBottom:20,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.5px'}}>Orders Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{fontSize:11,fill:'var(--text-muted)'}} tickFormatter={d=>new Date(d).toLocaleDateString('en-IN',{month:'short',day:'numeric'})} />
              <YAxis tick={{fontSize:11,fill:'var(--text-muted)'}} allowDecimals={false} />
              <Tooltip contentStyle={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)'}} />
              <Bar dataKey="orders" fill="#0C831F" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {data.topProducts.length > 0 && (
          <div className="card card-body">
            <h3 style={{fontSize:14,fontWeight:700,marginBottom:16,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.5px'}}>Top Products by Qty Sold</h3>
            {data.topProducts.map((p,i)=>(
              <div key={i} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                <span style={{fontSize:13}}>{i+1}. {p.product_name}</span>
                <span style={{fontWeight:700,color:'var(--primary)'}}>{p.qty} sold</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
