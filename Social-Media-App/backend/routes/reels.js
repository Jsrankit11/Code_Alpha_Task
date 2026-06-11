import express from 'express';
import Reel from '../models/Reel.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all reels
// @route   GET /api/reels
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const reels = await Reel.find()
      .populate('author', 'username avatar bio isVerified verificationBadge')
      .sort({ createdAt: -1 });
    res.json(reels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new reel
// @route   POST /api/reels
// @access  Private
router.post('/', protect, async (req, res) => {
  const { videoUrl, caption, musicName, musicArtist, aiCaption } = req.body;

  if (!videoUrl) {
    return res.status(400).json({ message: 'Video URL or data is required' });
  }

  try {
    const reel = await Reel.create({
      author: req.user._id,
      video: {
        url: videoUrl,
        duration: 15,
      },
      caption,
      music: {
        name: musicName || 'Original Audio',
        artist: musicArtist || req.user.username,
      },
      aiCaption,
      isAIGenerated: !!aiCaption,
    });

    // Award user XP for creating content
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'gamification.xpPoints': 50, 'analytics.totalReels': 1 }
    });

    const populatedReel = await Reel.findById(reel._id).populate('author', 'username avatar bio isVerified verificationBadge');
    res.status(201).json(populatedReel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Like or Unlike reel
// @route   POST /api/reels/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const reel = await Reel.findById(req.params.id);

    if (!reel) {
      return res.status(404).json({ message: 'Reel not found' });
    }

    const hasLiked = reel.likes.includes(req.user._id);

    if (hasLiked) {
      // Unlike
      reel.likes = reel.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      // Like
      reel.likes.push(req.user._id);
    }

    reel.likeCount = reel.likes.length;
    await reel.save();

    res.json({ likes: reel.likes, likeCount: reel.likeCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add comment to reel
// @route   POST /api/reels/:id/comments
// @access  Private
router.post('/:id/comments', protect, async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ message: 'Comment text is required' });
  }

  try {
    const reel = await Reel.findById(req.params.id);

    if (!reel) {
      return res.status(404).json({ message: 'Reel not found' });
    }

    const comment = {
      user: req.user._id,
      username: req.user.username,
      avatar: req.user.avatar,
      text,
    };

    reel.comments.push(comment);
    reel.commentCount = reel.comments.length;
    await reel.save();

    res.status(201).json(reel.comments[reel.comments.length - 1]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Increment Reel views
// @route   POST /api/reels/:id/view
// @access  Private
router.post('/:id/view', protect, async (req, res) => {
  try {
    const reel = await Reel.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1, 'analytics.totalViews': 1 } },
      { new: true }
    );
    if (!reel) {
      return res.status(404).json({ message: 'Reel not found' });
    }
    res.json({ views: reel.views });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
