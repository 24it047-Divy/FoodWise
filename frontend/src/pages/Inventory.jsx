import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import EditFoodModal from '../components/EditFoodModal';

export default function Inventory() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' by default (newest first)
  const [editingItem, setEditingItem] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const { data } = await api.get('/food');
      setItems(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleConsume = async (id, name) => {
    if (!window.confirm(`Mark "${name}" as consumed? (+50 Eco Points)`)) return;
    try {
      await api.post(`/food/${id}/consume`);
      setMessage(`🎉 Marked "${name}" as consumed! +50 Eco Points earned.`);
      fetchItems();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert('Failed to mark item as consumed');
    }
  };

  const handleAddToShopping = async (item) => {
    try {
      await api.post('/shopping', {
        name: item.name,
        category: item.category || 'Groceries',
        quantity: item.quantity || '1'
      });
      setMessage(`🛒 Added "${item.name}" to your Shopping List!`);
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert('Failed to add to shopping list');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this food product from your inventory?')) return;
    try {
      await api.delete(`/food/${id}`);
      setItems(items.filter((item) => item._id !== id));
    } catch (err) {
      alert('Failed to remove item');
    }
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const { data } = await api.post('/food/seed');
      setMessage(`✨ ${data.message}`);
      setSeeding(false);
      fetchItems();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert('Failed to seed sample groceries');
      setSeeding(false);
    }
  };

  const calculateDaysLeft = (expiryDate) => {
    const diff = new Date(expiryDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const filteredItems = items
    .filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesStorage = selectedStorage === 'All' || (item.storageLocation || '').toLowerCase() === selectedStorage.toLowerCase();
      const matchesCategory = selectedCategory === 'All' || (item.category || '').toLowerCase() === selectedCategory.toLowerCase();
      return matchesSearch && matchesStorage && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'recent') {
        // Most recently added first (newest createdAt or fallback to _id)
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (timeB !== timeA) return timeB - timeA;
        return (b._id || '').localeCompare(a._id || '');
      }
      if (sortBy === 'expiry') {
        return new Date(a.expiryDate) - new Date(b.expiryDate);
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

  return (
    <div className="page-container">
      {/* Title & Action header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Smart Food Inventory</h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            {sortBy === 'recent'
              ? `Recently added items at the top (${items.length} total items)`
              : sortBy === 'expiry'
              ? `Sorted by closest expiration date (${items.length} total items)`
              : `Sorted alphabetically (${items.length} total items)`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button onClick={handleSeedData} className="btn btn-outline" disabled={seeding}>
            {seeding ? 'Seeding...' : '✨ Load Sample Groceries'}
          </button>
          <Link to="/add-food" className="btn btn-primary">
            + Add New Product
          </Link>
        </div>
      </div>

      {message && (
        <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          {message}
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <div className="glass-card" style={{ padding: '1.1rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.85rem' }}>
          <div style={{ flex: 1, minWidth: '220px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="🔍 Search food by name (e.g. Milk, Cheese)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '0.65rem 1rem' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', maxWidth: '100%' }}>
            {['All', 'Refrigerator', 'Freezer', 'Pantry'].map((loc) => (
              <button
                key={loc}
                onClick={() => setSelectedStorage(loc)}
                style={{
                  background: selectedStorage === loc ? 'var(--primary)' : 'transparent',
                  color: selectedStorage === loc ? '#ffffff' : 'var(--text-sub)',
                  border: '1px solid',
                  borderColor: selectedStorage === loc ? 'var(--primary)' : 'var(--border)',
                  padding: '0.45rem 0.8rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  whiteSpace: 'nowrap'
                }}
              >
                {loc}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginLeft: 'auto' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)', fontWeight: '600' }}>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-select"
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem', width: 'auto', borderRadius: '8px' }}
            >
              <option value="recent">🕒 Recently Added First</option>
              <option value="expiry">⏳ Expiring Soonest</option>
              <option value="name">🔤 Name (A - Z)</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
          {['All', 'Dairy', 'Produce', 'Meat/Fish', 'Bakery', 'Pantry', 'Frozen', 'Beverages', 'Snacks'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                color: selectedCategory === cat ? 'var(--accent)' : 'var(--text-muted)',
                border: '1px solid',
                borderColor: selectedCategory === cat ? 'var(--accent)' : 'transparent',
                padding: '0.3rem 0.65rem',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: '600',
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="glass-card" style={{ padding: '1rem 1.25rem' }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-sub)' }}>Loading inventory...</p>
        ) : filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.6rem' }}>🧺</div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>No Food Items Found</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
              {search ? 'No items match your search filter.' : 'Your inventory is currently empty.'}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button onClick={handleSeedData} className="btn btn-outline">✨ Load Sample Groceries</button>
              <Link to="/add-food" className="btn btn-primary">Add Product Now</Link>
            </div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Storage</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const days = calculateDaysLeft(item.expiryDate);
                  return (
                    <tr key={item._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '0.95rem' }}>{item.name}</strong>
                          {((item.createdAt && (Date.now() - new Date(item.createdAt).getTime() < 24 * 60 * 60 * 1000)) ||
                            (item.notes && item.notes.includes('Restock'))) && (
                            <span style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.15)', color: 'var(--accent)', fontWeight: '700', border: '1px solid rgba(56, 189, 248, 0.3)' }}>
                              🆕 Recent
                            </span>
                          )}
                        </div>
                        {item.notes && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.notes}</div>}
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>{item.category || 'Pantry'}</span>
                      </td>
                      <td>{item.quantity || '1'}</td>
                      <td>
                        <span style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(255,255,255,0.06)', fontSize: '0.8rem' }}>
                          {item.storageLocation || 'Pantry'}
                        </span>
                      </td>
                      <td>{new Date(item.expiryDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td>
                        {days <= 1 ? (
                          <span className="status-badge badge-urgent">🔴 {days < 0 ? 'Expired' : 'Expires Tomorrow'}</span>
                        ) : days <= 3 ? (
                          <span className="status-badge badge-soon">🟠 {days} Days Left</span>
                        ) : (
                          <span className="status-badge badge-safe">🟢 {days} Days Left</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => handleConsume(item._id, item.name)}
                            className="btn btn-primary"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem' }}
                            title="Mark as Consumed (+50 Eco Points)"
                          >
                            Consume 🍽️
                          </button>
                          <button
                            onClick={() => setEditingItem(item)}
                            className="btn btn-outline"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem' }}
                            title="Edit Details"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleAddToShopping(item)}
                            className="btn btn-outline"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem' }}
                            title="Add to Shopping List"
                          >
                            🛒 Re-Stock
                          </button>
                          <button
                            onClick={() => {
                              const waText = encodeURIComponent(`Hi! I have surplus "${item.name}" (${item.quantity || '1'}) expiring on ${new Date(item.expiryDate).toLocaleDateString()}. Let me know if you want it! (Shared via FoodWise)`);
                              window.open(`https://api.whatsapp.com/send?text=${waText}`, '_blank');
                            }}
                            className="btn btn-outline"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem', borderColor: 'rgba(16, 185, 129, 0.4)', color: 'var(--primary)' }}
                            title="Share on WhatsApp"
                          >
                            📱 WhatsApp Share
                          </button>
                          <button
                            onClick={() => navigate('/community')}
                            className="btn btn-outline"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem' }}
                            title="Share with Community"
                          >
                            🤝 Community
                          </button>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="btn btn-danger"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem' }}
                            title="Delete Item"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Food Modal */}
      {editingItem && (
        <EditFoodModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaveSuccess={() => {
            setMessage('✓ Item updated successfully!');
            fetchItems();
            setTimeout(() => setMessage(''), 4000);
          }}
        />
      )}
    </div>
  );
}
