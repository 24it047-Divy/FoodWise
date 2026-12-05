// routes/recipes.js
const express = require('express');
const FoodItem = require('../models/FoodItem');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Helper to parse numeric quantity and base unit
function parseQuantityAndUnit(str) {
  if (!str) return { val: 0, unit: 'g', baseVal: 0, baseUnit: 'g' };

  // 1. Grams / Kg
  const kgMatch = str.match(/(\d+(\.\d+)?)\s*(kg|kilogram|kilograms)/i);
  if (kgMatch) {
    const val = parseFloat(kgMatch[1]);
    return { val, unit: 'kg', baseVal: val * 1000, baseUnit: 'g' };
  }

  const gMatch = str.match(/(\d+(\.\d+)?)\s*(g|gram|grams)/i);
  if (gMatch) {
    const val = parseFloat(gMatch[1]);
    return { val, unit: 'g', baseVal: val, baseUnit: 'g' };
  }

  // 2. Litres / ML
  const lMatch = str.match(/(\d+(\.\d+)?)\s*(l|litre|liter|litres|liters)/i);
  if (lMatch) {
    const val = parseFloat(lMatch[1]);
    return { val, unit: 'L', baseVal: val * 1000, baseUnit: 'ml' };
  }

  const mlMatch = str.match(/(\d+(\.\d+)?)\s*(ml|millilitre|milliliter)/i);
  if (mlMatch) {
    const val = parseFloat(mlMatch[1]);
    return { val, unit: 'ml', baseVal: val, baseUnit: 'ml' };
  }

  // 3. Fallback generic number match
  const numMatch = str.match(/(\d+(\.\d+)?)/);
  if (numMatch) {
    const val = parseFloat(numMatch[1]);
    return { val, unit: 'unit', baseVal: val, baseUnit: 'unit' };
  }

  return { val: 1, unit: 'unit', baseVal: 1, baseUnit: 'unit' };
}

// Helper to subtract quantity in real time
function subtractQuantity(originalQtyStr, deductQtyStr) {
  const origParsed = parseQuantityAndUnit(originalQtyStr);
  const deductParsed = parseQuantityAndUnit(deductQtyStr);

  const remainingBase = origParsed.baseVal - deductParsed.baseVal;

  if (remainingBase <= 0) {
    return {
      remainingQty: `0${origParsed.baseUnit}`,
      isConsumed: true
    };
  }

  let displayRemaining = '';
  if (origParsed.baseUnit === 'g') {
    if (remainingBase >= 1000 && origParsed.unit === 'kg') {
      displayRemaining = `${(remainingBase / 1000).toFixed(1).replace(/\.0$/, '')} kg`;
    } else {
      displayRemaining = `${Math.round(remainingBase)}g`;
    }
  } else if (origParsed.baseUnit === 'ml') {
    if (remainingBase >= 1000 && origParsed.unit === 'L') {
      displayRemaining = `${(remainingBase / 1000).toFixed(1).replace(/\.0$/, '')} L`;
    } else {
      displayRemaining = `${Math.round(remainingBase)}ml`;
    }
  } else {
    displayRemaining = `${Math.round(remainingBase)} ${origParsed.unit !== 'unit' ? origParsed.unit : ''}`.trim();
  }

  return {
    remainingQty: displayRemaining,
    isConsumed: false
  };
}

// Intelligent Synonym and Substring Ingredient Matcher
function isIngredientMatch(itemName, targetName) {
  if (!itemName || !targetName) return false;
  const itemLower = itemName.toLowerCase().trim();
  const targetLower = targetName.toLowerCase().trim();

  if (itemLower.includes(targetLower) || targetLower.includes(itemLower)) return true;

  const synonyms = [
    ['onion', 'onions', 'pyaz', 'pyaaz', 'spring onion'],
    ['potato', 'potatoes', 'aloo', 'alu'],
    ['tomato', 'tomatoes', 'tamatar'],
    ['paneer', 'cottage cheese'],
    ['palak', 'spinach'],
    ['dahi', 'curd', 'yogurt'],
    ['rice', 'basmati'],
    ['milk', 'doodh'],
    ['dal', 'lentil', 'moong'],
    ['atta', 'wheat', 'flour']
  ];

  for (const group of synonyms) {
    const hasItem = group.some(term => itemLower.includes(term));
    const hasTarget = group.some(term => targetLower.includes(term));
    if (hasItem && hasTarget) return true;
  }

  return false;
}

// Authentic Indian Anti-Waste Recipe Catalog with Onion & Custom items support
const RECIPE_CATALOG = [
  {
    id: 'rec_onion_1',
    title: 'Authentic Crispy Pyaz Pakoda & Chai',
    cuisine: 'Indian Snack / Evening Bite',
    prepTime: '12 mins',
    difficulty: 'Easy',
    calories: '240 kcal',
    matchedCategories: ['Produce', 'Pantry'],
    keyIngredients: ['Onion', 'Aashirvaad Whole Wheat Atta', 'Mustard Oil'],
    ingredientDeductions: [
      { name: 'Onion', deductQty: '250g' }
    ],
    description: 'Crispy golden onion fritters made with thinly sliced onions, green chillies, and spices. Uses 250g fresh onions.',
    instructions: [
      'Thinly slice 250g fresh onions into long strips.',
      'In a mixing bowl, combine sliced onions with chopped green chillies, carom seeds (ajwain), salt, and 3 tbsp Atta/Besan.',
      'Squeeze onions gently so they release natural moisture to form a light batter.',
      'Heat oil in a pan and drop small portions of onions.',
      'Fry on medium heat until golden brown and crispy. Serve piping hot with Masala Chai!'
    ]
  },
  {
    id: 'rec_onion_2',
    title: 'Dhaba Style Aloo Pyaz Ki Dry Sabzi',
    cuisine: 'North Indian / Main Course',
    prepTime: '15 mins',
    difficulty: 'Easy',
    calories: '290 kcal',
    matchedCategories: ['Produce', 'Pantry'],
    keyIngredients: ['Onion', 'Potatoes', 'Fortune Kachi Ghani Mustard Oil'],
    ingredientDeductions: [
      { name: 'Onion', deductQty: '150g' },
      { name: 'Potatoes', deductQty: '200g' }
    ],
    description: 'Classic North Indian home-style sautéed onions (150g) and cubed potatoes with cumin and turmeric tempering.',
    instructions: [
      'Slice 150g onions and cube 200g potatoes.',
      'Heat mustard oil in a kadai, crackle cumin seeds, and add onion slices.',
      'Sauté onions until translucent, then add potato cubes.',
      'Add turmeric, Kashmiri chilli powder, coriander powder, and salt.',
      'Cover and cook on low flame for 10 mins until potatoes are tender. Garnish with fresh coriander.'
    ]
  },
  {
    id: 'rec_1',
    title: 'Desi Dhaba Style Palak Paneer & Roti',
    cuisine: 'North Indian / Main Course',
    prepTime: '15 mins',
    difficulty: 'Easy',
    calories: '340 kcal',
    matchedCategories: ['Dairy', 'Produce'],
    keyIngredients: ['Fresh Malai Paneer', 'Fresh Palak (Spinach)', 'Amul Taaza Toned Milk', 'Onion'],
    ingredientDeductions: [
      { name: 'Fresh Palak (Spinach)', deductQty: '250g' },
      { name: 'Fresh Malai Paneer', deductQty: '100g' },
      { name: 'Amul Taaza Toned Milk', deductQty: '100ml' },
      { name: 'Onion', deductQty: '50g' }
    ],
    description: 'Creamy spinach gravy cooked with fresh paneer cubes and garlic tempering. Uses 250g fresh spinach, 100g paneer, and 50g onions.',
    instructions: [
      'Blanch 250g spinach leaves in boiling water for 2 mins, then plunge into ice water.',
      'Blend spinach with green chillies and ginger into a smooth puree.',
      'Sauté garlic and 50g sliced onions in Ghee or Mustard Oil until golden.',
      'Add spices (haldi, dhaniya powder, garam masala) and stir in spinach puree with 100ml milk.',
      'Add 100g paneer cubes and simmer gently for 5 minutes. Serve hot with Garam Rotis!'
    ]
  },
  {
    id: 'rec_2',
    title: 'Quick Spicy Paneer Bhurji',
    cuisine: 'Indian / Quick Bite',
    prepTime: '10 mins',
    difficulty: 'Easy',
    calories: '280 kcal',
    matchedCategories: ['Dairy', 'Produce'],
    keyIngredients: ['Fresh Malai Paneer', 'Onion', 'Tomatoes'],
    ingredientDeductions: [
      { name: 'Fresh Malai Paneer', deductQty: '150g' },
      { name: 'Onion', deductQty: '100g' }
    ],
    description: 'Scrambled paneer (150g) tossed with chopped onions (100g), tomatoes, and Indian spices. High-protein meal.',
    instructions: [
      'Crumble 150g fresh paneer by hand into small pieces.',
      'Heat oil or butter in a pan, add cumin seeds, 100g chopped onions, and green chillies.',
      'Add finely chopped tomatoes and cook until soft.',
      'Add turmeric, red chilli powder, and crumbled paneer. Toss for 3 minutes on high heat.',
      'Garnish with fresh coriander and serve warm with Pav or Chapati.'
    ]
  },
  {
    id: 'rec_3',
    title: 'Comforting Desi Moong Dal Khichdi',
    cuisine: 'Healthy / Comfort Food',
    prepTime: '20 mins',
    difficulty: 'Easy',
    calories: '310 kcal',
    matchedCategories: ['Pantry'],
    keyIngredients: ['Basmati Rice (Rozana)', 'Yellow Moong Dal', 'Onion'],
    ingredientDeductions: [
      { name: 'Basmati Rice (Rozana)', deductQty: '200g' },
      { name: 'Yellow Moong Dal', deductQty: '150g' },
      { name: 'Onion', deductQty: '50g' }
    ],
    description: 'Wholesome 1-pot rice (200g) and lentil (150g) dish tempered with ghee, onions, and cumin. Light anti-waste meal.',
    instructions: [
      'Wash 200g Basmati Rice and 150g Yellow Moong Dal together.',
      'Pressure cook with 4 cups of water, turmeric, and salt for 3-4 whistles.',
      'Heat 2 tbsp Ghee in a small pan; sauté 50g onions, cumin seeds, hing, and dried red chilli.',
      'Pour the aromatic onion ghee tadka over warm khichdi. Serve with fresh Dahi!'
    ]
  },
  {
    id: 'rec_4',
    title: 'Tangy Chatpata Dahi Aloo Gravy',
    cuisine: 'Indian Curry',
    prepTime: '15 mins',
    difficulty: 'Easy',
    calories: '260 kcal',
    matchedCategories: ['Dairy', 'Produce'],
    keyIngredients: ['Fresh Dahi (Curd)', 'Potatoes', 'Onion'],
    ingredientDeductions: [
      { name: 'Fresh Dahi (Curd)', deductQty: '250g' },
      { name: 'Onion', deductQty: '50g' }
    ],
    description: 'Rich curd-based spicy potato & onion curry using 250g fresh Dahi/curd from your fridge.',
    instructions: [
      'Whisk 250g fresh dahi with coriander powder, turmeric, and Kashmiri red chilli powder.',
      'Boil and cube 2 medium potatoes.',
      'Sauté 50g sliced onions in mustard oil, crackle mustard seeds, and lower flame before stirring in whisked dahi.',
      'Add boiled potatoes and cook until gravy thickens. Garnish with fresh coriander.'
    ]
  },
  {
    id: 'rec_5',
    title: 'Royal Cardamom Rice Kheer',
    cuisine: 'Indian Dessert',
    prepTime: '25 mins',
    difficulty: 'Easy',
    calories: '380 kcal',
    matchedCategories: ['Dairy', 'Pantry'],
    keyIngredients: ['Amul Taaza Toned Milk', 'Basmati Rice (Rozana)'],
    ingredientDeductions: [
      { name: 'Amul Taaza Toned Milk', deductQty: '500ml' },
      { name: 'Basmati Rice (Rozana)', deductQty: '100g' }
    ],
    description: 'Traditional Indian sweet pudding made by simmering 100g rice in 500ml fresh milk with cardamom.',
    instructions: [
      'Boil 500ml milk in a heavy-bottomed vessel.',
      'Add 100g soaked Basmati rice and simmer on low heat for 20 minutes, stirring frequently.',
      'Add sugar and crushed cardamom powder when rice becomes soft and milk thickens.',
      'Garnish with chopped almonds or cashews and serve warm or chilled!'
    ]
  }
];

// Get intelligent recipe recommendations based on expiring items
router.get('/', protect, async (req, res) => {
  try {
    const items = await FoodItem.find({ user: req.user._id, status: { $ne: 'Consumed' } }).sort({ expiryDate: 1 });
    
    // Enhance recipe recommendation score & populate available real-time quantities
    const recommendedRecipes = RECIPE_CATALOG.map(recipe => {
      let matchCount = 0;
      const matchedIngredients = [];
      const stockBreakdown = [];

      recipe.ingredientDeductions.forEach(deductObj => {
        const found = items.find(item => isIngredientMatch(item.name, deductObj.name));

        if (found) {
          matchCount++;
          matchedIngredients.push(found.name);

          const { remainingQty, isConsumed } = subtractQuantity(found.quantity, deductObj.deductQty);
          stockBreakdown.push({
            itemName: found.name,
            currentQty: found.quantity,
            deductQty: deductObj.deductQty,
            remainingQty,
            willBeFullyConsumed: isConsumed
          });
        }
      });

      return {
        ...recipe,
        matchCount,
        matchedIngredients: Array.from(new Set(matchedIngredients)),
        stockBreakdown,
        availabilityScore: Math.min(100, Math.round((matchCount / Math.max(1, recipe.ingredientDeductions.length)) * 100))
      };
    });

// Helper function to generate authentic Indian dish names and instructions for any inventory item
function generateSmartRecipeDetails(itemName, itemQuantity) {
  const nameLower = (itemName || '').toLowerCase().trim();

  // 1. Tomatoes
  if (nameLower.includes('tomato') || nameLower.includes('tamatar')) {
    return {
      title: 'Desi Chatpata Tamatar Ki Chutney & Paratha',
      cuisine: 'Indian Side / Main Course',
      prepTime: '12 mins',
      difficulty: 'Easy',
      calories: '210 kcal',
      description: `Spicy, tangy roasted tomato chutney prepared fresh using your active ${itemName} (${itemQuantity}).`,
      instructions: [
        `Roast and chop ${itemName} (${itemQuantity}) finely.`,
        'Heat 1 tbsp mustard oil in a pan, add mustard seeds, curry leaves, and green chillies.',
        'Sauté chopped garlic and tomatoes until soft and jammy.',
        'Add red chilli powder, salt, and a pinch of sugar or jaggery.',
        'Simmer for 5 mins until thick. Serve hot with Garam Parathas or Rice!'
      ]
    };
  }

  // 2. Onions
  if (nameLower.includes('onion') || nameLower.includes('pyaz') || nameLower.includes('pyaaz')) {
    return {
      title: 'Authentic Crispy Pyaz Pakoda & Masala Chai',
      cuisine: 'Indian Snack / Evening Bite',
      prepTime: '12 mins',
      difficulty: 'Easy',
      calories: '240 kcal',
      description: `Crispy golden onion fritters made with thinly sliced ${itemName} (${itemQuantity}), spices, and besan.`,
      instructions: [
        `Thinly slice ${itemName} (${itemQuantity}) into long strips.`,
        'Mix with green chillies, ajwain seeds, salt, and 3 tbsp Atta/Besan.',
        'Drop small portions into hot oil and deep fry until crispy and golden.',
        'Serve hot with green chutney and Masala Chai!'
      ]
    };
  }

  // 3. Potatoes
  if (nameLower.includes('potato') || nameLower.includes('aloo') || nameLower.includes('alu')) {
    return {
      title: 'Dhaba Style Crispy Jeera Aloo Tadka',
      cuisine: 'North Indian / Main Course',
      prepTime: '15 mins',
      difficulty: 'Easy',
      calories: '270 kcal',
      description: `Classic spiced cumin potato sauté made with your active ${itemName} (${itemQuantity}).`,
      instructions: [
        `Boil and cube ${itemName} (${itemQuantity}).`,
        'Heat oil, crackle generous cumin seeds and green chillies.',
        'Add cubed potatoes, turmeric, red chilli powder, and amchur (mango powder).',
        'Toss on high flame for 5 minutes until crispy and garnish with fresh coriander.'
      ]
    };
  }

  // 4. Eggs
  if (nameLower.includes('egg') || nameLower.includes('anda')) {
    return {
      title: 'Desi Dhaba Style Spicy Egg Curry',
      cuisine: 'Indian Main Course',
      prepTime: '20 mins',
      difficulty: 'Easy',
      calories: '320 kcal',
      description: `Protein-rich gravy cooked with hard-boiled ${itemName} in onion-tomato masala.`,
      instructions: [
        `Boil and peel ${itemName}, pricking them lightly with a fork.`,
        'Pan-fry eggs with turmeric until golden brown.',
        'Sauté onions, ginger-garlic paste, and tomatoes with Indian spices.',
        'Simmer eggs in gravy for 8 mins. Serve with hot Roti or Rice!'
      ]
    };
  }

  // 5. Chicken
  if (nameLower.includes('chicken') || nameLower.includes('murgh')) {
    return {
      title: 'Home-Style Spicy Tariwala Chicken Curry',
      cuisine: 'North Indian Special',
      prepTime: '30 mins',
      difficulty: 'Medium',
      calories: '420 kcal',
      description: `Traditional homestyle chicken curry simmered with whole spices and rich gravy.`,
      instructions: [
        `Marinate ${itemName} with curd, turmeric, and Kashmiri red chilli powder.`,
        'Sauté whole spices, onions, and ginger-garlic paste until brown.',
        'Add marinated chicken and sear on high flame for 5 minutes.',
        'Add water and simmer covered for 20 minutes until meat is tender.'
      ]
    };
  }

  // 6. Bhindi / Okra
  if (nameLower.includes('bhindi') || nameLower.includes('okra') || nameLower.includes('lady finger')) {
    return {
      title: 'Kurkuri Chatpata Bhindi Masala Fry',
      cuisine: 'Indian Veg Main',
      prepTime: '15 mins',
      difficulty: 'Easy',
      calories: '190 kcal',
      description: `Crispy spiced okra fry made with fresh ${itemName} (${itemQuantity}).`,
      instructions: [
        `Wash, dry thoroughly, and chop ${itemName} into 1-inch pieces.`,
        'Heat oil in a wide pan, crackle cumin seeds, and add chopped bhindi.',
        'Fry on medium heat without covering to prevent sliminess.',
        'Add turmeric, coriander powder, amchur powder, and salt. Sauté until crispy!'
      ]
    };
  }

  // 7. Gobi / Cauliflower
  if (nameLower.includes('gobi') || nameLower.includes('cauliflower')) {
    return {
      title: 'Punjabi Dhaba Style Aloo Gobi Masala',
      cuisine: 'North Indian Veg',
      prepTime: '20 mins',
      difficulty: 'Easy',
      calories: '230 kcal',
      description: `Spiced florets sautéed with cumin, ginger, and garam masala using ${itemName}.`,
      instructions: [
        `Cut ${itemName} into medium florets and soak in warm salted water for 5 mins.`,
        'Sauté florets in oil until lightly golden.',
        'Toss with ginger juliennes, green chillies, tomatoes, and garam masala.',
        'Cover and cook for 10 minutes. Garnish with coriander!'
      ]
    };
  }

  // 8. Capsicum / Bell Pepper
  if (nameLower.includes('capsicum') || nameLower.includes('shimla mirch') || nameLower.includes('bell pepper')) {
    return {
      title: 'Kadai Spiced Capsicum & Paneer Toss',
      cuisine: 'Indian Quick Stir-Fry',
      prepTime: '12 mins',
      difficulty: 'Easy',
      calories: '220 kcal',
      description: `Crunchy stir-fried bell peppers prepared with fresh ${itemName} (${itemQuantity}).`,
      instructions: [
        `Dice ${itemName} and onions into 1-inch squares.`,
        'Heat oil, add crushed coriander seeds and dry red chillies.',
        'Stir-fry capsicum on high heat to retain crunchiness.',
        'Season with chat masala and serve as a quick side dish!'
      ]
    };
  }

  // 9. Bread
  if (nameLower.includes('bread') || nameLower.includes('pav')) {
    return {
      title: 'Crispy Masala Bread Upma Tadka',
      cuisine: 'Quick Breakfast',
      prepTime: '10 mins',
      difficulty: 'Easy',
      calories: '260 kcal',
      description: `Tangy breakfast upma made with cubed ${itemName} pieces and mustard tempering.`,
      instructions: [
        `Tear ${itemName} into bite-sized cubes.`,
        'Heat oil, add mustard seeds, curry leaves, onions, and tomatoes.',
        'Add a splash of water, turmeric, and chilli powder.',
        'Toss bread cubes until well coated and crispy. Serve warm!'
      ]
    };
  }

  // Fallback for any other custom item
  const formattedName = itemName.charAt(0).toUpperCase() + itemName.slice(1);
  return {
    title: `Desi Chatpata ${formattedName} Masala Sauté`,
    cuisine: 'Authentic Indian Anti-Waste',
    prepTime: '15 mins',
    difficulty: 'Easy',
    calories: '240 kcal',
    description: `Delicious anti-waste dish prepared using your fresh ${itemName} (${itemQuantity}).`,
    instructions: [
      `Prep ${itemName} (${itemQuantity}) by washing and chopping into uniform pieces.`,
      'Heat 1 tbsp mustard oil or Ghee in a kadai, crackle cumin seeds and green chillies.',
      `Sauté ${itemName} with turmeric, coriander powder, Kashmiri chilli, and salt to taste.`,
      'Cover and simmer for 8-10 minutes until tender. Garnish with fresh coriander leaves!'
    ]
  };
}

    // Dynamically generate custom recipe cards with authentic Indian dish names
    items.forEach((userItem) => {
      const isAlreadyCovered = recommendedRecipes.some(r => r.stockBreakdown.some(s => s.itemName.toLowerCase() === userItem.name.toLowerCase()));
      if (!isAlreadyCovered && userItem.name) {
        const parsed = parseQuantityAndUnit(userItem.quantity);
        const deductVal = parsed.baseVal > 0 ? (parsed.baseVal > 200 ? '200g' : userItem.quantity) : '1 unit';
        const { remainingQty, isConsumed } = subtractQuantity(userItem.quantity, deductVal);
        const recipeDetails = generateSmartRecipeDetails(userItem.name, userItem.quantity);

        recommendedRecipes.push({
          id: `rec_custom_${userItem._id}`,
          title: recipeDetails.title,
          cuisine: recipeDetails.cuisine,
          prepTime: recipeDetails.prepTime,
          difficulty: recipeDetails.difficulty,
          calories: recipeDetails.calories,
          matchedCategories: [userItem.category || 'Produce'],
          keyIngredients: [userItem.name],
          ingredientDeductions: [{ name: userItem.name, deductQty: deductVal }],
          description: recipeDetails.description,
          instructions: recipeDetails.instructions,
          matchCount: 1,
          matchedIngredients: [userItem.name],
          stockBreakdown: [{
            itemName: userItem.name,
            currentQty: userItem.quantity,
            deductQty: deductVal,
            remainingQty,
            willBeFullyConsumed: isConsumed
          }],
          availabilityScore: 100
        });
      }
    });

    // Sort recipes by availability score descending
    recommendedRecipes.sort((a, b) => b.availabilityScore - a.availabilityScore);

    res.json({
      recipes: recommendedRecipes,
      expiringIngredientsCount: items.filter(i => {
        const d = Math.ceil((new Date(i.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
        return d <= 7;
      }).length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cook recipe: Real-time quantity deduction from inventory!
router.post('/cook', protect, async (req, res) => {
  const { recipeId, ingredientDeductions } = req.body;

  try {
    const targetRecipe = RECIPE_CATALOG.find(r => r.id === recipeId);
    const deductions = ingredientDeductions || (targetRecipe ? targetRecipe.ingredientDeductions : []);

    const allUserItems = await FoodItem.find({
      user: req.user._id,
      status: { $ne: 'Consumed' }
    });

    const updatedLog = [];

    for (const deductObj of deductions) {
      const matchingItems = allUserItems.filter(item => isIngredientMatch(item.name, deductObj.name));

      for (const item of matchingItems) {
        const { remainingQty, isConsumed } = subtractQuantity(item.quantity, deductObj.deductQty);

        if (isConsumed) {
          item.status = 'Consumed';
          item.consumedAt = new Date();
          item.quantity = remainingQty;
          await item.save();
          updatedLog.push(`${item.name}: 0 remaining (Fully Consumed)`);
        } else {
          item.quantity = remainingQty;
          await item.save();
          updatedLog.push(`${item.name}: ${remainingQty} remaining`);
        }
      }
    }

    res.json({
      message: `🎉 Recipe cooked! Real-time inventory updated: ${updatedLog.join(' • ')} (+75 Eco Points earned).`,
      updatedLog
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to record cooked recipe' });
  }
});

module.exports = router;
