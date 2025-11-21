import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function GownsManage() {
  const [gowns, setGowns] = useState([]);
  const [form, setForm] = useState({
    name: '',
    category: '',
    color: '',
    size: '',
    rental_price: '',
    deposit_price: '',
    image_url: ''
  });

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => { fetchGowns(); }, []);

  async function fetchGowns() {
    try {
      const res = await api.get('/gowns');
      setGowns(res.data);
    } catch (e) {
      console.error(e);
      setGowns([]);
    }
  }

  // 🔵 UPLOAD IMAGE TO BACKEND
  async function uploadImage() {
    if (!file) return "";

    const fd = new FormData();
    fd.append("image", file);

    const res = await api.post("/gowns/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" }
    });

    return res.data.url; // returned URL from backend
  }

  // 🔵 ADD NEW GOWN (with uploaded image)
  async function addGown(e) {
    e.preventDefault();

    let imageUrl = "";

    if (file) {
      imageUrl = await uploadImage(); // upload then get URL
    }

    const payload = {
      name: form.name,
      category: form.category,
      color: form.color,
      size: form.size,
      rental_price: form.rental_price || 0,
      deposit_price: form.deposit_price || 0,
      image_url: imageUrl
    };

    try {
      await api.post('/gowns', payload);
      setForm({ name: '', category: '', color: '', size: '', rental_price: '', deposit_price: '', image_url: '' });
      setFile(null);
      setPreview(null);
      fetchGowns();
    } catch (err) {
      console.error(err);
      alert('Failed to add gown');
    }
  }

  async function deleteGown(id) {
    if (!confirm('Delete this gown?')) return;
    try {
      await api.delete('/gowns/' + id);
      fetchGowns();
    } catch (e) {
      alert('Delete failed');
    }
  }

  return (
    <div>
      <h2>Gowns Management</h2>

      {/* ADD FORM */}
      <form onSubmit={addGown} className="card" style={{ marginBottom: 12 }}>

        <input className="input" placeholder="Name"
          value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />

        <input className="input" placeholder="Category"
          value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />

        <input className="input" placeholder="Color"
          value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} />

        <input className="input" placeholder="Size"
          value={form.size} onChange={e => setForm({ ...form, size: e.target.value })} />

        <input className="input" placeholder="Rental price" type="number" step="0.01"
          value={form.rental_price} onChange={e => setForm({ ...form, rental_price: e.target.value })} />

        <input className="input" placeholder="Deposit price" type="number" step="0.01"
          value={form.deposit_price} onChange={e => setForm({ ...form, deposit_price: e.target.value })} />

        {/* IMAGE UPLOAD */}
        <input
          type="file"
          accept="image/*"
          onChange={e => {
            const f = e.target.files[0];
            setFile(f);
            setPreview(URL.createObjectURL(f));
          }}
        />

        {preview && (
          <img src={preview} alt="preview" style={{ width: 100, marginTop: 8, borderRadius: 6 }} />
        )}

        <div style={{ marginTop: 8 }}>
          <button className="btn" type="submit">Add Gown</button>
        </div>
      </form>

      {/* TABLE */}
      <table className="table">
        <thead>
          <tr>
            <th>Img</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {gowns.map(g => (
            <tr key={g.id}>
              <td>
                <img
                  src={g.image_url || 'https://via.placeholder.com/80'}
                  alt=""
                  style={{ width: 80, borderRadius: 6 }}
                />
              </td>
              <td>{g.name}</td>
              <td>{g.category}</td>
              <td>₱{Number(g.rental_price || 0).toFixed(2)}</td>
              <td>{g.status}</td>
              <td>
                <button className="btn small" onClick={() => deleteGown(g.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
}
