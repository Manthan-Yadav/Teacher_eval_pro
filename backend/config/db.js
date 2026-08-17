import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

export const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  if (!uri) {
    console.warn('[MongoDB] No MONGO_URI specified. Starting embedded MongoMemoryServer fallback...');
    mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log(`[MongoDB] Embedded MongoMemoryServer connected at: ${uri}`);
    return;
  }

  try {
    // Attempt connecting to specified MONGO_URI with 10s timeout for remote databases like Atlas
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`[MongoDB] Connected to MongoDB Atlas / external instance successfully.`);
  } catch (err) {
    console.warn(`[MongoDB] External Mongo connection failed: ${err.message}`);
    console.log('[MongoDB] Starting embedded MongoMemoryServer fallback...');
    mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log(`[MongoDB] Embedded MongoMemoryServer connected at: ${uri}`);
  }

  // Drop stale legacy indexes if present
  try {
    const usersColl = mongoose.connection.collection('users');
    const indexes = await usersColl.indexes();
    if (indexes.some((idx) => idx.name === 'phoneNo_1')) {
      await usersColl.dropIndex('phoneNo_1');
      console.log('[MongoDB] Successfully dropped legacy unique index: phoneNo_1');
    }
  } catch (e) {
    // Ignore error if collection is empty/missing
  }
};

