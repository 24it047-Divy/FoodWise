import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const SHARE_REASONS = [
  'Moving Out / Relocation',
  'Party / Pooja / Function',
  'Office / Campus Event',
  'Farm / Wholesale Split',
  'Pre-Travel Fridge Clear-Out',
];

const REASON_BADGE = {
  'Moving Out / Relocation': '🚚 Moving Out / Relocation',
  'Party / Pooja / Function': '🎉 Party / Pooja Surplus',
  'Office / Campus Event': '🏢 Office / Campus Event',
  'Farm / Wholesale Split': '🌾 Farm / Wholesale Split',
  'Pre-Travel Fridge Clear-Out': '❄️ Pre-Travel Clear-Out',
};

export default function CommunityShare() {
  const { user: currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seedingCommunity, setSeedingCommunity] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('ALL'); // ALL, MOVING, EVENTS, FARM_FRIDGE, FREE
  // Per-card selective item/quantity picks: { [itemId]: { [subItemName]: qty } }
  const [selectedByCard, setSelectedByCard] = useState({});

  const defaultFormState = {
    title: '',
    description: '',
    quantity: '5 kg Bundle / 10+ Items',
    quantitySize: 'Bulk Large (3kg - 4kg)',
    shareReason: 'Moving Out / Relocation',
    worthHighlight: 'Worth ~₹750 • 5 Items',
    bundleItemsText: '',
    expiryDate: new Date(Date.now() + 24 * 3600000).toISOString().slice(0, 16),
    storageLocation: 'Pantry',
    donorType: 'Individual',
    foodCategory: 'Packaged Goods',
    pricingType: 'Free',
    price: 0,
    safeHours: 24,
    containerRequired: false,
    scope: 'community',
    location: 'Local Society / Apartment Gate (0.4 km away)',
    phone: '',
    contactInfo: '',
  };

  const [form, setForm] = useState(defaultFormState);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCommunityItems();
  }, []);

  useEffect(() => {
    if (currentUser?.phone) {
      setForm((prev) => ({ ...prev, phone: currentUser.phone }));
    }
  }, [currentUser]);

  const fetchCommunityItems = async () => {
    try {
      const { data } = await api.get('/community?scope=community');
      setItems(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleSeedCommunity = async () => {
    setSeedingCommunity(true);
    try {
      const { data } = await api.post('/community/seed-community');
      setMessage(`🏡 ${data.message}`);
      setItems(data.items || []);
      setSelectedByCard({});
      setSeedingCommunity(false);
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert('Failed to reload neighbourhood bundles');
      setSeedingCommunity(false);
    }
  };

  const handlePresetSelect = ({
    title,
    qty,
    size,
    reason,
    worth,
    bundleText,
    category,
    storage,
    priceType,
    priceVal,
    containerReq,
  }) => {
    setForm((prev) => ({
      ...prev,
      title,
      quantity: qty,
      quantitySize: size,
      shareReason: reason,
      worthHighlight: worth,
      bundleItemsText: bundleText,
      donorType: 'Individual',
      foodCategory: category,
      storageLocation: storage,
      pricingType: priceType,
      price: priceVal,
      containerRequired: containerReq,
      scope: 'community',
    }));
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!form.title || !form.expiryDate) {
      alert('Bundle Title and Best Before Date are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        scope: 'community',
        bundleItems: form.bundleItemsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const { data } = await api.post('/community', payload);
      setItems([data, ...items]);
      setIsModalOpen(false);
      setSubmitting(false);
      setMessage('🤝 Thank you! Your neighbourhood bundle is now live for selective pickup.');
      setForm({ ...defaultFormState, phone: currentUser?.phone || '' });
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert('Failed to post bundle');
      setSubmitting(false);
    }
  };

  const setSubItemQty = (itemId, subName, nextQty, maxQty) => {
    const clamped = Math.max(0, Math.min(maxQty, nextQty));
    setSelectedByCard((prev) => {
      const cardPicks = { ...(prev[itemId] || {}) };
      if (clamped === 0) {
        delete cardPicks[subName];
      } else {
        cardPicks[subName] = clamped;
      }
      return { ...prev, [itemId]: cardPicks };
    });
  };

  const handleClaim = async (item) => {
    const cardPicks = selectedByCard[item._id] || {};
    const selections = Object.entries(cardPicks)
      .filter(([, qty]) => qty > 0)
      .map(([name, qty]) => ({ name, qty }));

    const confirmText = selections.length > 0
      ? `Reserve only your selected items (${selections.map(s => (s.qty > 1 ? `${s.qty}x ${s.name}` : s.name)).join(', ')}) from "${item.title}"?`
      : `Reserve all remaining items in "${item.title}" for pickup?`;

    if (!window.confirm(confirmText)) return;

    try {
      const { data } = await api.put(`/community/${item._id}/claim`, { selections });
      setMessage(`🎉 ${data.message}`);
      setItems(items.map(i => (i._id === item._id ? data.item : i)));
      setSelectedByCard((prev) => {
        const next = { ...prev };
        delete next[item._id];
        return next;
      });
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to claim selected items');
    }
  };

  const filteredItems = items.filter((item) => {
    if (activeFilter === 'MOVING') return item.shareReason === 'Moving Out / Relocation';
    if (activeFilter === 'EVENTS') return item.shareReason === 'Party / Pooja / Function' || item.shareReason === 'Office / Campus Event';
    if (activeFilter === 'FARM_FRIDGE') return item.shareReason === 'Farm / Wholesale Split' || item.shareReason === 'Pre-Travel Fridge Clear-Out';
    if (activeFilter === 'FREE') return item.pricingType === 'Free' || item.price === 0;
    return true;
  });

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="hero-pill-tag" style={{ marginBottom: '0.4rem', fontSize: '0.8rem' }}>
            <span>🏡 Worth-the-Trip Bundles • Pick Only What You Need</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Community Food Share</h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '0.2rem', maxWidth: '720px' }}>
            Claim only the specific items &amp; box counts you actually need from relocation pantries, party/pooja surpluses, and farm crates — leaving the rest available for neighbours.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleSeedCommunity}
            disabled={seedingCommunity}
            className="btn btn-outline"
            style={{ padding: '0.65rem 1rem', fontSize: '0.85rem' }}
          >
            {seedingCommunity ? 'Reloading...' : '✨ Reload Fresh Bundles'}
          </button>
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary" style={{ padding: '0.65rem 1.25rem' }}>
            + Share Food Bundle
          </button>
        </div>
      </div>

      {message && (
        <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          {message}
        </div>
      )}

      {/* Occasion Filter Pills */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveFilter('ALL')}
          className={`btn ${activeFilter === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem', borderRadius: '20px' }}
        >
          🌐 All Bundles ({items.length})
        </button>
        <button
          onClick={() => setActiveFilter('MOVING')}
          className={`btn ${activeFilter === 'MOVING' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem', borderRadius: '20px' }}
        >
          🚚 Moving Out / Relocation
        </button>
        <button
          onClick={() => setActiveFilter('EVENTS')}
          className={`btn ${activeFilter === 'EVENTS' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem', borderRadius: '20px' }}
        >
          🎉 Party, Pooja &amp; Office
        </button>
        <button
          onClick={() => setActiveFilter('FARM_FRIDGE')}
          className={`btn ${activeFilter === 'FARM_FRIDGE' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem', borderRadius: '20px' }}
        >
          🌾 Farm &amp; Fridge Clear-Out
        </button>
        <button
          onClick={() => setActiveFilter('FREE')}
          className={`btn ${activeFilter === 'FREE' ? 'btn-primary' : 'btn-outline'}`}
          style={{ padding: '0.45rem 0.9rem', fontSize: '0.825rem', borderRadius: '20px' }}
        >
          🎁 Free (₹0)
        </button>
      </div>

      {/* Community Grid */}
      {loading ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-sub)' }}>Loading neighbourhood bundles...</p>
      ) : filteredItems.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📦</div>
          <h3>No Bundles Matching This Filter</h3>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginTop: '0.2rem' }}>Try switching filters or post a pantry/event bundle from your home or office!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {filteredItems.map((item) => {
            const subItems = Array.isArray(item.bundleSubItems) && item.bundleSubItems.length > 0
              ? item.bundleSubItems
              : (item.bundleItems || []).map((name) => ({
                  name,
                  totalQty: 1,
                  remainingQty: item.status === 'Claimed' ? 0 : 1,
                  claimedBy: item.status === 'Claimed' ? (item.claimedBy || 'Neighbour') : '',
                }));

            const remainingSubCount = subItems.filter(s => (s.remainingQty ?? 1) > 0).length;
            const isFullyClaimed = item.status === 'Claimed' || (subItems.length > 0 && remainingSubCount === 0);
            const isPartiallyClaimed = item.status === 'Partially Claimed' || (subItems.length > 0 && remainingSubCount > 0 && subItems.some(s => (s.remainingQty ?? 1) < (s.totalQty ?? 1)));

            const cardPicks = selectedByCard[item._id] || {};
            const selectedEntries = Object.entries(cardPicks).filter(([, qty]) => qty > 0);
            const selectedSummaryText = selectedEntries
              .map(([name, qty]) => {
                const sub = subItems.find(s => s.name === name);
                return sub && sub.totalQty > 1 ? `${qty}x ${name}` : name;
              })
              .join(', ');

            const donorPhone = item.phone || currentUser?.phone || '+91 98251 44556';
            const cleanPhone = donorPhone.replace(/[^0-9+]/g, '');
            const waDetails = selectedSummaryText
              ? `${selectedSummaryText} from "${item.title}"`
              : `"${item.title}" (${item.quantity})`;
            const waMsg = encodeURIComponent(`Hi ${item.donorName}, I'd like to pick up ${waDetails} from FoodWise Community Share!`);

            const expiryMs = new Date(item.expiryDate).getTime() - Date.now();
            const daysLeft = Math.floor(expiryMs / (24 * 3600000));
            const hoursLeft = Math.max(0, Math.floor((expiryMs % (24 * 3600000)) / 3600000));
            const minsLeft = Math.max(0, Math.floor((expiryMs % 3600000) / 60000));
            const isUrgent = expiryMs > 0 && expiryMs <= 6 * 3600000;

            const timeLabel = expiryMs <= 0
              ? 'Expired'
              : daysLeft > 0
                ? `${daysLeft}d ${hoursLeft}h left`
                : `${hoursLeft}h ${minsLeft}m left`;

            const reasonText = REASON_BADGE[item.shareReason] || item.shareReason || '🏡 Neighbourhood Bundle';

            return (
              <div key={item._id} className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
                {/* Header Status & Price Badges */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span
                    className={`status-badge ${isFullyClaimed ? 'badge-soon' : 'badge-safe'}`}
                    style={isPartiallyClaimed ? { background: 'rgba(234, 179, 8, 0.16)', color: '#eab308', border: '1px solid rgba(234, 179, 8, 0.4)' } : undefined}
                  >
                    {isFullyClaimed
                      ? '🔒 All Claimed'
                      : isPartiallyClaimed
                        ? `🟡 ${remainingSubCount}/${subItems.length} Items Left`
                        : '🟢 Available'}
                  </span>

                  <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {item.worthHighlight && (
                      <span style={{ background: 'rgba(56, 189, 248, 0.14)', border: '1px solid rgba(56, 189, 248, 0.35)', color: '#38bdf8', padding: '0.2rem 0.55rem', borderRadius: '12px', fontSize: '0.74rem', fontWeight: '800' }}>
                        ✨ {item.worthHighlight}
                      </span>
                    )}
                    {item.pricingType === 'Low Price' && item.price > 0 ? (
                      <span style={{ background: 'rgba(234, 179, 8, 0.15)', border: '1px solid rgba(234, 179, 8, 0.4)', color: '#eab308', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.78rem', fontWeight: '800' }}>
                        🏷️ ₹{item.price}
                      </span>
                    ) : (
                      <span style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#10b981', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.78rem', fontWeight: '800' }}>
                        🎁 FREE (₹0)
                      </span>
                    )}
                  </div>
                </div>

                {/* Occasion Badge */}
                <div style={{ marginBottom: '0.35rem', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)' }}>
                  {reasonText}
                </div>

                <h3 style={{ fontSize: '1.22rem', fontWeight: '800', marginBottom: '0.4rem', color: 'var(--text-main)' }}>
                  {item.title}
                </h3>

                <p style={{ color: 'var(--text-sub)', fontSize: '0.86rem', marginBottom: '0.85rem', lineHeight: '1.4' }}>
                  {item.description || 'Multi-item surplus bundle. Pick only the items & quantities you need!'}
                </p>

                {/* Interactive Selective Item & Quantity Picker */}
                {subItems.length > 0 && (
                  <div style={{ marginBottom: '0.95rem', background: 'rgba(16, 185, 129, 0.04)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.65rem 0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--primary)' }}>
                        🛒 Pick Only What You Need
                      </span>
                      {selectedEntries.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedByCard((prev) => {
                            const next = { ...prev };
                            delete next[item._id];
                            return next;
                          })}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.7rem', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          Clear picks
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {subItems.map((sub, idx) => {
                        const total = sub.totalQty ?? 1;
                        const rem = sub.remainingQty ?? (isFullyClaimed ? 0 : 1);
                        const picked = cardPicks[sub.name] || 0;
                        const isOut = rem <= 0;

                        return (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.5rem',
                              padding: '0.4rem 0.55rem',
                              borderRadius: '8px',
                              background: picked > 0
                                ? 'rgba(16, 185, 129, 0.16)'
                                : isOut
                                  ? 'rgba(148, 163, 184, 0.08)'
                                  : 'var(--bg-input)',
                              border: picked > 0
                                ? '1px solid rgba(16, 185, 129, 0.5)'
                                : '1px solid var(--border)',
                              opacity: isOut ? 0.6 : 1,
                            }}
                          >
                            <div
                              onClick={() => {
                                if (isOut) return;
                                if (total === 1) {
                                  setSubItemQty(item._id, sub.name, picked > 0 ? 0 : 1, 1);
                                } else {
                                  setSubItemQty(item._id, sub.name, picked > 0 ? 0 : rem, rem);
                                }
                              }}
                              style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flex: 1, cursor: isOut ? 'default' : 'pointer', minWidth: 0 }}
                            >
                              <span style={{ fontSize: '0.85rem' }}>
                                {isOut ? '🔒' : picked > 0 ? '☑️' : '⬜'}
                              </span>
                              <div style={{ overflow: 'hidden' }}>
                                <div style={{
                                  fontSize: '0.78rem',
                                  fontWeight: '700',
                                  color: 'var(--text-main)',
                                  textDecoration: isOut ? 'line-through' : 'none',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}>
                                  {sub.name}
                                </div>
                                <div style={{ fontSize: '0.68rem', color: isOut ? '#eab308' : 'var(--text-sub)' }}>
                                  {isOut
                                    ? `Claimed${sub.claimedBy ? ` by ${sub.claimedBy}` : ''}`
                                    : total > 1
                                      ? `${rem} of ${total} left`
                                      : 'Available'}
                                </div>
                              </div>
                            </div>

                            {!isOut && total > 1 && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                                <button
                                  type="button"
                                  onClick={() => setSubItemQty(item._id, sub.name, picked - 1, rem)}
                                  disabled={picked <= 0}
                                  style={{ width: '22px', height: '22px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-main)', cursor: picked > 0 ? 'pointer' : 'not-allowed', fontWeight: '800', lineHeight: 1 }}
                                >
                                  -
                                </button>
                                <span style={{ minWidth: '22px', textAlign: 'center', fontSize: '0.76rem', fontWeight: '800', color: picked > 0 ? 'var(--primary)' : 'var(--text-sub)' }}>
                                  {picked}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSubItemQty(item._id, sub.name, picked + 1, rem)}
                                  disabled={picked >= rem}
                                  style={{ width: '22px', height: '22px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-main)', cursor: picked < rem ? 'pointer' : 'not-allowed', fontWeight: '800', lineHeight: 1 }}
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Details Container */}
                <div style={{ background: 'var(--bg-input)', padding: '0.75rem 0.9rem', borderRadius: '10px', border: '1px solid var(--border)', marginBottom: '1.15rem', marginTop: 'auto', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span><strong>⚖️ Total Size:</strong></span>
                    <span style={{ color: '#10b981', fontWeight: '800' }}>{item.quantity || 'Bundle'}</span>
                  </div>
                  <div><strong>🏡 Shared By:</strong> {item.donorName || 'Neighbour'}</div>
                  <div><strong>📍 Pickup Spot:</strong> {item.location || 'Society Gate'}</div>
                  <div>
                    <strong>📱 Contact:</strong>{' '}
                    <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{donorPhone}</span>
                  </div>

                  {item.containerRequired && (
                    <div style={{ color: '#eab308', fontWeight: '700', background: 'rgba(234, 179, 8, 0.1)', padding: '0.25rem 0.5rem', borderRadius: '6px', marginTop: '0.2rem' }}>
                      🛍️ Please bring a carry bag / crate for pickup!
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--border)', paddingTop: '0.4rem', marginTop: '0.2rem' }}>
                    <span>⏳ Best Before:</span>
                    <span style={{ fontWeight: '800', color: isUrgent ? '#ef4444' : 'var(--text-main)' }}>
                      {timeLabel}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <a
                      href={`tel:${cleanPhone}`}
                      className="btn btn-outline"
                      style={{ flex: 1, padding: '0.45rem', fontSize: '0.8rem', textAlign: 'center' }}
                    >
                      📞 Call Neighbour
                    </a>
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${waMsg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                      style={{ flex: 1, padding: '0.45rem', fontSize: '0.8rem', textAlign: 'center', borderColor: 'rgba(16, 185, 129, 0.4)', color: 'var(--primary)' }}
                    >
                      📱 WhatsApp
                    </a>
                  </div>

                  {!isFullyClaimed ? (
                    <button
                      onClick={() => handleClaim(item)}
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '0.55rem', fontSize: '0.85rem' }}
                    >
                      {selectedEntries.length > 0
                        ? `Claim Selected (${selectedSummaryText.length > 26 ? `${selectedEntries.length} items` : selectedSummaryText}) 🤝`
                        : isPartiallyClaimed
                          ? 'Claim All Remaining Items 🤝'
                          : 'Claim Full Bundle 🤝'}
                    </button>
                  ) : (
                    <button className="btn btn-outline" style={{ width: '100%', padding: '0.55rem', fontSize: '0.85rem', opacity: 0.7, cursor: 'not-allowed' }} disabled>
                      All Claimed ({item.claimedBy || 'Neighbours'})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Share Surplus Bundle Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="glass-card modal-container" style={{ maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '800' }}>🏡 Share a Worthwhile Food Bundle</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>Post multiple items together — neighbours can pick only the items &amp; boxes they need</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="close-sidebar-btn">✕</button>
            </div>

            {/* Worth-the-Trip Guideline Banner */}
            <div style={{ marginBottom: '1rem', padding: '0.65rem 0.85rem', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '10px', fontSize: '0.78rem', color: '#38bdf8', fontWeight: '600' }}>
              💡 <strong>Selective Pickup Enabled:</strong> List counts like <code>15 Kaju Katli Boxes, 15 Mohanthal Boxes</code> so each neighbour can reserve only what they want!
            </div>

            {/* Quick Presets for Bundles */}
            <div style={{ marginBottom: '1.15rem', background: 'var(--bg-input)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.5rem', color: 'var(--primary)' }}>
                ⚡ Quick Bundle Presets:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                <button
                  type="button"
                  onClick={() => handlePresetSelect({
                    title: '🚚 Relocation Full Pantry Bundle',
                    qty: '10 kg Pantry Bundle',
                    size: 'Bulk Extra Large (4kg - 5kg+)',
                    reason: 'Moving Out / Relocation',
                    worth: 'Worth ~₹1,000 • 5 Staples',
                    bundleText: '5 kg Atta, 3 kg Rice, 2L Oil, 1 kg Toor Dal, Spices',
                    category: 'Packaged Goods',
                    storage: 'Pantry',
                    priceType: 'Free',
                    priceVal: 0,
                    containerReq: false,
                  })}
                  className="btn btn-outline"
                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                >
                  🚚 Relocation Pantry (10 kg)
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect({
                    title: '🎉 Family Pooja & Party Snack Boxes',
                    qty: '45 Boxes Total',
                    size: 'Bulk Large (3kg - 4kg)',
                    reason: 'Party / Pooja / Function',
                    worth: 'Feeds 15+ People',
                    bundleText: '15 Kaju Katli Boxes, 15 Mohanthal Boxes, 15 Samosa Packs',
                    category: 'Bakery & Snacks',
                    storage: 'Kitchen Counter',
                    priceType: 'Free',
                    priceVal: 0,
                    containerReq: false,
                  })}
                  className="btn btn-outline"
                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                >
                  🎉 Pooja Kaju Katli &amp; Mohanthal
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect({
                    title: '❄️ Pre-Travel Fridge Clear-Out Bag',
                    qty: '4.5 kg Mixed Bag',
                    size: 'Bulk Large (3kg - 4kg)',
                    reason: 'Pre-Travel Fridge Clear-Out',
                    worth: 'Worth ~₹700 • 6 Items',
                    bundleText: '2L Milk, 1.5 kg Veggies, Butter & Paneer, 1 Dozen Fruits',
                    category: 'Raw Groceries',
                    storage: 'Refrigerator',
                    priceType: 'Free',
                    priceVal: 0,
                    containerReq: false,
                  })}
                  className="btn btn-outline"
                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                >
                  ❄️ Travel Fridge Bag
                </button>
              </div>
            </div>

            <form onSubmit={handleCreatePost}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Share Occasion / Reason *</label>
                  <select
                    className="form-input"
                    value={form.shareReason}
                    onChange={(e) => setForm({ ...form, shareReason: e.target.value })}
                  >
                    {SHARE_REASONS.map((r) => (
                      <option key={r} value={r}>{REASON_BADGE[r]}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Food Category *</label>
                  <select
                    className="form-input"
                    value={form.foodCategory}
                    onChange={(e) => setForm({ ...form, foodCategory: e.target.value })}
                  >
                    <option value="Packaged Goods">📦 Sealed Pantry / Packaged</option>
                    <option value="Bakery & Snacks">🍞 Party / Bakery Boxes</option>
                    <option value="Raw Groceries">🥬 Farm / Produce Crate</option>
                    <option value="Cooked Sabzi & Meals">🍱 Event Meal Boxes</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Bundle Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Moving Out Pantry Bundle, Pooja Kaju Katli & Mohanthal Boxes"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Items Included in Bundle (comma-separated, include counts like 15 ...)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 15 Kaju Katli Boxes, 15 Mohanthal Boxes, 15 Samosa Packs"
                  value={form.bundleItemsText}
                  onChange={(e) => setForm({ ...form, bundleItemsText: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Total Weight / Box Count *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 8 kg Bundle, 30 Sealed Boxes"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Estimated Value / Servings</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Worth ~₹900 or Feeds 15 People"
                    value={form.worthHighlight}
                    onChange={(e) => setForm({ ...form, worthHighlight: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Sharing Type *</label>
                  <select
                    className="form-input"
                    value={form.pricingType}
                    onChange={(e) => setForm({ ...form, pricingType: e.target.value, price: e.target.value === 'Free' ? 0 : form.price || 50 })}
                  >
                    <option value="Free">🎁 Free Bundle (₹0)</option>
                    <option value="Low Price">🏷️ Nominal Cost Split</option>
                  </select>
                </div>
                {form.pricingType === 'Low Price' && (
                  <div className="form-group">
                    <label className="form-label">Nominal Price for Bundle (₹)</label>
                    <input
                      type="number"
                      min="1"
                      max="500"
                      className="form-input"
                      placeholder="e.g. 50 or 100"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Best Before (Date &amp; Time) *</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Carry Bag / Container Note</label>
                  <select
                    className="form-input"
                    value={form.containerRequired ? 'yes' : 'no'}
                    onChange={(e) => setForm({ ...form, containerRequired: e.target.value === 'yes' })}
                  >
                    <option value="no">📦 Packed / Boxed Ready for Pickup</option>
                    <option value="yes">🛍️ Receiver Should Bring a Bag / Crate</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Mobile Contact Number 📱</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="e.g. +91 98251 44556"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Society / Pickup Gate</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Sunrise Society Gate, Block B"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Description &amp; Pickup Notes</label>
                <textarea
                  className="form-textarea"
                  rows="2"
                  placeholder="e.g. Leaving town tonight, all packs sealed &amp; fresh. Pickup between 6 PM and 9 PM."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Posting...' : 'Post Bundle for Pickup →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
