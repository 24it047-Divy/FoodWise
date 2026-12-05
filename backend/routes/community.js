// routes/community.js
const express = require('express');
const SharedFoodItem = require('../models/SharedFoodItem');
const Partner = require('../models/Partner');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Indian Mess & Commercial Food Rescue Sample Postings (EXCLUSIVELY Large 3kg, 4kg, 5kg+ Bulk Sizes)
const getFreshSampleItems = () => [
  {
    title: '🍲 Fresh Mix Veg Sabzi (Bulk Vessel)',
    description: 'Freshly prepared evening dinner surplus from Hostel 3 Central Mess. Pure veg cooked in clean oil. Ideal for students, staff, or community sharing.',
    quantity: '4 kg Bulk Vessel',
    quantitySize: 'Bulk Extra Large (4kg - 5kg+)',
    expiryHours: 5,
    storageLocation: 'Hostel 3 Mess Kitchen',
    donorName: 'Hostel 3 Central Mess',
    donorType: 'Hostel Mess',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Free',
    price: 0,
    safeHours: 6,
    containerRequired: true,
    phone: '+91 98250 11223',
    contactInfo: 'messmanager.h3@college.edu',
    location: 'Hostel 3 Mess Gate (0.3 km away)',
    status: 'Available'
  },
  {
    title: '🍛 Shahi Paneer Gravy & Jeera Rice (Large Tray)',
    description: 'Hotel dinner catering surplus. High quality fresh gravy paneer sabzi and fragrant basmati rice.',
    quantity: '3.5 kg Large Tray',
    quantitySize: 'Bulk Large (3kg - 4kg)',
    expiryHours: 4,
    storageLocation: 'Hotel Hot Cabinet',
    donorName: 'Grand City Hotel Canteen',
    donorType: 'Hotel / Restaurant',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Low Price',
    price: 30,
    safeHours: 6,
    containerRequired: true,
    phone: '+91 98765 99887',
    contactInfo: 'events@grandcityhotel.com',
    location: 'Grand Hotel Service Gate (0.9 km away)',
    status: 'Available'
  },
  {
    title: '🍲 Yellow Dal Tadka & Chapatis (Bulk Batch)',
    description: 'Canteen afternoon lunch remaining large batch. Freshly tempered yellow dal and warm chapatis.',
    quantity: '3 kg Large Batch',
    quantitySize: 'Bulk Large (3kg - 4kg)',
    expiryHours: 6,
    storageLocation: 'Canteen Counter',
    donorName: 'Campus IT Park Canteen',
    donorType: 'Canteen / Event Caterer',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Free',
    price: 0,
    safeHours: 6,
    containerRequired: true,
    phone: '+91 99099 44332',
    contactInfo: 'canteen@itpark.org',
    location: 'Campus Canteen Pickup Spot (0.5 km away)',
    status: 'Available'
  },
  {
    title: '🍚 Steamed Basmati Rice (Bulk Mess Container)',
    description: 'Freshly steamed white basmati rice remaining from Hostel 2 dinner service.',
    quantity: '5 kg Extra Large Vessel',
    quantitySize: 'Bulk Extra Large (4kg - 5kg+)',
    expiryHours: 5,
    storageLocation: 'Hostel 2 Mess Kitchen',
    donorName: 'Hostel 2 Dining Hall',
    donorType: 'Hostel Mess',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Free',
    price: 0,
    safeHours: 6,
    containerRequired: true,
    phone: '+91 98980 55443',
    contactInfo: 'hostel2mess@college.edu',
    location: 'Hostel 2 Mess Counter (0.4 km away)',
    status: 'Available'
  },
  {
    title: '🥘 Aloo Matar & Kadhi Pakoda (Large Vessel)',
    description: 'Wholesome Gujarati style Kadhi Pakoda & Aloo Matar curry cooked in hygienic hostel mess kitchen.',
    quantity: '4.5 kg Bulk Vessel',
    quantitySize: 'Bulk Extra Large (4kg - 5kg+)',
    expiryHours: 6,
    storageLocation: 'Sardar Patel Mess Counter',
    donorName: 'Sardar Patel PG Girls Hostel Mess',
    donorType: 'Hostel Mess',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Free',
    price: 0,
    safeHours: 6,
    containerRequired: true,
    phone: '+91 98790 88221',
    contactInfo: 'sardarpatel.mess@college.edu',
    location: 'University Girls Hostel Complex (0.7 km away)',
    status: 'Available'
  },
  {
    title: '🫓 Fresh Tawa Roti Bundle (50 Pcs Tray)',
    description: 'Stack of freshly made wheat rotis lightly applied with pure ghee. Packaged in clean food-grade foil.',
    quantity: '50 Rotis (approx 3.2 kg)',
    quantitySize: 'Bulk Large (3kg - 4kg)',
    expiryHours: 4,
    storageLocation: 'Hostel 3 Mess Counter',
    donorName: 'Hostel 3 Central Mess',
    donorType: 'Hostel Mess',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Free',
    price: 0,
    safeHours: 6,
    containerRequired: true,
    phone: '+91 98250 11223',
    contactInfo: 'messmanager.h3@college.edu',
    location: 'Hostel 3 Mess Gate (0.3 km away)',
    scope: 'mess',
    status: 'Available'
  }
];

// Neighbourhood / Household Community Share Sample Postings (Worth-the-Trip Bundles, Relocation Clear-Outs & Event Surpluses)
const getFreshCommunitySampleItems = () => [
  {
    title: '🚚 Relocation Full Pantry Clear-Out Bundle',
    description: 'Moving cities this weekend — giving away all sealed & fresh kitchen staples together as one pickup bundle.',
    quantity: '11 kg Total Bundle',
    quantitySize: 'Bulk Extra Large (4kg - 5kg+)',
    shareReason: 'Moving Out / Relocation',
    worthHighlight: 'Worth ~₹1,150 • 5 Staples',
    bundleItems: ['5 kg Wheat Atta (Sealed)', '3 kg Basmati Rice', '2L Sunflower Oil', '1 kg Toor Dal', 'Assorted Whole Spices'],
    expiryHours: 168,
    storageLocation: 'Pantry',
    donorName: 'Kabir Malhotra (Apt 304)',
    donorType: 'Individual',
    foodCategory: 'Packaged Goods',
    pricingType: 'Free',
    price: 0,
    safeHours: 168,
    containerRequired: false,
    phone: '+91 99091 66447',
    contactInfo: 'kabir.m@example.com',
    location: 'University Road Society Gate (0.4 km away)',
    scope: 'community',
    status: 'Available'
  },
  {
    title: '🎉 Family Pooja & Function Surplus Snack Boxes',
    description: 'Extra hygienically packed mithai, samosa & dhokla boxes left untouched after our family pooja ceremony. Pick only the boxes you need!',
    quantity: '47 Items Total',
    quantitySize: 'Bulk Large (3kg - 4kg)',
    shareReason: 'Party / Pooja / Function',
    worthHighlight: 'Feeds 15+ People',
    bundleItems: ['15 Kaju Katli Boxes', '15 Mohanthal Boxes', '15 Samosa & Dhokla Packs', '2 Mango Juice Bottles (2L)'],
    expiryHours: 14,
    storageLocation: 'Kitchen Counter',
    donorName: 'Meera & Rajesh Shah',
    donorType: 'Individual',
    foodCategory: 'Bakery & Snacks',
    pricingType: 'Free',
    price: 0,
    safeHours: 14,
    containerRequired: false,
    phone: '+91 98251 44556',
    contactInfo: 'meera.shah@example.com',
    location: 'Sunrise Residency, Block B Gate (0.2 km away)',
    scope: 'community',
    status: 'Available'
  },
  {
    title: '🏢 Tech Seminar Leftover Meal & Juice Boxes',
    description: 'Unopened individual snack boxes remaining after our afternoon office workshop. Freshly delivered at 2 PM today.',
    quantity: '18 Sealed Meal Packs',
    quantitySize: 'Bulk Extra Large (4kg - 5kg+)',
    shareReason: 'Office / Campus Event',
    worthHighlight: 'Feeds 18 People',
    bundleItems: ['18 Veg Grilled Sandwich Boxes', '18 Paper Boat Juice Packs', '12 Chocolate Muffins'],
    expiryHours: 10,
    storageLocation: 'Office Pantry',
    donorName: 'Aarav Patel (Event Lead)',
    donorType: 'Individual',
    foodCategory: 'Cooked Sabzi & Meals',
    pricingType: 'Free',
    price: 0,
    safeHours: 10,
    containerRequired: false,
    phone: '+91 98981 77220',
    contactInfo: 'aarav.events@example.com',
    location: 'Navrangpura IT Hub Reception (0.5 km away)',
    scope: 'community',
    status: 'Available'
  },
  {
    title: '🌾 Village Farm Direct Mango & Veggie Crate',
    description: 'Received a huge 7 kg farm-fresh produce crate from our hometown farm — splitting the extra half crate with neighbours.',
    quantity: '7 kg Farm Crate',
    quantitySize: 'Bulk Extra Large (4kg - 5kg+)',
    shareReason: 'Farm / Wholesale Split',
    worthHighlight: 'Worth ~₹900 • 7 kg Crate',
    bundleItems: ['4 kg Gir Kesar Mangoes', '2 kg Organic Potatoes', '1 kg Red Onions'],
    expiryHours: 72,
    storageLocation: 'Pantry',
    donorName: 'Rohan Desai',
    donorType: 'Individual',
    foodCategory: 'Raw Groceries',
    pricingType: 'Low Price',
    price: 80,
    safeHours: 72,
    containerRequired: true,
    phone: '+91 98254 90123',
    contactInfo: 'rohan.desai@example.com',
    location: 'Vastrapur Lake Park Gate (0.8 km away)',
    scope: 'community',
    status: 'Available'
  },
  {
    title: '❄️ Pre-Vacation Full Fridge Clear-Out Bag',
    description: 'Leaving for a 10-day trip tonight! Bundling all fresh dairy, vegetables, and fruits in one clean carry bag.',
    quantity: '4.5 kg Mixed Bag',
    quantitySize: 'Bulk Large (3kg - 4kg)',
    shareReason: 'Pre-Travel Fridge Clear-Out',
    worthHighlight: 'Worth ~₹700 • 6 Items',
    bundleItems: ['2L Sealed Milk Cartons', '1.5 kg Spinach & Tomatoes', '500g Butter & Fresh Paneer', '1 Dozen Apples & Bananas'],
    expiryHours: 36,
    storageLocation: 'Refrigerator',
    donorName: 'Neha Joshi (Block C)',
    donorType: 'Individual',
    foodCategory: 'Raw Groceries',
    pricingType: 'Free',
    price: 0,
    safeHours: 36,
    containerRequired: false,
    phone: '+91 97234 55119',
    contactInfo: 'neha.joshi@example.com',
    location: 'Greenwoods Society Main Gate (0.3 km away)',
    scope: 'community',
    status: 'Available'
  },
  {
    title: '🥖 Society Bakery Assorted End-of-Day Crate',
    description: 'Local society bakehouse surplus crate packed cleanly at closing time — ideal for student flats or large families.',
    quantity: '22 Bakery Items',
    quantitySize: 'Bulk Large (3kg - 4kg)',
    shareReason: 'Office / Campus Event',
    worthHighlight: 'Worth ~₹850 • 22 Pcs',
    bundleItems: ['6 Multigrain Bread Loaves', '8 Butter Croissants', '8 Veg Puffs & Muffins'],
    expiryHours: 24,
    storageLocation: 'Pantry',
    donorName: 'BakeHouse Community Drop',
    donorType: 'Individual',
    foodCategory: 'Bakery & Snacks',
    pricingType: 'Low Price',
    price: 50,
    safeHours: 24,
    containerRequired: false,
    phone: '+91 98791 33008',
    contactInfo: 'bakehouse.drop@example.com',
    location: 'Commerce Six Roads Corner (0.6 km away)',
    scope: 'community',
    status: 'Available'
  }
];

const SAMPLE_PARTNERS = [
  // Registered NGOs
  {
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
  // Mess, Hotel & Canteen Donors
  {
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
  },
  {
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
  }
];

const MESS_SCOPE_FILTER = {
  $or: [
    { scope: 'mess' },
    { scope: { $exists: false }, donorType: { $ne: 'Individual' } }
  ]
};

const COMMUNITY_SCOPE_FILTER = {
  $or: [
    { scope: 'community' },
    { scope: { $exists: false }, donorType: 'Individual' }
  ]
};

function buildBundleSubItems(items = []) {
  return items.map((raw) => {
    const trimmed = String(raw).trim();
    // Match countable items like "15 Kaju Katli Boxes" (not weights/volumes like "5 kg", "2L", "500g", "1.5 kg")
    const match = trimmed.match(/^(\d+)\s+(.+)$/);
    if (match) {
      const qty = Number(match[1]);
      const label = match[2].trim();
      const isWeightOrVolume = /^(kg|g|gm|gms|l|ml|litre|litres|liter|liters|x)\b/i.test(label);
      if (qty > 1 && !isWeightOrVolume) {
        return { name: label, totalQty: qty, remainingQty: qty, claimedBy: '' };
      }
    }
    return { name: trimmed, totalQty: 1, remainingQty: 1, claimedBy: '' };
  });
}

async function seedItemsFromSamples(samples, scope, userId, deleteFilter) {
  await SharedFoodItem.deleteMany(deleteFilter);
  for (const sample of samples) {
    const { expiryHours, ...rest } = sample;
    await SharedFoodItem.create({
      ...rest,
      bundleSubItems: buildBundleSubItems(rest.bundleItems || []),
      scope,
      expiryDate: new Date(Date.now() + (expiryHours || 5) * 3600000),
      preparationTime: new Date(Date.now() - 1 * 3600000),
      user: userId
    });
  }
}

// Helper to reseed bulk fresh mess items
async function reseedFreshBulkItems(userId) {
  await seedItemsFromSamples(getFreshSampleItems(), 'mess', userId, MESS_SCOPE_FILTER);
}

// Helper to reseed neighbourhood/community share items
async function reseedCommunityItems(userId) {
  await seedItemsFromSamples(getFreshCommunitySampleItems(), 'community', userId, COMMUNITY_SCOPE_FILTER);
}

// Get available food postings (filtered by ?scope=mess or ?scope=community)
router.get('/', protect, async (req, res) => {
  try {
    const { scope } = req.query;
    const now = Date.now();

    if (scope === 'mess') {
      let items = await SharedFoodItem.find(MESS_SCOPE_FILTER).sort({ createdAt: -1 });
      const hasActiveFreshItems = items.some(i => new Date(i.expiryDate).getTime() > now);
      if (items.length === 0 || !hasActiveFreshItems) {
        await reseedFreshBulkItems(req.user._id);
        items = await SharedFoodItem.find(MESS_SCOPE_FILTER).sort({ createdAt: -1 });
      }
      return res.json(items);
    }

    if (scope === 'community') {
      let items = await SharedFoodItem.find(COMMUNITY_SCOPE_FILTER).sort({ createdAt: -1 });
      const hasActiveFreshItems = items.some(i => new Date(i.expiryDate).getTime() > now);
      const hasSubItems = items.some(i => Array.isArray(i.bundleSubItems) && i.bundleSubItems.length > 0);
      if (items.length === 0 || !hasActiveFreshItems || !hasSubItems) {
        await reseedCommunityItems(req.user._id);
        items = await SharedFoodItem.find(COMMUNITY_SCOPE_FILTER).sort({ createdAt: -1 });
      }
      return res.json(items);
    }

    let items = await SharedFoodItem.find().sort({ createdAt: -1 });
    const hasActiveFreshItems = items.some(i => new Date(i.expiryDate).getTime() > now);
    if (items.length === 0 || !hasActiveFreshItems) {
      await reseedFreshBulkItems(req.user._id);
      await reseedCommunityItems(req.user._id);
      items = await SharedFoodItem.find().sort({ createdAt: -1 });
    }

    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Explicit endpoint to reload / reseed fresh large bulk items (3kg - 5kg) for Mess Rescue
router.post('/seed-bulk', protect, async (req, res) => {
  try {
    await reseedFreshBulkItems(req.user._id);
    const items = await SharedFoodItem.find(MESS_SCOPE_FILTER).sort({ createdAt: -1 });
    res.json({ message: 'Loaded fresh 3kg–5kg bulk mess & hotel rescue food items!', items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to seed bulk items' });
  }
});

// Explicit endpoint to reload / reseed neighbourhood share items for Community Share
router.post('/seed-community', protect, async (req, res) => {
  try {
    await reseedCommunityItems(req.user._id);
    const items = await SharedFoodItem.find(COMMUNITY_SCOPE_FILTER).sort({ createdAt: -1 });
    res.json({ message: 'Loaded fresh neighbourhood & household food share listings!', items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to seed community items' });
  }
});

// ==========================================
// ACTIVE MESS & REGISTERED NGO PARTNER ROUTES
// ==========================================

// Get list of all registered Mess, NGO & Vrudhashram Partners
router.get('/partners', protect, async (req, res) => {
  try {
    let partners = await Partner.find().sort({ createdAt: -1 });

    // Auto-seed if empty or missing Vrudhashram
    const hasVrudhashram = partners.some(p => p.category === 'Vrudhashram' || (p.type || '').includes('Vrudhashram'));
    if (partners.length === 0 || !hasVrudhashram) {
      await Partner.deleteMany({});
      await Partner.insertMany(SAMPLE_PARTNERS);
      partners = await Partner.find().sort({ createdAt: -1 });
    }

    // Optional category filter (?category=Vrudhashram, ?category=NGO, etc.)
    if (req.query.category && req.query.category !== 'ALL') {
      partners = partners.filter(p => p.category === req.query.category);
    }

    res.json(partners);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching partners' });
  }
});

// Register a new NGO, Mess or Vrudhashram Partner
router.post('/partners', protect, async (req, res) => {
  const {
    name,
    type,
    category,
    location,
    contactPerson,
    phone,
    email,
    activeHours,
    description,
    coverageArea,
    registrationNumber
  } = req.body;

  if (!name || !type || !location || !contactPerson || !phone) {
    return res.status(400).json({ message: 'Partner Name, Type, Location, Contact Person, and Phone are required' });
  }

  try {
    const determinedCategory = category || (
      type.includes('Vrudhashram') ? 'Vrudhashram' :
      type.includes('NGO') ? 'NGO' :
      type.includes('Mess') ? 'Mess' : 'Commercial'
    );

    const newPartner = await Partner.create({
      name,
      type,
      category: determinedCategory,
      location,
      contactPerson,
      phone,
      email: email || '',
      activeHours: activeHours || 'Daily 12:00 PM – 8:30 PM',
      description: description || 'Registered partner on FoodWise Food Rescue Network.',
      coverageArea: coverageArea || 'Local campus & community zone',
      registrationNumber: registrationNumber || `FW-REG-${Date.now().toString().slice(-5)}`,
      totalDonatedOrRescued: 'New Partner (0 kg)',
      rating: '5.0 ★',
      verified: true
    });

    res.status(201).json({ message: '🎉 Partner registered successfully!', partner: newPartner });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to register partner' });
  }
});

// Post a surplus item for mess/hotel food rescue or community sharing
router.post('/', protect, async (req, res) => {
  const {
    title,
    description,
    quantity,
    quantitySize,
    expiryDate,
    storageLocation,
    donorType,
    foodCategory,
    pricingType,
    price,
    preparationTime,
    safeHours,
    containerRequired,
    location,
    contactInfo,
    phone,
    scope,
    shareReason,
    bundleItems,
    worthHighlight
  } = req.body;

  if (!title || !expiryDate) {
    return res.status(400).json({ message: 'Title and Expiry Date are required' });
  }

  const resolvedScope = scope || (donorType === 'Individual' ? 'community' : 'mess');
  const isCommunity = resolvedScope === 'community';
  const parsedBundleItems = Array.isArray(bundleItems)
    ? bundleItems.map(s => String(s).trim()).filter(Boolean)
    : typeof bundleItems === 'string'
      ? bundleItems.split(',').map(s => s.trim()).filter(Boolean)
      : [];

  try {
    const sharedItem = await SharedFoodItem.create({
      title,
      description: description || '',
      quantity: quantity || (isCommunity ? '3+ Items Bundle' : '3 kg Bulk'),
      quantitySize: quantitySize || (isCommunity ? 'Medium Batch (1kg - 2kg)' : 'Bulk Large (3kg - 4kg)'),
      scope: resolvedScope,
      shareReason: shareReason || '',
      bundleItems: parsedBundleItems,
      bundleSubItems: buildBundleSubItems(parsedBundleItems),
      worthHighlight: worthHighlight || '',
      expiryDate,
      storageLocation: storageLocation || (isCommunity ? 'Pantry / Fridge' : 'Mess Counter'),
      donorName: req.user.name || (isCommunity ? 'Neighbour' : 'Mess Manager'),
      donorType: donorType || (isCommunity ? 'Individual' : 'Hostel Mess'),
      foodCategory: foodCategory || (isCommunity ? 'Raw Groceries' : 'Cooked Sabzi & Meals'),
      pricingType: pricingType || 'Free',
      price: pricingType === 'Low Price' ? Number(price || 20) : 0,
      preparationTime: preparationTime || new Date(),
      safeHours: Number(safeHours || (isCommunity ? 24 : 6)),
      containerRequired: containerRequired !== undefined ? Boolean(containerRequired) : !isCommunity,
      phone: phone || req.user.phone || '+91 98765 43210',
      contactInfo: contactInfo || req.user.email,
      location: location || (isCommunity ? 'Local Neighbourhood Pickup (0.4 km away)' : 'Hostel Mess Pickup Counter (0.3 km away)'),
      user: req.user._id,
      status: 'Available'
    });

    res.status(201).json(sharedItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Claim a shared community / mess food item (supports selective item + quantity claiming)
router.put('/:id/claim', protect, async (req, res) => {
  try {
    let item = await SharedFoodItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Food item not found' });

    const claimerName = req.user.name || 'FoodWise Member';
    const selections = Array.isArray(req.body?.selections) ? req.body.selections : [];
    const selectedItems = Array.isArray(req.body?.selectedItems)
      ? req.body.selectedItems.map(s => String(s).trim()).filter(Boolean)
      : [];

    if ((!item.bundleSubItems || item.bundleSubItems.length === 0) && Array.isArray(item.bundleItems) && item.bundleItems.length > 0) {
      item.bundleSubItems = buildBundleSubItems(item.bundleItems);
    }

    if (Array.isArray(item.bundleSubItems) && item.bundleSubItems.length > 0) {
      const qtyByName = new Map();
      selections.forEach((sel) => {
        if (sel?.name && Number(sel.qty) > 0) {
          qtyByName.set(String(sel.name).trim(), Number(sel.qty));
        }
      });
      selectedItems.forEach((name) => {
        if (!qtyByName.has(name)) {
          qtyByName.set(name, Infinity);
        }
      });

      const claimAllRemaining = qtyByName.size === 0;
      const claimedSummary = [];

      item.bundleSubItems.forEach((sub) => {
        if (sub.remainingQty <= 0) return;

        const requested = claimAllRemaining ? sub.remainingQty : (qtyByName.get(sub.name) || 0);
        if (requested <= 0) return;

        const takeQty = Math.min(sub.remainingQty, requested);
        sub.remainingQty -= takeQty;
        const entry = sub.totalQty > 1 ? `${claimerName} (${takeQty})` : claimerName;
        sub.claimedBy = sub.claimedBy ? `${sub.claimedBy}, ${entry}` : entry;
        claimedSummary.push(sub.totalQty > 1 ? `${takeQty}x ${sub.name}` : sub.name);
      });

      if (claimedSummary.length === 0) {
        return res.status(400).json({ message: 'No available quantity left for the selected items.' });
      }

      const remainingTotal = item.bundleSubItems.reduce((sum, s) => sum + (s.remainingQty || 0), 0);
      item.status = remainingTotal === 0 ? 'Claimed' : 'Partially Claimed';

      const prevClaimers = item.claimedBy ? item.claimedBy.split(',').map(s => s.trim()).filter(Boolean) : [];
      if (!prevClaimers.includes(claimerName)) {
        prevClaimers.push(claimerName);
      }
      item.claimedBy = prevClaimers.join(', ');
      await item.save();

      const msg = remainingTotal === 0
        ? `Reserved ${claimedSummary.join(', ')}! All items in this listing are now claimed.`
        : `Reserved ${claimedSummary.join(', ')}! Other items/boxes remain available for neighbours.`;

      return res.json({ message: msg, item });
    }

    item.status = 'Claimed';
    item.claimedBy = claimerName;
    await item.save();

    res.json({ message: 'Item claimed successfully! Please contact provider for pickup.', item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
