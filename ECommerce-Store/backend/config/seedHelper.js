import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const seedDatabaseIfNeeded = async () => {
  try {
    const userCount = await User.countDocuments();
    const productCount = await Product.countDocuments();

    if (userCount === 0 && productCount === 0) {
      console.log('Database is empty. Seeding initial data dynamically from database/seedData.json...');

      // Read seedData.json
      const seedDataPath = join(__dirname, '../../database/seedData.json');
      const { users, products } = JSON.parse(readFileSync(seedDataPath, 'utf-8'));

      // Clean existing orders
      await Order.deleteMany();

      // Seed Users
      const createdUsers = [];
      for (const u of users) {
        const user = await User.create(u);
        createdUsers.push(user);
      }

      const adminUser = createdUsers.find((u) => u.isAdmin) || createdUsers[0];

      console.log('Mock users seeded successfully:');
      createdUsers.forEach((u) => {
        console.log(` - ${u.name} (${u.email} / password123, Admin: ${u.isAdmin})`);
      });

      // Seed Products associated with admin user
      const productsWithUser = products.map((product) => {
        return { ...product, user: adminUser._id };
      });

      await Product.insertMany(productsWithUser);
      console.log(`Mock products (${productsWithUser.length}) seeded successfully!`);
    } else {
      console.log('Database already has data. Skipping automatic seed.');
    }
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
  }
};
