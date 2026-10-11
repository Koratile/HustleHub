const mongoose = require('mongoose');

/**
 * Connect to MongoDB (Atlas). server.js calls this before it starts listening, so the API never
 * accepts requests it can't serve.
 */
const connectDB = async () => {
  const MONGODB_URI = process.env.MONGODB_URI;

  // Every model is a Mongoose model now, so there is nothing to fall back to: without a
  // connection string each request would just hang for 10 seconds and fail.
  if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set in backend/.env, so the API cannot reach the database.');
    console.error('Add the MongoDB connection string the group shared privately (never commit it).');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    return conn;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

/**
 * Graceful shutdown of MongoDB connection
 */
const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error closing MongoDB connection:', error.message);
  }
};

module.exports = { connectDB, disconnectDB };
