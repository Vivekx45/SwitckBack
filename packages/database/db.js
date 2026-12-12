const dns = require('dns');
const mongoose = require('mongoose');

// Ensure reliable SRV resolution for MongoDB Atlas on Windows networks
dns.setServers(['8.8.8.8', '1.1.1.1']);

/**
 * Connects to MongoDB Atlas using MONGO_URI.
 * @param {string} mongoUri
 */
async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in environment variables.');
  }
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`MongoDB Atlas Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  return conn.connection;
}

module.exports = { connectDB, mongoose };
