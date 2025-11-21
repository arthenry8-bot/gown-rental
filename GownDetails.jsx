import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';

export default function GownDetails(){
  const { id } = useParams();
  const [gown, setGown] = useState(null);
  const [form, setForm] = useState({ full_name:'', phone:'', email:'', start_date:'', end_date:'' });
  const [loading, setLoading] = useState(true);

  useEffect(()=>{ fetchGown(); }, [id]);

  async function fetchGown(){
    try {
      const res = await api.get(`/gowns/${id}`);
      setGown(res.data);
    } catch (err) {
      console.error(err);
      setGown(null);
    } finally { setLoading(false); }
  }

  async function reserve(e){
    e.preventDefault();
    try {
      const payload = {
        customer: { full_name: form.full_name, phone: form.phone, email: form.email },
        gown_id: Number(id),
        start_date: form.start_date,
        end_date: form.end_date
      };
      const res = await api.post('/rentals/reserve', payload);
      if (res.data.success) {
        alert('Reserved successfully! Rental ID: ' + res.data.rentalId);
        setForm({ full_name:'', phone:'', email:'', start_date:'', end_date:'' });
      } else {
        alert(res.data.error || 'Reservation failed');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Reservation failed');
    }
  }

  if (loading) return <div>Loading...</div>;
  if (!gown) return <div>Gown not found.</div>;

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
      <div>
        <img src={gown.image_url || 'https://via.placeholder.com/500x700?text=No+Image'} alt={gown.name} style={{width:'100%',borderRadius:8}} />
      </div>
      <div>
        <h2>{gown.name}</h2>
        <p style={{color:'var(--muted)'}}>{gown.category} • {gown.color} • {gown.size}</p>
        <p><strong>Rental: ₱{Number(gown.rental_price || gown.price || 0).toFixed(2)}</strong></p>
        <p>Status: <strong>{gown.status}</strong></p>

        <h3>Reserve (Pay on pickup)</h3>
        <form className="form" onSubmit={reserve}>
          <input className="input" placeholder="Full name" value={form.full_name} onChange={e=>setForm({...form, full_name:e.target.value})} required />
          <input className="input" placeholder="Phone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} />
          <input className="input" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} />
          <label>Start date</label>
          <input className="input" type="date" value={form.start_date} onChange={e=>setForm({...form, start_date:e.target.value})} required />
          <label>End date</label>
          <input className="input" type="date" value={form.end_date} onChange={e=>setForm({...form, end_date:e.target.value})} required />
          <button className="btn" type="submit">Reserve</button>
        </form>
      </div>
    </div>
  );
}
