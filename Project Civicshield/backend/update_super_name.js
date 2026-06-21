require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {}

const StaffUser = require('./models/StaffUser');

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI not found.');
    process.exit(1);
  }

  await mongoose.connect(uri, { dbName: 'civicshield' });
  
  // Update the default Super Administrator to Super Admin
  const res1 = await StaffUser.updateOne(
    { phone: '+919100000001' },
    { $set: { name: 'Super Admin' } }
  );
  console.log(`Updated seeded admin (+919100000001):`, res1);

  // Update other super admins if they are named 'Super Administrator'
  const res2 = await StaffUser.updateMany(
    { role: 'SuperAdmin', name: 'Super Administrator' },
    { $set: { name: 'Super Admin' } }
  );
  console.log(`Updated other matching super admins:`, res2);

  console.log('--- Current Super Admins in DB ---');
  const superadmins = await StaffUser.find({ role: 'SuperAdmin' });
  superadmins.forEach(u => {
    console.log(`- Name: ${u.name}, Phone: ${u.phone}`);
  });

  await mongoose.connection.close();
  process.exit(0);
}

run();
