const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dns = require('dns');

// Configure DNS to bypass local resolver issues
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {}

// Helper to manually load environment variables
function loadEnv() {
  const envPath = path.join(__dirname, 'Project Civicshield', 'backend', '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split(/\r?\n/).forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || '';
        if (value.length > 0 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
          value = value.substring(1, value.length - 1);
        }
        process.env[key] = value.trim();
      }
    });
  }
}

loadEnv();

const Tenant = require('./Project Civicshield/backend/models/Tenant');
const StaffUser = require('./Project Civicshield/backend/models/StaffUser');
const { normalizePhone } = require('./Project Civicshield/backend/utils/phone');


const args = process.argv.slice(2);
if (args.length < 2) {
  console.log('\n❌ Usage: node create-admin.js <phone> <password> "[Full Name]"\n');
  console.log('Example: node create-admin.js +919876543210 MySecurePassword "Dhriti Kakati"\n');
  process.exit(1);
}

const phoneInput = args[0];
const password = args[1];
const name = args[2] || 'Custom Administrator';

const normalizedPhone = normalizePhone(phoneInput);

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ Error: MONGODB_URI not found in backend/.env file.');
    process.exit(1);
  }

  try {
    console.log(`🔌 Connecting to MongoDB Atlas...`);
    await mongoose.connect(uri, { dbName: 'civicshield' });
    console.log(`✅ Connected successfully.`);

    // Check or create a default organization/tenant
    let tenant = await Tenant.findOne({ isDefault: true });
    if (!tenant) {
      console.log('🏢 Creating default platform organization...');
      tenant = await Tenant.create({
        organizationId: 'CIVICSHIELD-MAIN',
        orgName: 'CivicShield Platform',
        sectorType: 'Technology',
        contactEmail: 'admin@civicshield.io',
        contactPhone: '+91-8575599561',
        address: 'Guwahati, Assam, India',
        isDefault: true,
        subscriptionPlan: 'premium',
      });
    }

    // Check if the user already exists
    const existingUser = await StaffUser.findOne({ phone: normalizedPhone });
    if (existingUser) {
      console.log(`⚠️  User with phone ${normalizedPhone} already exists. Updating role to SuperAdmin and resetting password...`);
      existingUser.role = 'SuperAdmin';
      existingUser.isOrgAdmin = true;
      existingUser.passwordHash = password; // pre-save hook will hash it
      existingUser.name = name;
      await existingUser.save();
      console.log(`🎉 Account successfully updated!`);
    } else {
      console.log(`👤 Creating new SuperAdmin account for ${name}...`);
      await StaffUser.create({
        tenantId: tenant._id,
        name,
        email: `admin_${Date.now()}@civicshield.io`,
        phone: normalizedPhone,
        passwordHash: password,
        role: 'SuperAdmin',
        isOrgAdmin: true,
        department: 'Platform Administration',
      });
      console.log(`🎉 Account successfully created!`);
    }

    console.log('\n📝 ACCOUNT DETAILS:');
    console.log(`   Phone    : ${normalizedPhone}`);
    console.log(`   Password : ${password}`);
    console.log(`   Role     : SuperAdmin`);
    console.log('\nYou can now log in using this account on the login page!\n');

  } catch (error) {
    console.error('❌ Operation failed:', error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
}

run();
