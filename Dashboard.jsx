import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminDashboard(){
  return (
    <div>
      <h2>Admin Dashboard</h2>
      <div style={{display:'flex',gap:12,marginBottom:12}}>
        <div className="card">Total Gowns: <strong>--</strong></div>
        <div className="card">Total Rentals: <strong>--</strong></div>
        <div className="card">Pending Payments: <strong>--</strong></div>
      </div>
      <div>
        <Link to="/admin/gowns"><button className="btn">Manage Gowns</button></Link>
        <Link to="/admin/rentals" style={{marginLeft:8}}><button className="btn secondary">Manage Rentals</button></Link>
      </div>
    </div>
  );
}
