import express from 'express';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all user's projects (owned or collaborated)
// @route   GET /api/projects
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    })
      .populate('owner', 'username avatar')
      .populate('members', 'username avatar');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a project
// @route   POST /api/projects
// @access  Private
router.post('/', protect, async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Project name is required' });
  }

  try {
    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [],
    });

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'username avatar')
      .populate('members', 'username avatar');
      
    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get project details
// @route   GET /api/projects/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'username avatar')
      .populate('members', 'username avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Verify user membership
    const isOwner = project.owner._id.toString() === req.user._id.toString();
    const isMember = project.members.some((m) => m._id.toString() === req.user._id.toString());

    if (!isOwner && !isMember) {
      return res.status(403).json({ message: 'Not authorized to view this project' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
router.post('/:id/members', protect, async (req, res) => {
  const { username } = req.body;

  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only owner can invite members
    if (project.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can add members' });
    }

    // Find the user to add
    const userToAdd = await User.findOne({ username });
    if (!userToAdd) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already member
    if (project.members.includes(userToAdd._id)) {
      return res.status(400).json({ message: 'User is already a project member' });
    }

    project.members.push(userToAdd._id);
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'username avatar')
      .populate('members', 'username avatar');

    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
