import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
router.get('/search', protect, async (req, res) => {
  const query = req.query.query;
  try {
    const users = await User.find({
      username: { $regex: query, $options: 'i' },
      _id: { $ne: req.user._id }, // exclude self
    }).select('username avatar bio');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user profile details
// @route   GET /api/users/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'username avatar bio')
      .populate('following', 'username avatar bio');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.bio = req.body.bio ?? user.bio;
      user.avatar = req.body.avatar ?? user.avatar;

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        bio: updatedUser.bio,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Follow or Unfollow a user
// @route   POST /api/users/:id/follow
// @access  Private
router.post('/:id/follow', protect, async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot follow yourself' });
  }

  try {
    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Toggle follow status
    if (targetUser.followers.includes(req.user._id)) {
      // Unfollow
      targetUser.followers = targetUser.followers.filter((id) => id.toString() !== req.user._id.toString());
      currentUser.following = currentUser.following.filter((id) => id.toString() !== req.params.id);
      await targetUser.save();
      await currentUser.save();
      res.json({ message: 'User unfollowed successfully', following: false });
    } else {
      // Follow
      targetUser.followers.push(req.user._id);
      currentUser.following.push(req.params.id);
      await targetUser.save();
      await currentUser.save();
      res.json({ message: 'User followed successfully', following: true });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
