require('dotenv').config();
const bcrypt = require('bcryptjs');

const { connectDb } = require('../utils/db');
const Admin = require('../models/Admin');

async function main() {
  const username = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const force = String(process.env.ADMIN_FORCE || '').toLowerCase() === 'true';

  if (!username || !password) {
    throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set');
  }

  await connectDb();

  const existing = await Admin.findOne({ username });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    if (!force) {
      // eslint-disable-next-line no-console
      console.log('Admin already exists (no changes). Set ADMIN_FORCE=true to reset password:', username);
      process.exit(0);
    }

    existing.passwordHash = passwordHash;
    await existing.save();
    // eslint-disable-next-line no-console
    console.log('Admin password reset:', username);
    process.exit(0);
  }

  await Admin.create({ username, passwordHash });

  // eslint-disable-next-line no-console
  console.log('Admin created:', username);
  process.exit(0);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
