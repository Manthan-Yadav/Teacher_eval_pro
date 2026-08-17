import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

export const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  try {
    // Attempt connecting to specified MONGO_URI with short timeout
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log(`[MongoDB] Connected to external instance: ${uri}`);
  } catch (err) {
    console.log('[MongoDB] External Mongo connection failed or not running. Starting embedded MongoMemoryServer...');
    mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log(`[MongoDB] Embedded MongoMemoryServer connected at: ${uri}`);
  }
};
