require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/userModel');
const { hashPassword } = require('../utils/password');


// Create the default admin account if it doesn't exist.
// Idempotent — safe to run on every server startup.
 
async function seedAdmin() {
  const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@hustlehub.local';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

  if (!ADMIN_PASSWORD) {
    console.warn('ADMIN_PASSWORD not set. Skipping admin seed.');
    return null;
  }

  try {
    const existing = await User.findOne({
      $or: [
        { username: ADMIN_USERNAME.toLowerCase() },
        { email: ADMIN_EMAIL.toLowerCase() },
      ],
    });

    if (existing) {
      console.log('Admin account already exists');
      return existing;
    }

    const hashedPassword = await hashPassword(ADMIN_PASSWORD);

    const admin = await User.create({
      username: ADMIN_USERNAME.toLowerCase(),
      usernameDisplay: ADMIN_USERNAME,
      email: ADMIN_EMAIL.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
      isActive: true,
    });

    console.log('Admin account created');
    console.log(`   Username: ${ADMIN_USERNAME}`);
    console.log(`   Email:    ${ADMIN_EMAIL}`);
    return admin;
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
    return null;
  }
}

// Allow running directly: node scripts/seedAdmin.js
if (require.main === module) {
  (async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      await seedAdmin();
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  })();
}

module.exports = seedAdmin;