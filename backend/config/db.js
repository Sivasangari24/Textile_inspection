const mongoose = require('mongoose');
const memoryDB = require('../utils/memoryStore');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/textile_inspection';

  try {
    // Attempt standard connection first with short timeout
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    memoryDB.isMemoryFallback = false;
    return conn;
  } catch (err) {
    console.warn(`[MongoDB] Standard connection to ${uri} failed: ${err.message}`);
    console.log('[MongoDB] Activating high-resilience in-memory persistence mode for seamless zero-setup execution...');
    memoryDB.isMemoryFallback = true;
    return null;
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

module.exports = { connectDB, disconnectDB };
