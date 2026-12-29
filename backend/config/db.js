const mongoose = require('mongoose');

const DB_NAME = 'CampusLostFoundDB';

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || !mongoUri.trim()) {
    throw new Error('MONGO_URI is not configured in environment variables.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(mongoUri.trim(), {
    dbName: DB_NAME,
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
