// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const foodRoutes = require('./routes/food');
const recipeRoutes = require('./routes/recipes');
const shoppingRoutes = require('./routes/shopping');
const communityRoutes = require('./routes/community');

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Define API Routes
app.use('/api/auth', authRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/shopping', shoppingRoutes);
app.use('/api/community', communityRoutes);

// Health check endpoint
app.get('/', (req, res) => res.send('FoodWise Smart Food Inventory API is running...'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`FoodWise Server listening on port ${PORT}`));
