// routes/food.js
const express = require('express');
const FoodItem = require('../models/FoodItem');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Authentic Indian Household Sample Groceries (Prices in INR ₹)
const SAMPLE_GROCERIES = [
  { name: 'Amul Taaza Toned Milk', category: 'Dairy', quantity: '1 Litre Pouch', storageLocation: 'Refrigerator', daysOffset: 2, estimatedCost: 66, notes: 'Expires soon! Best for Chai, Coffee, or Kheer.' },
  { name: 'Fresh Malai Paneer', category: 'Dairy', quantity: '200g Pack', storageLocation: 'Refrigerator', daysOffset: 1, estimatedCost: 120, notes: 'Use for Paneer Bhurji or Palak Paneer immediately.' },
  { name: 'Fresh Palak (Spinach)', category: 'Produce', quantity: '1 Bunch (250g)', storageLocation: 'Refrigerator', daysOffset: 3, estimatedCost: 30, notes: 'Wash & cook Palak Paneer or Dal Palak.' },
  { name: 'Fresh Dahi (Curd)', category: 'Dairy', quantity: '500g Tub', storageLocation: 'Refrigerator', daysOffset: 4, estimatedCost: 45, notes: 'Great for Kadhi, Dahi Aloo, or Raita.' },
  { name: 'Aashirvaad Whole Wheat Atta', category: 'Pantry', quantity: '5 kg Pack', storageLocation: 'Pantry', daysOffset: 90, estimatedCost: 280, notes: 'Store in cool dry airtight container.' },
  { name: 'Basmati Rice (Rozana)', category: 'Pantry', quantity: '1 kg Pack', storageLocation: 'Pantry', daysOffset: 120, estimatedCost: 110, notes: 'Ideal for Veg Pulao or Dal Khichdi.' },
  { name: 'Yellow Moong Dal', category: 'Pantry', quantity: '500g Pack', storageLocation: 'Pantry', daysOffset: 180, estimatedCost: 75, notes: 'Quick cooking nutritious lentil.' },
  { name: 'Fortune Kachi Ghani Mustard Oil', category: 'Pantry', quantity: '1 Litre Bottle', storageLocation: 'Pantry', daysOffset: 180, estimatedCost: 165, notes: 'Essential for Indian cooking.' },
];

// Get all active food items for logged-in user (recently added items first by default)
router.get('/', protect, async (req, res) => {
  try {
    const sortOption = req.query.sort === 'expiry' 
      ? { expiryDate: 1 } 
      : { createdAt: -1, _id: -1 };
    const items = await FoodItem.find({ user: req.user._id, status: { $ne: 'Consumed' } }).sort(sortOption);
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get items expiring in next 7 days
router.get('/notifications', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    nextWeek.setHours(23, 59, 59, 999);

    const items = await FoodItem.find({
      user: req.user._id,
      status: { $ne: 'Consumed' },
      expiryDate: { $lte: nextWeek }
    }).sort({ expiryDate: 1 });

    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard statistics
router.get('/stats', protect, async (req, res) => {
  try {
    const items = await FoodItem.find({ user: req.user._id, status: { $ne: 'Consumed' } });
    const consumedItems = await FoodItem.find({ user: req.user._id, status: 'Consumed' });

    const now = new Date();
    let urgentCount = 0;
    let upcomingCount = 0;
    let safeCount = 0;

    const storageStats = { Refrigerator: 0, Pantry: 0, Freezer: 0 };
    const categoryStats = {};

    items.forEach((item) => {
      const diffDays = Math.ceil((new Date(item.expiryDate) - now) / (1000 * 60 * 60 * 24));
      if (diffDays <= 2) urgentCount++;
      else if (diffDays <= 7) upcomingCount++;
      else safeCount++;

      const loc = item.storageLocation || 'Pantry';
      storageStats[loc] = (storageStats[loc] || 0) + 1;

      const cat = item.category || 'Pantry';
      categoryStats[cat] = (categoryStats[cat] || 0) + 1;
    });

    const moneySaved = consumedItems.reduce((acc, curr) => acc + (curr.estimatedCost || 65), 0);

    res.json({
      totalCount: items.length,
      urgentCount,
      upcomingCount,
      safeCount,
      consumedCount: consumedItems.length,
      moneySaved: Math.round(moneySaved * 100) / 100,
      storageStats,
      categoryStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new food item
router.post('/', protect, async (req, res) => {
  const { name, category, quantity, expiryDate, storageLocation, notes, estimatedCost } = req.body;

  if (!name || !expiryDate) {
    return res.status(400).json({ message: 'Name and Expiry Date are required' });
  }

  try {
    const item = await FoodItem.create({
      name,
      category: category || 'Pantry',
      quantity: quantity || '1',
      expiryDate,
      storageLocation: storageLocation || 'Pantry',
      notes: notes || '',
      estimatedCost: estimatedCost ? parseFloat(estimatedCost) : 65,
      user: req.user._id,
    });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Seed Indian sample food items for quick testing
router.post('/seed', protect, async (req, res) => {
  try {
    const today = new Date();
    const createdItems = [];

    for (const sample of SAMPLE_GROCERIES) {
      const expDate = new Date();
      expDate.setDate(today.getDate() + sample.daysOffset);

      const item = await FoodItem.create({
        name: sample.name,
        category: sample.category,
        quantity: sample.quantity,
        storageLocation: sample.storageLocation,
        expiryDate: expDate,
        notes: sample.notes,
        estimatedCost: sample.estimatedCost,
        user: req.user._id,
      });
      createdItems.push(item);
    }

    res.status(201).json({ message: 'Indian household sample groceries loaded successfully!', count: createdItems.length, items: createdItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to seed Indian sample groceries' });
  }
});

// Mark food item as consumed
router.post('/:id/consume', protect, async (req, res) => {
  try {
    let item = await FoodItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    item.status = 'Consumed';
    item.consumedAt = new Date();
    await item.save();

    res.json({ message: 'Item marked as consumed (+50 Eco Points)', item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update item details
router.put('/:id', protect, async (req, res) => {
  try {
    let item = await FoodItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    item = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete item
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await FoodItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await item.deleteOne();
    res.json({ message: 'Item removed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
