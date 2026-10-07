const mongoose = require('mongoose');

let isConnected = false;
let connectionError = null;

const connectDB = async () => {
  const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/learnova';
  try {
    console.log(`[MongoDB] Attempting connection to: ${connStr.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@')}...`);
    await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 3000
    });
    isConnected = true;
    connectionError = null;
    console.log(`[MongoDB] ✓ Connected successfully to host: ${mongoose.connection.host}, database: ${mongoose.connection.name}`);
  } catch (error) {
    isConnected = false;
    connectionError = error.message;
    console.error(`[MongoDB Connection Report] ✗ Connection failed: ${error.message}`);
    console.warn(`[MongoDB Notice] Operating with persistent disk store (backend/data/learnova_db.json) while MongoDB is unreachable.`);
  }
};

const getIsConnected = () => isConnected;
const getConnectionError = () => connectionError;

module.exports = { connectDB, getIsConnected, getConnectionError };
