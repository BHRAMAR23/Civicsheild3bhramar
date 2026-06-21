require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {}

const StaffUser = require('./models/StaffUser');
const Tenant = require('./models/Tenant');
const Report = require('./models/Report');

async function check() {
  const uri = process.env.MONGODB_URI;
  await mongoose.connect(uri, { dbName: 'civicshield' });
  
  console.log('--- USERS ---');
  const users = await StaffUser.find({}).populate('tenantId');
  for (const u of users) {
    console.log(`👤 User: ${u.name} | Role: ${u.role} | Tenant: ${u.tenantId?.orgName || 'N/A'} [ID: ${u.tenantId?._id || 'N/A'}]`);
  }

  console.log('\n--- REPORTS ---');
  const reports = await Report.find({}).populate('tenantId').populate('assignedTo');
  for (const r of reports) {
    console.log(`📋 Report: "${r.title}"`);
    console.log(`   Tracking ID: ${r.trackingId}`);
    console.log(`   Tenant: ${r.tenantId?.orgName || 'N/A'} [ID: ${r.tenantId?._id || 'N/A'}]`);
    console.log(`   Assigned To: ${r.assignedTo ? `${r.assignedTo.name} (${r.assignedTo.role})` : 'Unassigned'}`);
    console.log(`   Status: ${r.status}`);
  }
  
  await mongoose.connection.close();
}

check().catch(console.error);
