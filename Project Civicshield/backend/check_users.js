require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {}

const StaffUser = require('./models/StaffUser');

async function check() {
  const uri = process.env.MONGODB_URI;
  await mongoose.connect(uri, { dbName: 'civicshield' });
  
  const users = await StaffUser.find({});
  console.log('--- USERS IN DATABASE ---');
  users.forEach(u => {
    console.log(`- Name: ${u.name}, Phone: ${u.phone}, Role: ${u.role}`);
  });
  console.log('-------------------------');
  
  await mongoose.connection.close();
}

check();
