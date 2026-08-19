// One-time setup script: creates (or upgrades) the admin account.
// Run once from the project root with:
//   node scripts/seedAdmin.js
//
// This bypasses the public /register form on purpose — admin accounts
// shouldn't be creatable through the normal signup flow.

const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');

const ADMIN_EMAIL = 'admin@123';
const ADMIN_PASSWORD = '123123';
const ADMIN_DISPLAY_NAME = 'Admin';

async function run() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set in your .env file. Add it first, then rerun this script.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  let admin = await User.findOne({ email: ADMIN_EMAIL });

  if (admin) {
    admin.password = ADMIN_PASSWORD; // pre-save hook re-hashes this
    admin.displayName = ADMIN_DISPLAY_NAME;
    admin.isAdmin = true;
    await admin.save();
    console.log(`Updated existing account "${ADMIN_EMAIL}" to admin.`);
  } else {
    admin = new User({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      displayName: ADMIN_DISPLAY_NAME,
      isAdmin: true,
    });
    await admin.save();
    console.log(`Created new admin account: ${ADMIN_EMAIL}`);
  }

  console.log('\nYou can now log in on the normal Login page with:');
  console.log(`  Email:    ${ADMIN_EMAIL}`);
  console.log(`  Password: ${ADMIN_PASSWORD}`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('Failed to seed admin account:', err.message);
  process.exit(1);
});
