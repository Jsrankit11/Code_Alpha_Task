import express from 'express';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Reel from '../models/Reel.js';
import Community from '../models/Community.js';
import Report from '../models/Report.js';
import Game from '../models/Game.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Middleware to restrict access to Admins only
const adminOnly = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403).json({ message: 'Forbidden. Admin credentials required.' });
  }
};

// @desc    Get dashboard metrics & stats
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const totalReels = await Reel.countDocuments();
    const totalCommunities = await Community.countDocuments();
    const activeGames = await Game.countDocuments({ status: 'active' });
    const completedGames = await Game.countDocuments({ status: 'completed' });
    const pendingReports = await Report.countDocuments({ status: 'pending' });

    res.json({
      metrics: {
        totalUsers,
        totalPosts,
        totalReels,
        totalCommunities,
        activeGames,
        completedGames,
        pendingReports,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get reported content logs
// @route   GET /api/admin/reports
// @access  Private/Admin
router.get('/reports', protect, adminOnly, async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'username avatar')
      .sort({ createdAt: -1 });

    // Populate the referenced content depending on type
    const populatedReports = await Promise.all(
      reports.map(async (report) => {
        let content = null;
        if (report.contentType === 'post') {
          content = await Post.findById(report.contentId).populate('user', 'username avatar');
        } else if (report.contentType === 'reel') {
          content = await Reel.findById(report.contentId).populate('author', 'username avatar');
        }
        
        return {
          ...report.toObject(),
          content,
        };
      })
    );

    res.json(populatedReports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Action on reported content (delete post & resolve report)
// @route   DELETE /api/admin/posts/:id
// @access  Private/Admin
router.delete('/posts/:id', protect, adminOnly, async (req, res) => {
  try {
    // Delete Post
    await Post.findByIdAndDelete(req.params.id);

    // Resolve reports on this post
    await Report.updateMany(
      { contentId: req.params.id, contentType: 'post' },
      { $set: { status: 'resolved' } }
    );

    res.json({ message: 'Post removed successfully and associated reports resolved' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update user profile roles/badge/ban status
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
router.put('/users/:id', protect, adminOnly, async (req, res) => {
  const { isVerified, verificationBadge, isCreator, isAdmin, banUser } = req.body;

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (isVerified !== undefined) user.isVerified = isVerified;
    if (verificationBadge !== undefined) user.verificationBadge = verificationBadge;
    if (isCreator !== undefined) user.isCreator = isCreator;
    if (isAdmin !== undefined) user.isAdmin = isAdmin;

    if (banUser) {
      // Toggle ban status (we can mock this by setting active user properties or deleting user)
      // For this app we will toggle status to 'Banned' or deactivate password
      user.status = 'Banned';
    } else {
      user.status = 'Available';
    }

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
