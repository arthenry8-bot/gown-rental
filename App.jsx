import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './pages/components/Header.jsx'; // correct import

// Customer pages
import Browse from './pages/Customer/Browse.jsx';
import GownDetails from './pages/Customer/GownDetails.jsx';

// Admin pages
import AdminDashboard from './pages/Admin/Dashboard.jsx';
import GownsManage from './pages/Admin/GownsManage.jsx';
import RentalsManage from './pages/Admin/RentalsManage.jsx';

export default function App() {
  return (
    <div className="app">
      <Header />

      <main className="container">
        <Routes>
          {/* Customer pages */}
          <Route path="/" element={<Browse />} />
          <Route path="/gown/:id" element={<GownDetails />} />

          {/* Admin pages */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/gowns" element={<GownsManage />} />
          <Route path="/admin/rentals" element={<RentalsManage />} />
        </Routes>
      </main>
    </div>
  );
}
