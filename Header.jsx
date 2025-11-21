import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api.js';

export default function Header() {
  const navigate = useNavigate();

  async function logout() {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      /* ignore errors */
    }
    navigate('/');
    window.location.reload();
  }

  return (
    <header className="header">
      <div className="brand">
        <Link to="/">Gown Rental</Link>
      </div>

      <nav className="nav">
        <Link to="/">Browse</Link>
        <Link to="/admin">Admin</Link>
        <button className="btn small" onClick={logout}>Logout</button>
      </nav>
    </header>
  );
}
