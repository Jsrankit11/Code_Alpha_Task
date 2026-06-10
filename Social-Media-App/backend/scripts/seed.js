import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Post from '../models/Post.js';

dotenv.config();

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Post.deleteMany();
    await User.deleteMany();

    // Create 3 users
    const alice = await User.create({
      username: 'alice_codes',
      email: 'alice@example.com',
      password: 'password123',
      bio: 'Full Stack Developer | Coffee Lover ☕ | CodeAlpha Intern',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=60',
    });

    const bob = await User.create({
      username: 'bob_builds',
      email: 'bob@example.com',
      password: 'password123',
      bio: 'Building the future of web apps 🚀 | Travel Enthusiast ✈️',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=60',
    });

    const charlie = await User.create({
      username: 'charlie_ux',
      email: 'charlie@example.com',
      password: 'password123',
      bio: 'Designing premium experiences ✨ | Pixel Perfect advocate',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=60',
    });

    // Setup follow structures: Alice follows Bob & Charlie, Bob follows Alice
    alice.following.push(bob._id, charlie._id);
    alice.followers.push(bob._id);
    
    bob.following.push(alice._id);
    bob.followers.push(alice._id);
    
    charlie.followers.push(alice._id);

    await alice.save();
    await bob.save();
    await charlie.save();

    // Create mock posts
    const post1 = await Post.create({
      user: alice._id,
      caption: 'Just launched my E-Commerce store project for the CodeAlpha internship! Proud of how it turned out. Check it out guys! 🛒💻 #fullstack #reactjs #webdev',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60',
      likes: [bob._id, charlie._id],
    });

    const post2 = await Post.create({
      user: bob._id,
      caption: 'Late night coding sessions hit different when the code compiles on the first try! ☕✨ #devlife #node #express',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60',
      likes: [alice._id],
    });

    // Add comments
    post1.comments.push(
      {
        user: bob._id,
        username: bob.username,
        avatar: bob.avatar,
        text: 'Awesome work Alice! Clean UI design.',
      },
      {
        user: charlie._id,
        username: charlie.username,
        avatar: charlie.avatar,
        text: 'Love the green accents! Truly premium.',
      }
    );
    await post1.save();

    post2.comments.push({
      user: alice._id,
      username: alice.username,
      avatar: alice.avatar,
      text: 'Totally agree! Coffee is the secret fuel.',
    });
    await post2.save();

    console.log('Social Media database seeded!');
    process.exit();
  } catch (error) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

importData();
