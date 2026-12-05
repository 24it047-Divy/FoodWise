// models/SharedFoodItem.js
const mongoose = require('mongoose');

const SharedFoodItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  quantity: { type: String, default: '1' },
  quantitySize: { type: String, enum: ['Bulk Extra Large (4kg - 5kg+)', 'Bulk Large (3kg - 4kg)', 'Medium Batch (2kg - 3kg)', 'Medium Batch (1kg - 2kg)', 'Portion Meal Box'], default: 'Bulk Large (3kg - 4kg)' },
  scope: { type: String, enum: ['mess', 'community'], default: 'community' },
  shareReason: { type: String, default: '' },
  bundleItems: { type: [String], default: [] },
  bundleSubItems: [
    {
      name: { type: String, required: true },
      totalQty: { type: Number, default: 1 },
      remainingQty: { type: Number, default: 1 },
      claimedBy: { type: String, default: '' }
    }
  ],
  worthHighlight: { type: String, default: '' },
  expiryDate: { type: Date, required: true },
  storageLocation: { type: String, default: 'Mess Counter' },
  donorName: { type: String, required: true },
  donorType: { type: String, enum: ['Individual', 'Hostel Mess', 'Hotel / Restaurant', 'Canteen / Event Caterer'], default: 'Hostel Mess' },
  foodCategory: { type: String, enum: ['Cooked Sabzi & Meals', 'Raw Groceries', 'Packaged Goods', 'Bakery & Snacks'], default: 'Cooked Sabzi & Meals' },
  pricingType: { type: String, enum: ['Free', 'Low Price'], default: 'Free' },
  price: { type: Number, default: 0 },
  preparationTime: { type: Date, default: Date.now },
  safeHours: { type: Number, default: 6 },
  containerRequired: { type: Boolean, default: true },
  phone: { type: String, default: '+91 98765 43210' },
  contactInfo: { type: String, default: 'Contact via FoodWise App' },
  location: { type: String, default: 'Hostel 3 Mess Counter (0.3 km away)' },
  status: { type: String, enum: ['Available', 'Partially Claimed', 'Claimed'], default: 'Available' },
  claimedBy: { type: String, default: '' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('SharedFoodItem', SharedFoodItemSchema);
