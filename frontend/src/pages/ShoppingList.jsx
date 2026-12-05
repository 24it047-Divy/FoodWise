import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function ShoppingList() {
  const [items, setItems] = useState([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Dairy');
  const [newItemQuantity, setNewItemQuantity] = useState('1');
  const [loading, setLoading] = useState(true);
  const [restocking, setRestocking] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchShoppingList();
  }, []);

  const fetchShoppingList = async () => {
    try {
      const { data } = await api.get('/shopping');
      setItems(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    try {
      const { data } = await api.post('/shopping', {
        name: newItemName,
        category: newItemCategory,
        quantity: newItemQuantity
      });
      setItems([data, ...items]);
      setNewItemName('');
      setNewItemQuantity('1');
    } catch (err) {
      alert('Failed to add item to shopping list');
    }
  };

  const handleToggleBought = async (id, currentStatus) => {
    try {
      const { data } = await api.put(`/shopping/${id}`, { isBought: !currentStatus });
      setItems(items.map(item => item._id === id ? data : item));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await api.delete(`/shopping/${id}`);
      setItems(items.filter(item => item._id !== id));
    } catch (err) {
      alert('Failed to delete item');
    }
  };

  const handleRestockToInventory = async () => {
    const boughtCount = items.filter(i => i.isBought).length;
    if (boughtCount === 0) {
      alert('Please check off at least 1 bought item to restock into inventory.');
      return;
    }

    if (!window.confirm(`Move ${boughtCount} checked items into your Food Inventory?`)) return;

    setRestocking(true);
    try {
      const { data } = await api.post('/shopping/restock');
      setMessage(`🎉 ${data.message}`);
      setRestocking(false);
      fetchShoppingList();
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to restock items into inventory.');
      setRestocking(false);
    }
  };

  const boughtCount = items.filter(i => i.isBought).length;

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Smart Grocery Re-Stock</h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Track items to buy and transfer checked items directly into your Food Inventory
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handleRestockToInventory}
            className="btn btn-primary"
            disabled={restocking || boughtCount === 0}
            style={{ padding: '0.65rem 1.1rem' }}
          >
            {restocking ? 'Restocking...' : `📦 Move Checked (${boughtCount}) to Inventory →`}
          </button>
        </div>
      </div>

      {message && (
        <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          {message}
        </div>
      )}

      {/* Add Item Form Bar */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.75rem' }}>
        <form onSubmit={handleAddItem} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 2, minWidth: '200px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="➕ Add grocery item (e.g. Organic Eggs, Almond Milk)..."
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              required
            />
          </div>

          <div style={{ flex: 1, minWidth: '130px' }}>
            <select
              className="form-select"
              value={newItemCategory}
              onChange={(e) => setNewItemCategory(e.target.value)}
            >
              <option value="Dairy">🥛 Dairy</option>
              <option value="Produce">🥦 Produce</option>
              <option value="Meat/Fish">🥩 Meat/Fish</option>
              <option value="Bakery">🍞 Bakery</option>
              <option value="Pantry">📦 Pantry</option>
              <option value="Frozen">🧊 Frozen</option>
              <option value="Beverages">🧃 Beverages</option>
              <option value="Snacks">🍿 Snacks</option>
            </select>
          </div>

          <div style={{ width: '90px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Qty"
              value={newItemQuantity}
              onChange={(e) => setNewItemQuantity(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '0.7rem 1.25rem' }}>
            Add Item
          </button>
        </form>
      </div>

      {/* Shopping List Container */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.85rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>🛒 Shopping List ({items.length} Items)</h3>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-sub)' }}>
            {boughtCount} of {items.length} marked as bought
          </span>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-sub)' }}>Loading shopping list...</p>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🛒</div>
            <h3>Shopping List is Empty</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
              Add items above or consume inventory products to automatically trigger re-stock suggestions.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {items.map((item) => (
              <div
                key={item._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                  background: item.isBought ? 'rgba(16, 185, 129, 0.06)' : 'var(--bg-input)',
                  border: '1px solid',
                  borderColor: item.isBought ? 'rgba(16, 185, 129, 0.3)' : 'var(--border)',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={item.isBought}
                    onChange={() => handleToggleBought(item._id, item.isBought)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--primary)' }}
                  />
                  <div>
                    <span style={{
                      fontWeight: '700',
                      fontSize: '0.95rem',
                      textDecoration: item.isBought ? 'line-through' : 'none',
                      color: item.isBought ? 'var(--text-muted)' : 'var(--text-main)'
                    }}>
                      {item.name}
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.15rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{item.quantity || '1'}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: '600' }}>• {item.category || 'Pantry'}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteItem(item._id)}
                  className="btn btn-danger"
                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                  title="Remove from shopping list"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
