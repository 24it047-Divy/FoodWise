import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [expiringCount, setExpiringCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [cooking, setCooking] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      const { data } = await api.get('/recipes');
      setRecipes(data.recipes || []);
      setExpiringCount(data.expiringIngredientsCount || 0);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleCookRecipe = async (recipe) => {
    if (!window.confirm(`Cook "${recipe.title}"? Exact ingredient quantities will be deducted from your inventory in real time!`)) return;

    setCooking(true);
    try {
      const { data } = await api.post('/recipes/cook', {
        recipeId: recipe.id,
        ingredientDeductions: recipe.ingredientDeductions
      });
      setSuccessMsg(data.message);
      setCooking(false);
      setSelectedRecipe(null);
      fetchRecipes();
      setTimeout(() => setSuccessMsg(''), 6000);
    } catch (err) {
      alert('Failed to update inventory in real time after cooking.');
      setCooking(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="hero-pill-tag" style={{ marginBottom: '0.4rem', fontSize: '0.8rem' }}>
            <span>🤖 FoodWise AI Recipe Engine</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Smart Anti-Waste Recipes</h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Recipes calculated using items currently expiring in your inventory ({expiringCount} priority items)
          </p>
        </div>
        <Link to="/inventory" className="btn btn-outline" style={{ padding: '0.6rem 1.1rem' }}>
          📦 View My Inventory
        </Link>
      </div>

      {successMsg && (
        <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          {successMsg}
        </div>
      )}

      {/* Recipe Cards Grid */}
      {loading ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-sub)' }}>Generating smart recipe recommendations...</p>
      ) : recipes.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🍳</div>
          <h3>No Recipes Generated</h3>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '0.2rem' }}>Add food items to your inventory to receive AI recipe suggestions!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {recipes.map((recipe) => (
            <div key={recipe.id} className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              {/* Recipe Badge Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span className="status-badge badge-safe" style={{ background: 'rgba(56, 189, 248, 0.12)', color: 'var(--accent)', borderColor: 'rgba(56, 189, 248, 0.3)' }}>
                  {recipe.cuisine}
                </span>
                <span className="status-badge badge-urgent" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--primary)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                  🎯 {recipe.availabilityScore}% Pantry Match
                </span>
              </div>

              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '0.4rem', lineHeight: '1.3' }}>
                {recipe.title}
              </h3>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginBottom: '1rem', flex: 1 }}>
                {recipe.description}
              </p>

              {/* Specs Pills */}
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>⏱️ {recipe.prepTime}</span>
                <span>•</span>
                <span>🔥 {recipe.calories}</span>
                <span>•</span>
                <span>👨‍🍳 {recipe.difficulty}</span>
              </div>

              {/* Real-Time Stock Deduction Preview */}
              <div style={{ marginBottom: '1.25rem', background: 'var(--bg-input)', padding: '0.75rem', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '0.4rem' }}>
                  ⚡ Real-Time Stock Deduction:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem' }}>
                  {recipe.ingredientDeductions?.map((deduct, i) => {
                    const breakdown = recipe.stockBreakdown?.find(b => b.itemName.toLowerCase().includes(deduct.name.toLowerCase()));
                    return (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>🔹 <strong>{deduct.name}</strong></span>
                        <span style={{ color: breakdown ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '600' }}>
                          Uses {deduct.deductQty} {breakdown ? `(Remains: ${breakdown.remainingQty})` : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card Actions */}
              <div style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto' }}>
                <button
                  onClick={() => setSelectedRecipe(recipe)}
                  className="btn btn-outline"
                  style={{ flex: 1, padding: '0.55rem 0.8rem', fontSize: '0.85rem' }}
                >
                  View Recipe 📖
                </button>
                <button
                  onClick={() => handleCookRecipe(recipe)}
                  className="btn btn-primary"
                  style={{ flex: 1.2, padding: '0.55rem 0.8rem', fontSize: '0.85rem' }}
                >
                  Cook Now 🍳
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recipe Details Modal */}
      {selectedRecipe && (
        <div className="modal-backdrop">
          <div className="glass-card modal-container" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div className="hero-pill-tag" style={{ margin: 0, fontSize: '0.78rem' }}>
                <span>{selectedRecipe.cuisine}</span>
              </div>
              <button onClick={() => setSelectedRecipe(null)} className="close-sidebar-btn">✕</button>
            </div>

            <h2 style={{ fontSize: '1.6rem', fontWeight: '800', marginBottom: '0.4rem' }}>{selectedRecipe.title}</h2>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>{selectedRecipe.description}</p>

            {/* Real-time Inventory Deduction Box in Modal */}
            <div style={{ background: 'rgba(16, 185, 129, 0.08)', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.3)', marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '0.4rem' }}>
                ⚡ Real-Time Stock Calculation:
              </h4>
              <ul style={{ paddingLeft: '1.1rem', fontSize: '0.825rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {selectedRecipe.stockBreakdown?.map((item, idx) => (
                  <li key={idx}>
                    <strong>{item.itemName}</strong>: Current <code>{item.currentQty}</code> ➔ Recipe uses <code>{item.deductQty}</code> ➔ <span style={{ color: item.willBeFullyConsumed ? 'var(--danger)' : 'var(--primary)', fontWeight: '700' }}>New Stock: {item.remainingQty} {item.willBeFullyConsumed ? '(Fully Consumed)' : ''}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '0.6rem' }}>📝 Step-by-Step Cooking Guide:</h4>
              <ol style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                {selectedRecipe.instructions.map((step, idx) => (
                  <li key={idx} style={{ lineHeight: '1.5' }}>{step}</li>
                ))}
              </ol>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedRecipe(null)} className="btn btn-outline">Close</button>
              <button
                onClick={() => handleCookRecipe(selectedRecipe)}
                className="btn btn-primary"
                disabled={cooking}
              >
                {cooking ? 'Deducting Stock...' : 'Cook Recipe & Deduct Stock Real-Time 🍳'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
