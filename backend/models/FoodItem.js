// models/FoodItem.js
const mongoose = require('mongoose');

const FoodItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, default: 'Pantry' },
  quantity: { type: String, default: '1' },
  expiryDate: { type: Date, required: true },
  storageLocation: { type: String, default: 'Pantry' },
  notes: { type: String, default: '' },
  estimatedCost: { type: Number, default: 4.50 },
  status: { type: String, enum: ['Active', 'Consumed', 'Shared', 'Expired'], default: 'Active' },
  consumedAt: { type: Date },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('FoodItem', FoodItemSchema);

