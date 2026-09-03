const express = require('express');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(express.json());

// Routes
app.use('/auth', authRoutes);

// Error handling middleware
app.use(errorHandler);

module.exports = app;
