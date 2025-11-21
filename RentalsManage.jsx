import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function RentalsManage(){
  const [rentals, setRentals] = useState([]);

  useEffect(()=>{ fetch(); }, []);

  async function fetch(){
    try {
      const res = await api.get('/rentals');
      setRentals(res.data);
    } catch (err) { setRentals([]); }
  }

  async function markPaid(id){
    const amount = prompt('Enter paid amount:');
    if (amount == null) return;
    try {
      await api.put(`/rentals/${id}/pay`, { amount: Number(amount) });
      fetch();
    } catch (err) { alert('Failed'); }
  }

  async function markPickup(id){
    try { await api.put(`/rentals/${id}/pickup`); fetch(); } catch (e) { alert('Failed'); }
  }
  async function markReturn(id){
    try { await api.put(`/rentals/${id}/return`); fetch(); } catch (e) { alert('Failed'); }
  }

  function openReceipt(id){
    const url = `http://localhost:4000/api/rentals/${id}/receipt`;
    window.open(url, '_blank');
  }

  return (
    <div>
      <h2>Rentals Management</h2>
      <table className="table">
        <thead><tr><th>ID</th><th>Customer</th><th>Gown</th><th>Period</th><th>Total</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {rentals.map(r => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.customer_name}</td>
              <td>{r.gown_name}</td>
              <td>{r.start_date} → {r.end_date}</td>
              <td>₱{Number(r.total_amount).toFixed(2)}</td>
              <td>{r.payment_status}{r.paid_amount ? ` (₱${Number(r.paid_amount).toFixed(2)})` : ''}</td>
              <td>{r.rental_status}</td>
              <td>
                <button className="btn small" onClick={()=>markPaid(r.id)}>Mark Paid</button>
                <button className="btn small" onClick={()=>markPickup(r.id)}>Picked-up</button>
                <button className="btn small" onClick={()=>markReturn(r.id)}>Return</button>
                <button className="btn small" onClick={()=>openReceipt(r.id)}>Receipt</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
