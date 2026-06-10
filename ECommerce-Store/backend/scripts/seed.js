import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

dotenv.config();

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
    description: 'High-quality sound with active noise cancellation, comfortable over-ear fit, and 30-hour battery life.',
    brand: 'AudioPhile',
    category: 'Electronics',
    price: 99.99,
    countInStock: 10,
    rating: 4.5,
    numReviews: 4,
  },
  {
    name: 'Smart Watch Series X',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
    description: 'Track your fitness, heart rate, and sleep metrics. Full notifications sync and 7-day battery life.',
    brand: 'WearTech',
    category: 'Electronics',
    price: 149.99,
    countInStock: 7,
    rating: 4.0,
    numReviews: 2,
  },
  {
    name: 'Minimalist Leather Wallet',
    image: 'https://images.unsplash.com/photo-1627124765135-56530125455f?w=500&auto=format&fit=crop&q=60',
    description: 'Premium full-grain leather wallet with RFID blocking, slim design, and slots for up to 8 cards.',
    brand: 'UrbanCraft',
    category: 'Accessories',
    price: 29.99,
    countInStock: 25,
    rating: 4.8,
    numReviews: 12,
  },
  {
    name: 'Ergonomic Mechanical Keyboard',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=60',
    description: 'Backlit mechanical keyboard with tactile brown switches, programmable macros, and detachable wrist rest.',
    brand: 'KeyClicks',
    category: 'Electronics',
    price: 89.99,
    countInStock: 5,
    rating: 4.6,
    numReviews: 8,
  },
  {
    name: 'Hydro Flask Water Bottle',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&auto=format&fit=crop&q=60',
    description: 'Double-wall vacuum insulated stainless steel water bottle. Keeps drinks cold for 24 hours or hot for 12.',
    brand: 'HydroLife',
    category: 'Fitness',
    price: 34.99,
    countInStock: 0,
    rating: 4.7,
    numReviews: 15,
  },
  {
    name: 'Professional Camera Tripod',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&auto=format&fit=crop&q=60',
    description: 'Lightweight carbon fiber tripod with 360-degree ball head, adjustable legs, and quick release plate.',
    brand: 'PhotoGear',
    category: 'Photography',
    price: 119.99,
    countInStock: 8,
    rating: 4.2,
    numReviews: 6,
  }
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    // Create admin & normal users
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      isAdmin: true,
    });

    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      isAdmin: false,
    });

    // Seed products and associate with adminUser id
    const productsWithUser = sampleProducts.map((product) => {
      return { ...product, user: adminUser._id };
    });

    await Product.insertMany(productsWithUser);

    console.log('Data Imported successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error with data destruction: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
