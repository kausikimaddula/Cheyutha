require('dotenv').config();

const { connectDb } = require('../utils/db');
const Admin = require('../models/Admin');

async function main() {
  await connectDb();

  const admins = await Admin.find().select('username createdAt updatedAt').sort({ createdAt: 1 });

  // eslint-disable-next-line no-console
  console.log(`Admins found: ${admins.length}`);
  for (const a of admins) {
    // eslint-disable-next-line no-console
    console.log(`- ${a._id.toString()}  ${a.username}  (created ${a.createdAt.toISOString()})`);
  }

  process.exit(0);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
