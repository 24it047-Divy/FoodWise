import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function AddFood() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    quantity: '1',
    expiryDate: '',
    storageLocation: 'Refrigerator',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const setPresetDate = (daysToAdd) => {
    const d = new Date();
    d.setDate(d.getDate() + daysToAdd);
    setForm({ ...form, expiryDate: d.toISOString().split('T')[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.expiryDate) {
      setError('Please fill in required fields (Product Name and Expiry Date)');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/food', form);
      navigate('/inventory');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add product');
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '650px' }}>
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '0.4rem' }}>
          ➕ Add New Food Item
        </h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginBottom: '1.75rem' }}>
          Enter grocery product details to calculate expiry notifications
        </p>

        {error && (
          <div style={{ padding: '0.8rem 1rem', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.4)', borderRadius: '10px', color: 'var(--danger)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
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
              placeholder="e.g. Greek Yogurt, Whole Milk, Fresh Tomatoes"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input
                type="text"
                name="quantity"
                className="form-input"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 2 Bottles, 500g"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Storage Location</label>
              <select
                name="storageLocation"
                className="form-select"
                value={form.storageLocation}
                onChange={handleChange}
              >
                <option value="Refrigerator">❄️ Refrigerator</option>
                <option value="Pantry">📦 Pantry / Cupboard</option>
                <option value="Freezer">🧊 Freezer</option>
              </select>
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

            {/* Quick Expiry Date Preset Pills */}
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', alignSelf: 'center' }}>Presets:</span>
              <button type="button" onClick={() => setPresetDate(3)} className="btn btn-outline" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
                +3 Days
              </button>
              <button type="button" onClick={() => setPresetDate(7)} className="btn btn-outline" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
                +1 Week
              </button>
              <button type="button" onClick={() => setPresetDate(30)} className="btn btn-outline" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
                +1 Month
              </button>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.75rem' }}>
            <label className="form-label">Notes (Optional)</label>
            <textarea
              name="notes"
              className="form-textarea"
              rows="3"
              value={form.notes}
              onChange={handleChange}
              placeholder="e.g. Opened on Monday, store in airtight container"
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="button" onClick={() => navigate('/inventory')} className="btn btn-outline" style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
              {loading ? 'Saving Item...' : 'Save Food Item →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
