import mongoose from 'mongoose';
import { seedDatabaseIfNeeded } from './seedHelper.js';

let mongod = null;

const connectDB = async () => {
  let dbUrl = process.env.MONGODB_URI;

  try {
    if (!dbUrl) {
      throw new Error('MONGODB_URI environment variable is not defined.');
    }
    console.log('Connecting to MongoDB...');
    const conn = await mongoose.connect(dbUrl);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed initial data if connected database is empty
    await seedDatabaseIfNeeded();
  } catch (error) {
    console.warn(`Connection to local/configured MongoDB failed: ${error.message}`);
    console.log('Spinning up an in-memory MongoDB fallback server...');
    
    try {
      // Lazy load MongoMemoryServer so it's only imported if fallback is triggered
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongod = await MongoMemoryServer.create();
      dbUrl = mongod.getUri();
      console.log(`In-Memory MongoDB Server running at: ${dbUrl}`);
      
      const conn = await mongoose.connect(dbUrl);
      console.log(`MongoDB In-Memory Connected: ${conn.connection.host}`);
      
      // Seed initial data
      await seedDatabaseIfNeeded();
    } catch (fallbackError) {
      console.error(`In-memory MongoDB fallback failed: ${fallbackError.message}`);
      console.log('Please install mongodb-memory-server or configure MONGODB_URI in your .env file.');
      process.exit(1);
    }
  }
};

export default connectDB;
