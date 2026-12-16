const mongoose = require('mongoose');
const memoryDB = require('../utils/memoryStore');

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/textile_inspection';
  const localFallbackUri = 'mongodb://127.0.0.1:27017/textile_inspection';

  try {
    const conn = await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 7000,
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    memoryDB.isMemoryFallback = false;
    return conn;
  } catch (err) {
    console.warn(`[MongoDB] Primary connection failed: ${err.message}`);

    if (primaryUri !== localFallbackUri) {
      try {
        console.log('[MongoDB] Attempting local MongoDB service at 127.0.0.1:27017...');
        const localConn = await mongoose.connect(localFallbackUri, {
          serverSelectionTimeoutMS: 3000,
        });
        console.log(`[MongoDB] Connected to local MongoDB: ${localConn.connection.host}/${localConn.connection.name}`);
        memoryDB.isMemoryFallback = false;
        return localConn;
      } catch (localErr) {
        console.warn(`[MongoDB] Local MongoDB connection failed: ${localErr.message}`);
      }
    }

    console.log('[MongoDB] Activating in-memory fallback store (data will not persist across restarts).');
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
