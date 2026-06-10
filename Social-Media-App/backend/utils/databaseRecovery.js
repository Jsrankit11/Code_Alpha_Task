// Database recovery and health check utilities
import mongoose from 'mongoose';

export class DatabaseRecovery {
  constructor() {
    this.maxRetries = 5;
    this.initialDelay = 2000; // 2 seconds
  }

  async connect(mongoUri) {
    let attempt = 1;

    while (attempt <= this.maxRetries) {
      try {
        console.log(`Database connection attempt ${attempt}/${this.maxRetries}...`);

        await mongoose.connect(mongoUri, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
        });

        console.log('✓ Database connected successfully');
        return;
      } catch (error) {
        console.error(`✗ Connection attempt ${attempt} failed:`, error.message);

        if (attempt === this.maxRetries) {
          throw new Error(`Failed to connect to database after ${this.maxRetries} attempts`);
        }

        const delay = this.initialDelay * Math.pow(2, attempt - 1);
        console.log(`Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        attempt++;
      }
    }
  }

  async checkHealth() {
    try {
      const adminDb = mongoose.connection.db;
      const result = await adminDb.admin().ping();

      return {
        status: 'healthy',
        database: 'connected',
        timestamp: new Date(),
        ping: result,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        database: 'disconnected',
        timestamp: new Date(),
        error: error.message,
      };
    }
  }

  async reconnect() {
    try {
      if (mongoose.connection.readyState === 1) {
        console.log('Database already connected');
        return;
      }

      console.log('Attempting to reconnect to database...');
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✓ Reconnected to database');
    } catch (error) {
      console.error('✗ Reconnection failed:', error.message);
      throw error;
    }
  }

  setupAutoReconnect() {
    mongoose.connection.on('disconnected', async () => {
      console.warn('Database disconnected. Attempting automatic reconnection...');
      await this.reconnect();
    });

    mongoose.connection.on('error', (error) => {
      console.error('Database error:', error.message);
    });
  }
}

export default DatabaseRecovery;
