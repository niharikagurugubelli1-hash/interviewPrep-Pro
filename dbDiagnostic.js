// ============================================
// Database Diagnostic Tool
// ============================================

const mongoose = require('mongoose');
const dns = require('dns').promises;
require('dotenv').config();

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m'
};

async function runDiagnostics() {
  console.log('\n' + colors.cyan + '╔════════════════════════════════════════╗' + colors.reset);
  console.log(colors.cyan + '║   MongoDB Connection Diagnostic Tool   ║' + colors.reset);
  console.log(colors.cyan + '╚════════════════════════════════════════╝\n' + colors.reset);

  // Test 1: Check environment variables
  console.log(colors.blue + '📋 Test 1: Environment Variables' + colors.reset);
  console.log('─────────────────────────────────────');
  
  if (!process.env.MONGO_URI) {
    console.log(colors.red + '❌ MONGO_URI not found' + colors.reset);
    console.log(colors.yellow + 'ℹ️  Add MONGO_URI to .env file' + colors.reset);
    return;
  }
  
  console.log(colors.green + '✅ MONGO_URI found' + colors.reset);
  const uriDisplay = process.env.MONGO_URI.substring(0, 50) + '...';
  console.log(`   ${uriDisplay}`);
  
  // Extract host from URI
  const match = process.env.MONGO_URI.match(/mongodb\+srv:\/\/[^@]+@([^\/]+)\//);
  const mongoHost = match ? match[1] : null;
  
  if (!mongoHost) {
    console.log(colors.red + '❌ Could not parse MongoDB host from URI' + colors.reset);
    return;
  }
  
  console.log(colors.green + `✅ MongoDB Host: ${mongoHost}` + colors.reset);

  // Test 2: DNS resolution
  console.log('\n' + colors.blue + '🔍 Test 2: DNS Resolution' + colors.reset);
  console.log('─────────────────────────────────────');
  
  try {
    const addresses = await dns.resolve4(mongoHost);
    console.log(colors.green + '✅ DNS resolution successful' + colors.reset);
    console.log(`   Resolved to: ${addresses.join(', ')}`);
  } catch (error) {
    console.log(colors.red + `❌ DNS resolution failed: ${error.message}` + colors.reset);
    console.log(colors.yellow + 'ℹ️  This might be a network or internet issue' + colors.reset);
    return;
  }

  // Test 3: MongoDB Connection
  console.log('\n' + colors.blue + '🔗 Test 3: MongoDB Connection' + colors.reset);
  console.log('─────────────────────────────────────');
  
  try {
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 10000,
    };

    console.log('⏳ Connecting to MongoDB...');
    const conn = await mongoose.connect(process.env.MONGO_URI, options);
    
    console.log(colors.green + '✅ Connected to MongoDB' + colors.reset);
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    console.log(`   Ready State: ${conn.connection.readyState}`);
    
    // Test 4: Database operations
    console.log('\n' + colors.blue + '📊 Test 4: Database Operations' + colors.reset);
    console.log('─────────────────────────────────────');
    
    try {
      const collections = await conn.connection.db.listCollections().toArray();
      console.log(colors.green + `✅ Found ${collections.length} collections` + colors.reset);
      collections.forEach(col => {
        console.log(`   - ${col.name}`);
      });
    } catch (err) {
      console.log(colors.yellow + `⚠️  Could not list collections: ${err.message}` + colors.reset);
    }

    await mongoose.disconnect();
    console.log(colors.green + '\n✅ All tests passed!' + colors.reset);
    
  } catch (error) {
    console.log(colors.red + `❌ MongoDB connection failed` + colors.reset);
    console.log(`   Error: ${error.message}`);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log(colors.yellow + '\n💡 Troubleshooting steps:' + colors.reset);
      console.log('   1. Verify MongoDB Atlas cluster is running');
      console.log('   2. Check if your IP is whitelisted in MongoDB Atlas');
      console.log('   3. Verify username and password in MONGO_URI');
      console.log('   4. Ensure the cluster network access is enabled');
    }
  }

  // Test 5: Network connectivity
  console.log('\n' + colors.blue + '🌐 Test 5: General Connectivity' + colors.reset);
  console.log('─────────────────────────────────────');
  console.log('   Node version:', process.version);
  console.log('   Mongoose version:', mongoose.version);
  console.log('   Environment:', process.env.NODE_ENV || 'development');
  console.log(colors.green + '✅ Diagnostic complete\n' + colors.reset);
}

// Run diagnostics if this file is executed directly
if (require.main === module) {
  runDiagnostics().catch(err => {
    console.error(colors.red + '❌ Diagnostic error:', err.message + colors.reset);
    process.exit(1);
  });
}

module.exports = runDiagnostics;
