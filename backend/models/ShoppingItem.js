// models/ShoppingItem.js
const mongoose = require('mongoose');

const ShoppingItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, default: 'Groceries' },
  quantity: { type: String, default: '1' },
  isBought: { type: Boolean, default: false },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('ShoppingItem', ShoppingItemSchema);
