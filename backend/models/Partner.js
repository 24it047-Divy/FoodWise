// models/Partner.js
const mongoose = require('mongoose');

const PartnerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: [
      'Vrudhashram (Old Age Home)',
      'Registered Rescue NGO',
      'College Hostel Mess',
      'Hotel / Restaurant',
      'Canteen Vendor',
      'Event Caterer',
      'Shelter & Orphanage'
    ], 
    required: true 
  },
  category: { 
    type: String, 
    enum: ['Vrudhashram', 'NGO', 'Mess', 'Commercial'], 
    default: 'Vrudhashram' 
  },
  location: { type: String, required: true },
  contactPerson: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, default: '' },
  totalDonatedOrRescued: { type: String, default: '50+ kg' },
  rating: { type: String, default: '4.9 ★' },
  verified: { type: Boolean, default: true },
  activeHours: { type: String, default: 'Daily 12:00 PM – 8:30 PM' },
  description: { type: String, default: '' },
  coverageArea: { type: String, default: 'Citywide & University Campus' },
  registrationNumber: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Partner', PartnerSchema);
