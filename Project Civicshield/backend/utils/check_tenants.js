require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Tenant = require('../models/Tenant');

async function check() {
  await connectDB();
  const tenants = await Tenant.find({});
  console.log('\n--- Tenants in Database ---');
  tenants.forEach(t => {
    console.log(`- ID: ${t._id}, Name: ${t.orgName}, Code: ${t.organizationId}, Suspended: ${t.isSuspended}`);
  });
  console.log('---------------------------\n');
  await mongoose.connection.close();
  process.exit(0);
}

check().catch(console.error);
