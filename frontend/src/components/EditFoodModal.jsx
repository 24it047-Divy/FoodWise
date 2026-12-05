import { useState, useEffect } from 'react';
import api from '../api';

export default function EditFoodModal({ item, onClose, onSaveSuccess }) {
  const [form, setForm] = useState({
    name: '',
    category: 'Pantry',
    quantity: '1',
    storageLocation: 'Refrigerator',
    expiryDate: '',
    estimatedCost: '4.50',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      const formattedDate = item.expiryDate
        ? new Date(item.expiryDate).toISOString().split('T')[0]
        : '';

      setForm({
        name: item.name || '',
        category: item.category || 'Pantry',
        quantity: item.quantity || '1',
        storageLocation: item.storageLocation || 'Refrigerator',
        expiryDate: formattedDate,
        estimatedCost: item.estimatedCost ? String(item.estimatedCost) : '4.50',
        notes: item.notes || '',
      });
    }
  }, [item]);

  if (!item) return null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.expiryDate) {
      setError('Product Name and Expiry Date are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data } = await api.put(`/food/${item._id}`, form);
      setLoading(false);
      onSaveSuccess(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update food item');
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="glass-card modal-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '800' }}>✏️ Edit Product Details</h2>
          <button onClick={onClose} className="close-sidebar-btn">✕</button>
        </div>

        {error && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '10px', color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Food / Product Name *</label>
            <input
              type="text"
              name="name"
              className="form-input"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category" className="form-select" value={form.category} onChange={handleChange}>
                <option value="Dairy">🥛 Dairy & Eggs</option>
                <option value="Produce">🥦 Produce (Fruits/Veg)</option>
                <option value="Meat/Fish">🥩 Meat & Seafood</option>
                <option value="Bakery">🍞 Bakery & Bread</option>
                <option value="Pantry">📦 Pantry Staples</option>
                <option value="Frozen">🧊 Frozen Foods</option>
                <option value="Beverages">🧃 Beverages</option>
                <option value="Snacks">🍿 Snacks & Sweets</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input
                type="text"
                name="quantity"
                className="form-input"
                value={form.quantity}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Storage Location</label>
              <select name="storageLocation" className="form-select" value={form.storageLocation} onChange={handleChange}>
                <option value="Refrigerator">❄️ Refrigerator</option>
                <option value="Pantry">📦 Pantry / Cupboard</option>
                <option value="Freezer">🧊 Freezer</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Estimated Value (₹ INR)</label>
              <input
                type="number"
                step="5"
                name="estimatedCost"
                className="form-input"
                value={form.estimatedCost}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Expiry Date *</label>
            <input
              type="date"
              name="expiryDate"
              className="form-input"
              value={form.expiryDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Notes</label>
            <textarea
              name="notes"
              className="form-textarea"
              rows="2"
              value={form.notes}
              onChange={handleChange}
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-outline" style={{ padding: '0.6rem 1.1rem' }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.3rem' }} disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
