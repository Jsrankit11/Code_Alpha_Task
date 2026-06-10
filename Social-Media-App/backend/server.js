import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import postRoutes from './routes/posts.js';

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' })); // support large base64 uploads for post images

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

app.get('/', (req, res) => {
  res.send('Social Media App API is running...');
});

const PORT = process.env.PORT || 5001;

app.listen(
  PORT,
  console.log(`Social Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
);
