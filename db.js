const mongoose = require('mongoose');

// Connection retry configuration
const MAX_RETRIES = 3;
let retryCount = 0;

const connectDB = async () => {
  try {
    // Validate MongoDB URI
    if (!process.env.MONGO_URI) {
      console.error('❌ MONGO_URI is not defined in environment variables');
      console.log('📝 Please add MONGO_URI to your .env file');
      console.log('⚠️ Running in demo mode without database');
      return { success: false, message: 'MongoDB URI not configured' };
    }

    // Connection options for better reliability
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      retryWrites: true,
    };

    const conn = await mongoose.connect(process.env.MONGO_URI, options);

    console.log('\n╔════════════════════════════════════════╗');
    console.log('║        MongoDB Connection Status       ║');
    console.log('╚════════════════════════════════════════╝');
    console.log(`✅ Status              : Connected`);
    console.log(`🏠 Host                : ${conn.connection.host}`);
    console.log(`📊 Database            : ${conn.connection.name}`);
    console.log(`🔗 State               : ${conn.connection.readyState === 1 ? 'Ready' : 'Not Ready'}`);
    console.log(`📦 Mongoose Version    : ${mongoose.version}\n`);

    // Reset retry count on successful connection
    retryCount = 0;

    return { success: true, connection: conn };
  } catch (error) {
    console.error('\n❌ MongoDB Connection Failed!');
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error(`Error: ${error.message}`);
    
    if (error.name === 'MongoNetworkError') {
      console.error('💡 Tip: Check your internet connection and MongoDB Atlas status');
      console.error('   - Verify MongoDB Atlas cluster is running');
      console.error('   - Check if your IP is whitelisted in MongoDB Atlas');
      console.error('   - Ensure the cluster is not paused');
    } else if (error.name === 'MongoAuthenticationError') {
      console.error('💡 Tip: Verify your MongoDB credentials in MONGO_URI');
      console.error('   - Check username and password in connection string');
    } else if (error.name === 'MongoParseError') {
      console.error('💡 Tip: Check your MONGO_URI format');
    }
    
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Implement automatic retry
    if (retryCount < MAX_RETRIES) {
      retryCount++;
      console.log(`⏳ Retrying connection (${retryCount}/${MAX_RETRIES}) in 5 seconds...\n`);
      setTimeout(() => {
        connectDB();
      }, 5000);
    } else {
      console.log('⚠️  Max retries reached. Server running in demo mode (no database)\n');
    }
    
    return { success: false, message: error.message };
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  console.log('⚠️ MongoDB disconnected');
});

mongoose.connection.on('error', (error) => {
  console.error('❌ MongoDB error:', error.message);
});

mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB re-connected');
});

module.exports = connectDB;