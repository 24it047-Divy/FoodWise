import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const INITIAL_DUMMY_PARTNERS = [
  // Registered NGOs
  {
    _id: 'ngo-1',
    name: 'Robin Hood Army (Ahmedabad Chapter)',
    type: 'Registered Rescue NGO',
    category: 'NGO',
    location: 'Navrangpura & University Zone (0.6 km away)',
    contactPerson: 'Ananya Verma (Lead Volunteer Coordinator)',
    phone: '+91 98240 77112',
    email: 'ahmedabad@robinhoodarmy.com',
    totalDonatedOrRescued: '1,450+ Meals (220 kg)',
    rating: '4.9 ★',
    verified: true,
    activeHours: 'Daily 8:30 PM – 12:30 AM (Emergency Night Rescue)',
    description: 'Zero-funds volunteer organization dedicated to rescuing surplus large-batch food from college messes, canteens, and banquet halls to feed nearest homeless shelters.',
    coverageArea: 'University Area, Navrangpura, CG Road & SG Highway',
    registrationNumber: 'NGO-GJ-2018-88492'
  },
  {
    _id: 'ngo-2',
    name: 'Feeding India by Zomato (Campus Fleet)',
    type: 'Registered Rescue NGO',
    category: 'NGO',
    location: 'Satellite & Vastrapur Hub (1.1 km away)',
    contactPerson: 'Rahul Mehra (City Operations Lead)',
    phone: '+91 98982 33441',
    email: 'contact@feedingindia.org',
    totalDonatedOrRescued: '980+ kg Rescued',
    rating: '4.9 ★',
    verified: true,
    activeHours: 'Daily 1:30 PM & 8:30 PM Fleet Runs',
    description: 'Certified national non-profit partner operating temperature-controlled pickup vans for university hostel mess surplus and corporate cafeteria leftovers.',
    coverageArea: 'West Ahmedabad, Gandhinagar Campus Corridor',
    registrationNumber: 'NGO-MH-2014-11029'
  },
  {
    _id: 'ngo-3',
    name: 'Roti Bank & Food Relief Foundation',
    type: 'Registered Rescue NGO',
    category: 'NGO',
    location: 'Ashram Road Relief Centre (1.8 km away)',
    contactPerson: 'Manoj Sharma (Field Coordinator)',
    phone: '+91 97123 66554',
    email: 'help@rotibankgujarat.org',
    totalDonatedOrRescued: '750+ kg Rescued',
    rating: '4.8 ★',
    verified: true,
    activeHours: 'Daily 11:30 AM – 10:30 PM',
    description: 'Registered charitable trust providing hot, hygienic meals to pediatric municipal hospitals, orphanages, and night shelter inmates.',
    coverageArea: 'Ashram Road, Old City Shelters & Civil Hospital Area',
    registrationNumber: 'NGO-GJ-2020-44910'
  },
  {
    _id: 'ngo-4',
    name: 'Annakshetra Surplus Food Recovery Trust',
    type: 'Registered Rescue NGO',
    category: 'NGO',
    location: 'Bodakdev Food Bank Hub (2.0 km away)',
    contactPerson: 'Dr. Sneha Joshi (Director)',
    phone: '+91 98255 44889',
    email: 'connect@annakshetra.in',
    totalDonatedOrRescued: '620+ kg Rescued',
    rating: '4.8 ★',
    verified: true,
    activeHours: 'Mon-Sun 2:00 PM & 9:30 PM',
    description: 'Pioneering food recovery trust with food safety testing kits ensuring that unserved mess food is safe, nutritious, and dispatched within 60 minutes.',
    coverageArea: 'Bodakdev, SG Highway & Thaltej Community Centres',
    registrationNumber: 'NGO-GJ-2016-33901'
  },
  {
    _id: 'ngo-5',
    name: 'Akshaya Chaitanya Food Rescue',
    type: 'Registered Rescue NGO',
    category: 'NGO',
    location: 'Vastrapur Relief Station (1.3 km away)',
    contactPerson: 'Govind Das (Logistics Lead)',
    phone: '+91 99090 12345',
    email: 'ahmedabad@akshayachaitanya.org',
    totalDonatedOrRescued: '540+ kg Rescued',
    rating: '4.9 ★',
    verified: true,
    activeHours: 'Daily 3:00 PM – 10:00 PM',
    description: 'Distributes pure vegetarian surplus meals in insulated stainless steel dispensers to daily-wage migrant labor colonies and slum schools.',
    coverageArea: 'Vastrapur, Drive-In & Memnagar Areas',
    registrationNumber: 'NGO-GJ-2021-78234'
  },
  // Registered Vrudhashrams (Senior Citizens Homes & Shelters)
  {
    _id: 'vrudh-1',
    name: 'Jeevan Sandhya Vrudhashram Trust',
    type: 'Vrudhashram (Old Age Home)',
    category: 'Vrudhashram',
    location: 'Ashram Road, Near Gandhi Ashram (1.4 km away)',
    contactPerson: 'Kiritbhai Parekh (Trustee & Admin)',
    phone: '+91 98251 33442',
    email: 'contact@jeevansandhya.org',
    totalDonatedOrRescued: '120 Senior Residents (Daily Meals)',
    rating: '4.9 ★',
    verified: true,
    activeHours: 'Daily Lunch 12:30 PM & Dinner 7:30 PM',
    description: 'Registered senior citizens care home housing 120 elderly mothers & fathers. Welcomes fresh pure-vegetarian satvik meals, khichdi, dal, and soft cooked vegetables.',
    coverageArea: 'Central Ahmedabad & Ashram Road Corridor',
    registrationNumber: 'TRUST-GJ-AHM-1984'
  },
  {
    _id: 'vrudh-2',
    name: 'Matoshree Senior Citizen Vrudhashram',
    type: 'Vrudhashram (Old Age Home)',
    category: 'Vrudhashram',
    location: 'Navrangpura, Near University Circle (0.5 km away)',
    contactPerson: 'Bhavna Ben Dave (Superintendent)',
    phone: '+91 98795 66771',
    email: 'matoshree.vrudh@care.org',
    totalDonatedOrRescued: '65 Elderly Residents',
    rating: '5.0 ★',
    verified: true,
    activeHours: 'Daily 12:00 PM – 8:00 PM',
    description: 'Dedicated loving home for senior citizens living without family support. Accepts fresh mess surplus and soft nutritious food prepared with less spice.',
    coverageArea: 'University Area & Navrangpura Campus',
    registrationNumber: 'VRUDH-GJ-2009-4512'
  },
  {
    _id: 'vrudh-3',
    name: 'Anand Niketan Senior Care & Vrudhashram',
    type: 'Vrudhashram (Old Age Home)',
    category: 'Vrudhashram',
    location: 'Bodakdev, Judges Bungalow Road (1.8 km away)',
    contactPerson: 'Dr. Hasmukh Patel (Care Coordinator)',
    phone: '+91 98981 22334',
    email: 'anandniketan.trust@gmail.com',
    totalDonatedOrRescued: '50 Residents Served',
    rating: '4.8 ★',
    verified: true,
    activeHours: 'Daily 1:00 PM & 8:00 PM',
    description: 'Non-profit elderly shelter offering healthcare and residential comfort. Regularly coordinates with student hostels for evening meal donations.',
    coverageArea: 'Bodakdev, Vastrapur & Satellite',
    registrationNumber: 'TRUST-GJ-2015-8821'
  },
  // Mess & Commercial Donors
  {
    _id: 'mess-1',
    name: 'Hostel 3 Central Dining Hall',
    type: 'College Hostel Mess',
    category: 'Mess',
    location: 'Navrangpura Campus Gate 2 (0.3 km away)',
    contactPerson: 'Mr. Rajesh Patel (Mess Manager)',
    phone: '+91 98250 11223',
    email: 'messmanager.h3@college.edu',
    totalDonatedOrRescued: '58 kg Donated',
    rating: '4.9 ★',
    verified: true,
    activeHours: 'Daily 2:30 PM & 9:00 PM',
    description: 'Central campus mess serving 400+ students daily. Donates excess fresh veg sabzi, dal & rice after meal service.',
    coverageArea: 'Main University Campus',
    registrationNumber: 'HOSTEL-MESS-03'
  },
  {
    _id: 'mess-2',
    name: 'Hostel 2 Dining Hall',
    type: 'College Hostel Mess',
    category: 'Mess',
    location: 'Engineering Block 2 Gate (0.4 km away)',
    contactPerson: 'Mrs. Anita Desai (Warden)',
    phone: '+91 98980 55443',
    email: 'hostel2mess@college.edu',
    totalDonatedOrRescued: '42 kg Donated',
    rating: '4.9 ★',
    verified: true,
    activeHours: 'Daily 2:00 PM & 8:30 PM',
    description: 'Provides freshly cooked bulk rice, dal fry and rotis to registered food rescue volunteers.',
    coverageArea: 'Engineering Campus Hostel Blocks',
    registrationNumber: 'HOSTEL-MESS-02'
  },
  {
    _id: 'mess-3',
    name: 'Sardar Patel PG Girls Hostel Mess',
    type: 'College Hostel Mess',
    category: 'Mess',
    location: 'University Girls Hostel Complex (0.7 km away)',
    contactPerson: 'Rekha Ben (Head Matron)',
    phone: '+91 98790 88221',
    email: 'sardarpatel.mess@college.edu',
    totalDonatedOrRescued: '28 kg Donated',
    rating: '4.9 ★',
    verified: true,
    activeHours: 'Daily 2:00 PM & 8:30 PM',
    description: 'Pure vegetarian hygienic mess donating surplus wholesome meals directly to verified NGO volunteers.',
    coverageArea: 'Girls Hostel Complex',
    registrationNumber: 'HOSTEL-MESS-07'
  },
  {
    _id: 'comm-1',
    name: 'Grand City Hotel & Banquet',
    type: 'Hotel / Restaurant',
    category: 'Commercial',
    location: 'SG Highway Service Gate (0.9 km away)',
    contactPerson: 'Chef Suresh Kumar (Head Chef)',
    phone: '+91 98765 99887',
    email: 'events@grandcityhotel.com',
    totalDonatedOrRescued: '45 kg Donated',
    rating: '4.8 ★',
    verified: true,
    activeHours: 'Daily 4:00 PM & 10:30 PM',
    description: '4-Star luxury hotel catering department. Donates unserved premium gravy sabzis, paneer & rice trays.',
    coverageArea: 'SG Highway & Thaltej',
    registrationNumber: 'HOTEL-CORP-489'
  },
  {
    _id: 'comm-2',
    name: 'Campus IT Park Canteen',
    type: 'Canteen Vendor',
    category: 'Commercial',
    location: 'Satellite IT Hub Tower B (0.5 km away)',
    contactPerson: 'Vikram Sharma (Canteen Lead)',
    phone: '+91 99099 44332',
    email: 'canteen@itpark.org',
    totalDonatedOrRescued: '39 kg Donated',
    rating: '4.7 ★',
    verified: true,
    activeHours: 'Mon-Fri 3:30 PM',
    description: 'Corporate tech park canteen. Shares afternoon buffet lunch surplus with local community & students.',
    coverageArea: 'IT Park Campus',
    registrationNumber: 'CANTEEN-IT-12'
  },
  {
    _id: 'comm-3',
    name: 'Royal Feast Catering Hub',
    type: 'Event Caterer',
    category: 'Commercial',
    location: 'Bodakdev Banquet Sector (1.4 km away)',
    contactPerson: 'Rohit Shah (Events Director)',
    phone: '+91 98112 33445',
    email: 'info@royalfeastcaterers.in',
    totalDonatedOrRescued: '34 kg Donated',
    rating: '4.8 ★',
    verified: true,
    activeHours: 'Event Days 11:00 PM',
    description: 'Specializes in large wedding & corporate event food recovery with temperature-controlled transport.',
    coverageArea: 'Bodakdev Banquet Belt',
    registrationNumber: 'CAT-RFC-77'
  }
];

export default function MessFoodRescue() {
  const { user: currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [partners, setPartners] = useState(INITIAL_DUMMY_PARTNERS);
  const [loading, setLoading] = useState(true);
  const [seedingBulk, setSeedingBulk] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPartnersModalOpen, setIsPartnersModalOpen] = useState(false);
  const [isRegisterPartnerModalOpen, setIsRegisterPartnerModalOpen] = useState(false);
  
  // View mode: 'ITEMS' or 'PARTNERS'
  const [viewMode, setViewMode] = useState('ITEMS'); 
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [partnerFilter, setPartnerFilter] = useState('ALL'); // 'ALL', 'NGO', 'Mess', 'Commercial'
  const [partnerSearch, setPartnerSearch] = useState('');

  const defaultFormState = {
    title: '',
    description: '',
    quantity: '4 kg Bulk Vessel',
    quantitySize: 'Bulk Extra Large (4kg - 5kg+)',
    expiryDate: new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 16),
    storageLocation: 'Hostel Mess Kitchen',
    donorType: 'Hostel Mess',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Free',
    price: 0,
    safeHours: 6,
    containerRequired: true,
    scope: 'mess',
    location: 'Hostel 3 Mess Gate (0.3 km away)',
    phone: '',
    contactInfo: '',
  };

  const defaultPartnerFormState = {
    name: '',
    type: 'Registered Rescue NGO',
    category: 'NGO',
    location: '',
    contactPerson: '',
    phone: '',
    email: '',
    activeHours: 'Daily 2:00 PM – 10:00 PM',
    description: '',
    coverageArea: 'University Campus & City Hub',
    registrationNumber: '',
  };

  const [form, setForm] = useState(defaultFormState);
  const [partnerForm, setPartnerForm] = useState(defaultPartnerFormState);
  const [submitting, setSubmitting] = useState(false);
  const [registeringPartner, setRegisteringPartner] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchMessItems();
    fetchPartners();
  }, []);

  useEffect(() => {
    if (currentUser?.phone) {
      setForm((prev) => ({ ...prev, phone: currentUser.phone }));
    }
  }, [currentUser]);

  const fetchMessItems = async () => {
    try {
      const { data } = await api.get('/community?scope=mess');
      
      const validMessItems = data.filter(item => {
        const titleLower = (item.title || '').toLowerCase();
        const isLegacyCanned = titleLower.includes('canned') || titleLower.includes('beans') || titleLower.includes('bananas') || titleLower.includes('bread');
        const expiryHoursLeft = (new Date(item.expiryDate).getTime() - Date.now()) / 3600000;
        const isFreshCookedWindow = expiryHoursLeft > 0 && expiryHoursLeft <= 72;

        return !isLegacyCanned && isFreshCookedWindow;
      });

      setItems(validMessItems);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchPartners = async () => {
    try {
      const { data } = await api.get('/community/partners');
      if (Array.isArray(data) && data.length > 0) {
        setPartners(data);
      }
    } catch (err) {
      console.error('Using default partner directory:', err);
    }
  };

  const handleSeedBulk = async () => {
    setSeedingBulk(true);
    try {
      const { data } = await api.post('/community/seed-bulk');
      setMessage(`🍲 ${data.message}`);
      setSeedingBulk(false);
      fetchMessItems();
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert('Failed to reload bulk food items');
      setSeedingBulk(false);
    }
  };

  const handlePresetSelect = (title, qty, size, donor, priceType, priceVal) => {
    setForm((prev) => ({
      ...prev,
      title,
      quantity: qty,
      quantitySize: size,
      donorType: donor,
      pricingType: priceType,
      price: priceVal,
      foodCategory: 'Cooked Sabzi & Meals',
    }));
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!form.title || !form.expiryDate) {
      alert('Title and Expiry/Consumption Date are required.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/community', form);
      setItems([data, ...items]);
      setIsModalOpen(false);
      setSubmitting(false);
      setMessage('🏫 Success! Large bulk mess food post is live for instant community rescue.');
      setForm({ ...defaultFormState, phone: currentUser?.phone || '' });
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert('Failed to post bulk mess food item');
      setSubmitting(false);
    }
  };

  const handleRegisterPartner = async (e) => {
    e.preventDefault();
    if (!partnerForm.name || !partnerForm.contactPerson || !partnerForm.phone || !partnerForm.location) {
      alert('Partner Name, Location, Contact Person, and Phone are required.');
      return;
    }

    setRegisteringPartner(true);
    try {
      const { data } = await api.post('/community/partners', partnerForm);
      setPartners([data.partner, ...partners]);
      setIsRegisterPartnerModalOpen(false);
      setRegisteringPartner(false);
      setMessage(`🎉 Welcome aboard! "${partnerForm.name}" registered successfully as a rescue partner.`);
      setPartnerForm(defaultPartnerFormState);
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register partner');
      setRegisteringPartner(false);
    }
  };

  const handleClaim = async (id, title) => {
    if (!window.confirm(`Reserve bulk container "${title}" for pickup from mess/hotel counter?`)) return;

    try {
      const { data } = await api.put(`/community/${id}/claim`);
      setMessage(`🎉 ${data.message}`);
      setItems(items.map(i => i._id === id ? data.item : i));
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert('Failed to claim food item');
    }
  };

  const filteredItems = items.filter((item) => {
    if (activeFilter === 'HOSTEL_MESS') return item.donorType === 'Hostel Mess';
    if (activeFilter === 'HOTELS') return item.donorType === 'Hotel / Restaurant' || item.donorType === 'Canteen / Event Caterer';
    if (activeFilter === 'FREE') return item.pricingType === 'Free' || item.price === 0;
    if (activeFilter === 'LOW_PRICE') return item.pricingType === 'Low Price' || (item.price > 0 && item.price <= 50);
    if (activeFilter === 'BULK_4KG_PLUS') return (item.quantitySize || '').includes('4kg') || (item.quantity || '').includes('4') || (item.quantity || '').includes('5');
    return true;
  });

  const filteredPartners = partners.filter((p) => {
    const matchesCategory = 
      partnerFilter === 'ALL' || 
      (partnerFilter === 'NGO' && p.category === 'NGO') ||
      (partnerFilter === 'Mess' && p.category === 'Mess') ||
      (partnerFilter === 'Commercial' && p.category === 'Commercial') ||
      (partnerFilter === 'Vrudhashram' && p.category === 'Vrudhashram');

    const searchLower = partnerSearch.toLowerCase();
    const matchesSearch = 
      !partnerSearch.trim() ||
      (p.name || '').toLowerCase().includes(searchLower) ||
      (p.location || '').toLowerCase().includes(searchLower) ||
      (p.contactPerson || '').toLowerCase().includes(searchLower) ||
      (p.type || '').toLowerCase().includes(searchLower);

    return matchesCategory && matchesSearch;
  });

  const ngoPartnersCount = partners.filter(p => p.category === 'NGO').length;
  const messPartnersCount = partners.filter(p => p.category === 'Mess').length;
  const commPartnersCount = partners.filter(p => p.category === 'Commercial').length;
  const vrudhashramPartnersCount = partners.filter(p => p.category === 'Vrudhashram').length;

  return (
    <div className="page-container">
      {/* Hero Header Section */}
      <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(59, 130, 246, 0.12) 100%)', border: '1px solid var(--border)', borderRadius: '20px', padding: '1.75rem 2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="hero-pill-tag" style={{ marginBottom: '0.5rem', fontSize: '0.8rem', background: 'rgba(16, 185, 129, 0.2)' }}>
              <span>🏫 Large Bulk Mess & NGO Food Rescue Network (3 kg – 5 kg+)</span>
            </div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', margin: 0 }}>Large Bulk Mess Food Rescue</h1>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem', marginTop: '0.4rem', maxWidth: '680px' }}>
              Exclusively for large size food rescue (3kg, 4kg, 5kg+ bulk vessels & trays). Hostels, canteens, and hotels donate large surplus cooked sabzi, dal & rice directly to students and registered NGO partners.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button onClick={() => setIsPartnersModalOpen(true)} className="btn btn-outline" style={{ padding: '0.75rem 1.25rem', fontSize: '0.92rem', fontWeight: '700', borderColor: 'rgba(59, 130, 246, 0.4)', color: '#38bdf8' }}>
              🤝 View Partners & NGOs ({partners.length})
            </button>
            <button onClick={() => setIsModalOpen(true)} className="btn btn-primary" style={{ padding: '0.75rem 1.35rem', fontSize: '0.92rem', fontWeight: '700' }}>
              + Post Large Bulk Food (3kg - 5kg)
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ background: 'var(--bg-card)', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', textTransform: 'uppercase', fontWeight: '700' }}>Large Bulk Rescued</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)', marginTop: '0.1rem' }}>380+ kg</div>
          </div>

          {/* Interactive Active Mess & NGO Partners Card */}
          <div
            onClick={() => setIsPartnersModalOpen(true)}
            style={{ background: 'rgba(59, 130, 246, 0.08)', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.3)', cursor: 'pointer', transition: 'all 0.2s ease' }}
            className="glass-card-hover"
            title="Click to view Active Mess, NGO & Vrudhashram Partners"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', textTransform: 'uppercase', fontWeight: '700' }}>Active Partners & NGOs</span>
              <span style={{ fontSize: '0.7rem', color: '#3b82f6', fontWeight: '700' }}>View List ➔</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#3b82f6', marginTop: '0.1rem' }}>
              {partners.length} Partners
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)', marginTop: '0.2rem' }}>
              <span style={{ color: '#38bdf8', fontWeight: '700' }}>{ngoPartnersCount} NGOs</span>
              {' · '}
              <span style={{ color: '#fb923c', fontWeight: '700' }}>{vrudhashramPartnersCount} Vrudhashrams</span>
              {' · '}
              <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{messPartnersCount} Messes</span>
            </div>
          </div>

          <div style={{ background: 'var(--bg-card)', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', textTransform: 'uppercase', fontWeight: '700' }}>Min Batch Weight</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#eab308', marginTop: '0.1rem' }}>3 kg – 5 kg+</div>
          </div>
        </div>
      </div>

      {message && (
        <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          {message}
        </div>
      )}

      {/* Main View Mode Selector (Tabs) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', background: 'var(--bg-input)', padding: '0.3rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <button
            onClick={() => setViewMode('ITEMS')}
            style={{
              background: viewMode === 'ITEMS' ? 'var(--primary)' : 'transparent',
              color: viewMode === 'ITEMS' ? '#ffffff' : 'var(--text-sub)',
              border: 'none',
              padding: '0.55rem 1.2rem',
              borderRadius: '9px',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.88rem',
              transition: 'all 0.2s'
            }}
          >
            🍲 Active Bulk Food Postings ({items.length})
          </button>
          <button
            onClick={() => setViewMode('PARTNERS')}
            style={{
              background: viewMode === 'PARTNERS' ? '#3b82f6' : 'transparent',
              color: viewMode === 'PARTNERS' ? '#ffffff' : 'var(--text-sub)',
              border: 'none',
              padding: '0.55rem 1.2rem',
              borderRadius: '9px',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.88rem',
              transition: 'all 0.2s'
            }}
          >
            🤝 Registered NGOs & Mess Partners ({partners.length})
          </button>
        </div>

        {viewMode === 'ITEMS' && (
          <button
            onClick={handleSeedBulk}
            disabled={seedingBulk}
            className="btn btn-outline"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}
          >
            {seedingBulk ? 'Reloading...' : '✨ Reload Fresh 3kg–5kg Dishes'}
          </button>
        )}

        {viewMode === 'PARTNERS' && (
          <button
            onClick={() => setIsRegisterPartnerModalOpen(true)}
            className="btn btn-primary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            + Register New NGO / Mess Partner
          </button>
        )}
      </div>

      {/* VIEW 1: ACTIVE BULK FOOD ITEMS */}
      {viewMode === 'ITEMS' && (
        <>
          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
            <button
              onClick={() => setActiveFilter('ALL')}
              className={`btn ${activeFilter === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '20px' }}
            >
              🌐 All Bulk Items ({items.length})
            </button>
            <button
              onClick={() => setActiveFilter('BULK_4KG_PLUS')}
              className={`btn ${activeFilter === 'BULK_4KG_PLUS' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '20px' }}
            >
              ⚖️ Extra Large (4kg - 5kg+)
            </button>
            <button
              onClick={() => setActiveFilter('HOSTEL_MESS')}
              className={`btn ${activeFilter === 'HOSTEL_MESS' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '20px' }}
            >
              🏫 Hostel Messes
            </button>
            <button
              onClick={() => setActiveFilter('HOTELS')}
              className={`btn ${activeFilter === 'HOTELS' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '20px' }}
            >
              🏨 Hotels & Canteens
            </button>
            <button
              onClick={() => setActiveFilter('FREE')}
              className={`btn ${activeFilter === 'FREE' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '20px' }}
            >
              🎁 Free (₹0)
            </button>
            <button
              onClick={() => setActiveFilter('LOW_PRICE')}
              className={`btn ${activeFilter === 'LOW_PRICE' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '20px' }}
            >
              🏷️ Low Price (&lt; ₹50)
            </button>
          </div>

          {/* Bulk Items Grid */}
          {loading ? (
            <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-sub)' }}>Loading bulk mess food items...</p>
          ) : filteredItems.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>🍲</div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>No Large Bulk Postings Available Right Now</h3>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                All previous items may have been collected or expired. Click below to load fresh 3kg–5kg dishes from partner messes!
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <button onClick={handleSeedBulk} className="btn btn-primary" disabled={seedingBulk}>
                  {seedingBulk ? 'Loading...' : '✨ Reload Sample 3kg–5kg Bulk Dishes'}
                </button>
                <button onClick={() => setIsModalOpen(true)} className="btn btn-outline">
                  + Post Food as Mess Manager
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '1.5rem' }}>
              {filteredItems.map((item) => {
                const isAvailable = item.status === 'Available';
                const donorPhone = item.phone || currentUser?.phone || '+91 98250 11223';
                const cleanPhone = donorPhone.replace(/[^0-9+]/g, '');
                const waMsg = encodeURIComponent(`Hi ${item.donorName}, I want to pick up the bulk vessel "${item.title}" (${item.quantity}) from FoodWise Mess Rescue!`);

                const expiryMs = new Date(item.expiryDate).getTime() - Date.now();
                const hoursLeft = Math.max(0, Math.floor(expiryMs / 3600000));
                const minsLeft = Math.max(0, Math.floor((expiryMs % 3600000) / 60000));
                const isUrgent = hoursLeft <= 3;

                return (
                  <div key={item._id} className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    
                    {/* Header Status & Pricing */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                      <span className={`status-badge ${isAvailable ? 'badge-safe' : 'badge-soon'}`}>
                        {isAvailable ? '🟢 Available' : '🔒 Claimed'}
                      </span>

                      {item.pricingType === 'Low Price' && item.price > 0 ? (
                        <span style={{ background: 'rgba(234, 179, 8, 0.15)', border: '1px solid rgba(234, 179, 8, 0.4)', color: '#eab308', padding: '0.25rem 0.65rem', borderRadius: '12px', fontSize: '0.825rem', fontWeight: '800' }}>
                          🏷️ ₹{item.price} / portion
                        </span>
                      ) : (
                        <span style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#10b981', padding: '0.25rem 0.65rem', borderRadius: '12px', fontSize: '0.825rem', fontWeight: '800' }}>
                          🎁 FREE (₹0)
                        </span>
                      )}
                    </div>

                    <div style={{ marginBottom: '0.35rem', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary)' }}>
                      {item.donorType === 'Hostel Mess' ? '🏫 College Hostel Mess' :
                       item.donorType === 'Hotel / Restaurant' ? '🏨 Hotel & Restaurant' :
                       item.donorType === 'Canteen / Event Caterer' ? '🏬 Canteen / Caterer' : '🏡 Bulk Partner'}
                    </div>

                    <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '0.4rem', color: 'var(--text-main)' }}>
                      {item.title}
                    </h3>

                    <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginBottom: '1rem', flex: 1, lineHeight: '1.4' }}>
                      {item.description || 'Surplus fresh cooked bulk sabzi/meal prepared under clean kitchen conditions.'}
                    </p>

                    {/* Details Box */}
                    <div style={{ background: 'var(--bg-input)', padding: '0.85rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>⚖️ Batch Weight:</span>
                        <strong style={{ color: 'var(--accent)', fontWeight: '700' }}>{item.quantity}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>📍 Pickup Spot:</span>
                        <span style={{ textAlign: 'right', fontWeight: '600' }}>{item.location}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>⏳ Safe To Eat For:</span>
                        <strong style={{ color: isUrgent ? 'var(--danger)' : 'var(--primary)' }}>
                          {hoursLeft}h {minsLeft}m Left
                        </strong>
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                      {isAvailable ? (
                        <>
                          <button
                            onClick={() => handleClaim(item._id, item.title)}
                            className="btn btn-primary"
                            style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem' }}
                          >
                            Reserve Bulk Tray 🥣
                          </button>
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${waMsg}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline"
                            style={{ padding: '0.6rem 0.8rem', fontSize: '0.85rem', borderColor: '#25D366', color: '#25D366' }}
                            title="Chat with Mess Coordinator on WhatsApp"
                          >
                            💬 WhatsApp
                          </a>
                        </>
                      ) : (
                        <div style={{ width: '100%', textAlign: 'center', padding: '0.6rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600' }}>
                          Claimed by {item.claimedBy || 'FoodWise Member'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* VIEW 2: REGISTERED NGOS & MESS PARTNERS DIRECTORY */}
      {viewMode === 'PARTNERS' && (
        <div>
          {/* Subheader & Search Bar */}
          <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ flex: 1, minWidth: '240px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="🔍 Search by NGO name, college mess, campus, location..."
                  value={partnerSearch}
                  onChange={(e) => setPartnerSearch(e.target.value)}
                  style={{ padding: '0.65rem 1rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto' }}>
                {[
                  { key: 'ALL', label: `🌐 All (${partners.length})` },
                  { key: 'NGO', label: `🤝 Registered NGOs (${ngoPartnersCount})` },
                  { key: 'Vrudhashram', label: `🏡 Vrudhashrams (${vrudhashramPartnersCount})` },
                  { key: 'Mess', label: `🏫 Hostel Messes (${messPartnersCount})` },
                  { key: 'Commercial', label: `🏨 Hotels & Canteens (${commPartnersCount})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setPartnerFilter(tab.key)}
                    style={{
                      background: partnerFilter === tab.key ? '#3b82f6' : 'transparent',
                      color: partnerFilter === tab.key ? '#ffffff' : 'var(--text-sub)',
                      border: '1px solid',
                      borderColor: partnerFilter === tab.key ? '#3b82f6' : 'var(--border)',
                      padding: '0.45rem 0.85rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              💡 <strong>How it works:</strong> Hostel messes post bulk cooked surplus here. Verified NGOs and student volunteers collect food in temperature-controlled vessels to distribute to community shelters within 60 minutes.
            </p>
          </div>

          {/* Partner Cards Grid */}
          {filteredPartners.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔍</div>
              <h3>No partners found matching your search</h3>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem' }}>Try clearing filters or search keywords.</p>
              <button onClick={() => { setPartnerSearch(''); setPartnerFilter('ALL'); }} className="btn btn-outline" style={{ marginTop: '0.5rem' }}>
                Reset Filters
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
              {filteredPartners.map((partner) => {
                const cleanPhone = (partner.phone || '').replace(/[^0-9+]/g, '');
                const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${partner.contactPerson}, contacting from FoodWise Food Rescue Network regarding ${partner.name}.`)}`;
                const isNGO = partner.category === 'NGO' || (partner.type || '').includes('NGO');
                const isVrudhashram = partner.category === 'Vrudhashram';

                // Color theme per category
                const cardBorder = isNGO
                  ? '1px solid rgba(59, 130, 246, 0.35)'
                  : isVrudhashram
                  ? '1px solid rgba(249, 115, 22, 0.4)'
                  : '1px solid var(--border)';
                const badgeBg = isNGO
                  ? 'rgba(59, 130, 246, 0.15)'
                  : isVrudhashram
                  ? 'rgba(249, 115, 22, 0.15)'
                  : 'rgba(16, 185, 129, 0.15)';
                const badgeColor = isNGO ? '#38bdf8' : isVrudhashram ? '#fb923c' : 'var(--primary)';
                const badgeBorderColor = isNGO
                  ? 'rgba(59, 130, 246, 0.3)'
                  : isVrudhashram
                  ? 'rgba(249, 115, 22, 0.35)'
                  : 'rgba(16, 185, 129, 0.3)';
                const badgeLabel = isNGO
                  ? '🤝 Registered Rescue NGO'
                  : isVrudhashram
                  ? '🏡 Vrudhashram (Old Age Home)'
                  : partner.type;

                return (
                  <div key={partner._id || partner.id} className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%', border: cardBorder }}>
                    
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                      <span style={{
                        padding: '0.25rem 0.65rem',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        background: badgeBg,
                        color: badgeColor,
                        border: '1px solid',
                        borderColor: badgeBorderColor
                      }}>
                        {badgeLabel}
                      </span>

                      <span style={{ fontSize: '0.78rem', color: '#eab308', fontWeight: '800' }}>
                        {partner.rating || '4.9 ★'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '0.2rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      {partner.name}
                      <span title="Verified Partner" style={{ fontSize: '0.9rem', color: '#10b981' }}>✅</span>
                    </h3>

                    {partner.registrationNumber && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontFamily: 'monospace' }}>
                        Reg: {partner.registrationNumber}
                      </div>
                    )}

                    <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', lineHeight: '1.4', marginBottom: '1rem', flex: 1 }}>
                      {partner.description}
                    </p>

                    {/* Metadata Box */}
                    <div style={{ background: 'var(--bg-input)', padding: '0.85rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.82rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>📍 Base / Gate:</span>
                        <strong style={{ color: 'var(--text-main)', textAlign: 'right' }}>{partner.location}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>👤 Coordinator:</span>
                        <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{partner.contactPerson}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>🕒 Active Hours:</span>
                        <span style={{ color: 'var(--accent)', fontWeight: '600' }}>{partner.activeHours}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>🍲 Track Record:</span>
                        <strong style={{ color: 'var(--primary)' }}>{partner.totalDonatedOrRescued || '50+ kg'}</strong>
                      </div>
                    </div>

                    {/* Call to actions */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                      <a
                        href={`tel:${cleanPhone}`}
                        className="btn btn-outline"
                        style={{ flex: 1, padding: '0.55rem', fontSize: '0.82rem', textAlign: 'center', textDecoration: 'none' }}
                      >
                        📞 Call Coordinator
                      </a>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline"
                        style={{ flex: 1, padding: '0.55rem', fontSize: '0.82rem', textAlign: 'center', borderColor: '#25D366', color: '#25D366', textDecoration: 'none' }}
                      >
                        💬 WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: PARTNERS DIRECTORY POPUP (When clicking Hero Card / View List) */}
      {isPartnersModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '850px', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem', position: 'relative' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Food Rescue Coalition Directory
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: '0.2rem 0 0.3rem 0' }}>
                  Active Mess Partners, NGOs & Vrudhashrams
                </h2>
                <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', margin: 0 }}>
                  {partners.length} verified food rescue organizations, college messes, vrudhashrams &amp; hospitality kitchens.
                </p>
              </div>
              <button
                onClick={() => setIsPartnersModalOpen(false)}
                className="btn btn-outline"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
              >
                ✕ Close
              </button>
            </div>

            {/* Modal Controls: Search & Category Filter */}
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ flex: 1, minWidth: '220px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="🔍 Search partners by NGO, mess, coordinator..."
                  value={partnerSearch}
                  onChange={(e) => setPartnerSearch(e.target.value)}
                  style={{ padding: '0.55rem 0.85rem', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.3rem', overflowX: 'auto' }}>
                {[
                  { key: 'ALL', label: `All (${partners.length})` },
                  { key: 'NGO', label: `NGOs (${ngoPartnersCount})` },
                  { key: 'Vrudhashram', label: `🏡 Vrudhashrams (${vrudhashramPartnersCount})` },
                  { key: 'Mess', label: `Messes (${messPartnersCount})` },
                  { key: 'Commercial', label: `Hotels (${commPartnersCount})` },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setPartnerFilter(key)}
                    style={{
                      background: partnerFilter === key ? (key === 'Vrudhashram' ? '#f97316' : '#3b82f6') : 'var(--bg-input)',
                      color: partnerFilter === key ? '#ffffff' : 'var(--text-sub)',
                      border: '1px solid',
                      borderColor: partnerFilter === key ? (key === 'Vrudhashram' ? '#f97316' : '#3b82f6') : 'var(--border)',
                      padding: '0.4rem 0.75rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.78rem',
                      fontWeight: '600',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  setIsPartnersModalOpen(false);
                  setIsRegisterPartnerModalOpen(true);
                }}
                className="btn btn-primary"
                style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}
              >
                + Register New Partner
              </button>
            </div>

            {/* Partner Cards Inside Modal */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem', maxHeight: '55vh', overflowY: 'auto', paddingRight: '0.3rem' }}>
              {filteredPartners.map((partner) => {
                const cleanPhone = (partner.phone || '').replace(/[^0-9+]/g, '');
                const isNGO = partner.category === 'NGO' || (partner.type || '').includes('NGO');
                const isVrudhashram = partner.category === 'Vrudhashram';
                const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${partner.contactPerson}, reaching out from FoodWise Food Rescue regarding ${partner.name}.`)}`;

                const cardBorderColor = isNGO
                  ? 'rgba(59, 130, 246, 0.4)'
                  : isVrudhashram
                  ? 'rgba(249, 115, 22, 0.45)'
                  : 'var(--border)';
                const badgeBg = isNGO
                  ? 'rgba(59, 130, 246, 0.15)'
                  : isVrudhashram
                  ? 'rgba(249, 115, 22, 0.15)'
                  : 'rgba(16, 185, 129, 0.15)';
                const badgeColor = isNGO ? '#38bdf8' : isVrudhashram ? '#fb923c' : 'var(--primary)';
                const badgeLabel = isNGO
                  ? '🤝 Registered NGO'
                  : isVrudhashram
                  ? '🏡 Vrudhashram'
                  : partner.type;

                return (
                  <div key={partner._id || partner.id} style={{ background: 'var(--bg-card)', border: `1px solid ${cardBorderColor}`, borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: '700', padding: '0.15rem 0.5rem', borderRadius: '12px', background: badgeBg, color: badgeColor }}>
                        {badgeLabel}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#eab308', fontWeight: '700' }}>{partner.rating}</span>
                    </div>

                    <h4 style={{ fontSize: '1.05rem', fontWeight: '800', margin: '0 0 0.35rem 0' }}>
                      {partner.name} ✅
                    </h4>

                    <p style={{ fontSize: '0.8rem', color: 'var(--text-sub)', margin: '0 0 0.75rem 0', lineHeight: '1.35', flex: 1 }}>
                      {partner.description}
                    </p>

                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <div>📍 <strong>Location:</strong> {partner.location}</div>
                      <div>👤 <strong>Contact:</strong> {partner.contactPerson} ({partner.phone})</div>
                      <div>🕒 <strong>Hours:</strong> {partner.activeHours}</div>
                      <div>🍲 <strong>Rescued/Donated:</strong> <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{partner.totalDonatedOrRescued}</span></div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <a href={`tel:${cleanPhone}`} className="btn btn-outline" style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem', textAlign: 'center', textDecoration: 'none' }}>
                        📞 Call
                      </a>
                      <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem', textAlign: 'center', borderColor: '#25D366', color: '#25D366', textDecoration: 'none' }}>
                        💬 WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTER NEW PARTNER / NGO FORM */}
      {isRegisterPartnerModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.85rem' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0 }}>🤝 Register Mess / NGO Partner</h2>
                <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
                  Join the verified food rescue network to collect or donate large bulk cooked food
                </p>
              </div>
              <button onClick={() => setIsRegisterPartnerModalOpen(false)} className="btn btn-outline" style={{ padding: '0.35rem 0.65rem' }}>✕</button>
            </div>

            <form onSubmit={handleRegisterPartner}>
              <div className="form-group">
                <label className="form-label">Organization / Mess Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Robin Hood Army Central, Hostel 4 Mess"
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Partner Type *</label>
                  <select
                    className="form-input"
                    value={partnerForm.type}
                    onChange={(e) => {
                      const typeVal = e.target.value;
                      const catVal = typeVal.includes('NGO') ? 'NGO' : typeVal.includes('Mess') ? 'Mess' : 'Commercial';
                      setPartnerForm({ ...partnerForm, type: typeVal, category: catVal });
                    }}
                  >
                    <option value="Registered Rescue NGO">🤝 Registered Rescue NGO</option>
                    <option value="College Hostel Mess">🏫 College Hostel Mess</option>
                    <option value="Hotel / Restaurant">🏨 Hotel / Restaurant</option>
                    <option value="Canteen Vendor">🏬 Canteen Vendor</option>
                    <option value="Event Caterer">🎉 Event Caterer</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Govt/Reg ID (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. NGO-GJ-2024-XXXX"
                    value={partnerForm.registrationNumber}
                    onChange={(e) => setPartnerForm({ ...partnerForm, registrationNumber: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Contact Person Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Rajesh Patel (Lead)"
                    value={partnerForm.contactPerson}
                    onChange={(e) => setPartnerForm({ ...partnerForm, contactPerson: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Mobile Number *</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="e.g. +91 98250 11223"
                    value={partnerForm.phone}
                    onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Location / Pickup Gate *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Navrangpura Campus Gate 2, SG Highway Service Gate"
                  value={partnerForm.location}
                  onChange={(e) => setPartnerForm({ ...partnerForm, location: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Operating / Pickup Hours</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Daily 2:30 PM & 9:00 PM"
                    value={partnerForm.activeHours}
                    onChange={(e) => setPartnerForm({ ...partnerForm, activeHours: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Coverage Area</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. University Campus & West Zone"
                    value={partnerForm.coverageArea}
                    onChange={(e) => setPartnerForm({ ...partnerForm, coverageArea: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Brief Description of Rescue Operations</label>
                <textarea
                  className="form-textarea"
                  rows="2"
                  placeholder="e.g. Voluntary team of 15 members collecting mess surplus in insulated containers to feed nearest night shelter."
                  value={partnerForm.description}
                  onChange={(e) => setPartnerForm({ ...partnerForm, description: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsRegisterPartnerModalOpen(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={registeringPartner}>
                  {registeringPartner ? 'Registering...' : 'Complete Partner Registration →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: POST LARGE BULK FOOD (3kg - 5kg) FORM */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.85rem' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0 }}>🏫 Post Large Bulk Food (3kg - 5kg+)</h2>
                <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>For Hostel Messes, Canteens & Hotel Catering surplus</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="btn btn-outline" style={{ padding: '0.35rem 0.65rem' }}>✕</button>
            </div>

            {/* Quick Presets */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                ⚡ Quick 1-Click Bulk Presets:
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handlePresetSelect('🍲 Fresh Mix Veg Sabzi (Bulk Vessel)', '4 kg Bulk Vessel', 'Bulk Extra Large (4kg - 5kg+)', 'Hostel Mess', 'Free', 0)}
                  style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--primary)', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                >
                  🥦 Veg Sabzi (4 kg) - Free
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect('🍛 Shahi Paneer Gravy (Bulk Tray)', '3.5 kg Large Tray', 'Bulk Large (3kg - 4kg)', 'Hotel / Restaurant', 'Low Price', 30)}
                  style={{ background: 'rgba(234, 179, 8, 0.1)', border: '1px solid rgba(234, 179, 8, 0.3)', color: '#eab308', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                >
                  🧀 Shahi Paneer (3.5 kg) - ₹30
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect('🍚 Steamed Basmati Rice (Large Container)', '5 kg Extra Large Vessel', 'Bulk Extra Large (4kg - 5kg+)', 'Hostel Mess', 'Free', 0)}
                  style={{ background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', color: 'var(--accent)', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                >
                  🍚 Basmati Rice (5 kg) - Free
                </button>
              </div>
            </div>

            <form onSubmit={handleCreatePost}>
              <div className="form-group">
                <label className="form-label">Dish / Cooked Food Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Dal Tadka (Bulk 4kg Vessel), Mix Veg Sabzi"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Bulk Quantity / Weight *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 4 kg, 3.5 kg, 5 kg Vessel"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bulk Size Category *</label>
                  <select
                    className="form-input"
                    value={form.quantitySize}
                    onChange={(e) => setForm({ ...form, quantitySize: e.target.value })}
                  >
                    <option value="Bulk Extra Large (4kg - 5kg+)">⚖️ Extra Large Bulk Vessel (4kg - 5kg+)</option>
                    <option value="Bulk Large (3kg - 4kg)">⚖️ Large Bulk Tray (3kg - 4kg)</option>
                    <option value="Medium Batch (2kg - 3kg)">⚖️ Medium Batch (2kg - 3kg)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Pricing Model *</label>
                  <select
                    className="form-input"
                    value={form.pricingType}
                    onChange={(e) => setForm({ ...form, pricingType: e.target.value, price: e.target.value === 'Free' ? 0 : form.price || 20 })}
                  >
                    <option value="Free">🎁 Free Donation (₹0)</option>
                    <option value="Low Price">🏷️ Low Price / Nominal Fee</option>
                  </select>
                </div>
                {form.pricingType === 'Low Price' && (
                  <div className="form-group">
                    <label className="form-label">Nominal Price (₹ per portion/tray)</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      className="form-input"
                      placeholder="e.g. 20 or 30"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Consume Before (Date & Time) *</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Container Requirement</label>
                  <select className="form-input" value="yes" disabled>
                    <option value="yes">🥣 Receiver Must Bring Vessel / Utensil</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Mobile Contact Number 📱</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="e.g. +91 98250 11223"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Pickup Location Gate</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Hostel 3 Mess Counter Gate"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Description & Kitchen Hygiene Note</label>
                <textarea
                  className="form-textarea"
                  rows="2"
                  placeholder="e.g. Cooked fresh today in clean hostel mess kitchen. Pure vegetarian."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Posting...' : 'Post Bulk Food →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
