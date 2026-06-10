import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { seedDatabaseIfNeeded } from './seedHelper.js';

let mongod = null;

const connectDB = async () => {
  let dbUrl = process.env.MONGODB_URI;

  try {
    console.log('Connecting to MongoDB...');
    const conn = await mongoose.connect(dbUrl);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed initial data if connected database is empty
    await seedDatabaseIfNeeded();
  } catch (error) {
    console.warn(`Connection to local/configured MongoDB failed: ${error.message}`);
    console.log('Spinning up an in-memory MongoDB fallback server...');
    
    try {
      mongod = await MongoMemoryServer.create();
      dbUrl = mongod.getUri();
      console.log(`In-Memory MongoDB Server running at: ${dbUrl}`);
      
      const conn = await mongoose.connect(dbUrl);
      console.log(`MongoDB In-Memory Connected: ${conn.connection.host}`);
      
      // Seed initial data
      await seedDatabaseIfNeeded();
    } catch (fallbackError) {
      console.error(`In-memory MongoDB fallback failed: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

export default connectDB;
