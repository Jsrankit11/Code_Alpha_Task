import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';

export const seedDatabaseIfNeeded = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has data. Skipping auto-seeding.');
      return;
    }

    console.log('Database is empty. Seeding initial project management workspace data...');

    // Create 3 users
    const admin = await User.create({
      username: 'intern_lead',
      email: 'lead@example.com',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=60',
    });

    const dev = await User.create({
      username: 'react_dev',
      email: 'dev@example.com',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60',
    });

    const designer = await User.create({
      username: 'ux_designer',
      email: 'designer@example.com',
      password: 'password123',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=60',
    });

    // Create Project
    const project = await Project.create({
      name: 'Alpha Suite Redesign',
      description: 'Major overhaul of the client portal interface, adding dark mode, glassmorphic analytics, and responsive landing layouts.',
      owner: admin._id,
      members: [dev._id, designer._id],
    });

    // Create Tasks
    await Task.create([
      {
        project: project._id,
        title: 'Design high-fidelity mockup',
        description: 'Create Figma boards for the dashboard home, billing section, and notification panel.',
        status: 'done',
        priority: 'high',
        assignedTo: designer._id,
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      },
      {
        project: project._id,
        title: 'Integrate Tailwind configurations',
        description: 'Setup standard typography, custom corporate color tokens, and utility classes in the React starter template.',
        status: 'in_progress',
        priority: 'medium',
        assignedTo: dev._id,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      },
      {
        project: project._id,
        title: 'Configure WebSocket rooms',
        description: 'Setup backend Socket.io events to broadcast task updates synchronously within project-specific workspace channels.',
        status: 'todo',
        priority: 'high',
        assignedTo: dev._id,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      },
      {
        project: project._id,
        title: 'Draft deployment guide',
        description: 'Write instructions detailing MongoDB environmental setups and standard script runner instructions.',
        status: 'todo',
        priority: 'low',
        assignedTo: admin._id,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      }
    ]);

    console.log('Project Management database seeded successfully!');
    console.log('Credentials: lead@example.com / password123, dev@example.com / password123');
  } catch (error) {
    console.error(`Error auto-seeding database: ${error.message}`);
  }
};
