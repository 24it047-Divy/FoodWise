// routes/shopping.js
const express = require('express');
const ShoppingItem = require('../models/ShoppingItem');
const FoodItem = require('../models/FoodItem');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get shopping list for logged in user
router.get('/', protect, async (req, res) => {
  try {
    const items = await ShoppingItem.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add item to shopping list
router.post('/', protect, async (req, res) => {
  const { name, category, quantity } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Item name is required' });
  }

  try {
    const item = await ShoppingItem.create({
      name,
      category: category || 'Groceries',
      quantity: quantity || '1',
      isBought: false,
      user: req.user._id,
    });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle bought state or update item
router.put('/:id', protect, async (req, res) => {
  try {
    let item = await ShoppingItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Shopping item not found' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    item = await ShoppingItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete shopping item
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await ShoppingItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await item.deleteOne();
    res.json({ message: 'Shopping item removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// 1-Click Restock: Move all bought shopping items into Food Inventory
router.post('/restock', protect, async (req, res) => {
  try {
    const boughtItems = await ShoppingItem.find({ user: req.user._id, isBought: true });

    if (boughtItems.length === 0) {
      return res.status(400).json({ message: 'No checked items to restock into inventory' });
    }

    const defaultExpiry = new Date();
    defaultExpiry.setDate(defaultExpiry.getDate() + 7); // Default 7 days expiry

    const newFoodItems = [];
    for (const sItem of boughtItems) {
      const foodItem = await FoodItem.create({
        name: sItem.name,
        category: sItem.category || 'Pantry',
        quantity: sItem.quantity || '1',
        storageLocation: 'Pantry',
        expiryDate: defaultExpiry,
        notes: 'Added via Smart Shopping List Restock',
        user: req.user._id
      });
      newFoodItems.push(foodItem);
    }

    // Delete restocked items from shopping list
    await ShoppingItem.deleteMany({ user: req.user._id, isBought: true });

    res.json({
      message: `Successfully moved ${newFoodItems.length} items to Food Inventory!`,
      restockedCount: newFoodItems.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to restock items' });
  }
});

module.exports = router;
