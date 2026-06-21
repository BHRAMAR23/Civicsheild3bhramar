const mongoose = require('mongoose');
const dns = require('dns');

// Override default DNS servers to Google/Cloudflare to resolve MongoDB SRV records on networks with problematic local DNS resolvers
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {
  console.warn('⚠️ Failed to set public DNS servers, falling back to system defaults:', err.message);
}

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri || !uri.startsWith('mongodb+srv://')) {
      if (process.env.OFFLINE_MOCK_MODE === 'true') {
        console.warn('⚠️  MONGODB_URI is not configured, running in Offline Mock Mode without database connection.');
        return;
      }
      throw new Error('CivicShield strictly requires a valid MongoDB Atlas connection string (mongodb+srv://). Please check your .env file.');
    }
    const conn = await mongoose.connect(uri, {
      dbName: 'civicshield',
    });
    console.log(`✅ MongoDB Connected to Atlas: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    if (process.env.OFFLINE_MOCK_MODE === 'true') {
      console.warn('⚠️  Failed to connect to MongoDB Atlas. Running in Offline Mock Mode with persistent memory.');
      return;
    }
    // Exit process if database connection fails in strict Atlas mode
    process.exit(1);
  }
};


module.exports = connectDB;

