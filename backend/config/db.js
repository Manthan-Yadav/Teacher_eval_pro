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
};

