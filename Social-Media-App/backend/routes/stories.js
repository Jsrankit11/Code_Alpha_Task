import express from 'express';
import Story from '../models/Story.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get current active stories (user + following)
// @route   GET /api/stories
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const following = user.following || [];
    const queryUsers = [...following, req.user._id];

    // Find stories created in last 24h and not expired
    const activeStories = await Story.find({
      author: { $in: queryUsers },
      expiresAt: { $gt: new Date() },
    })
      .populate('author', 'username avatar isVerified verificationBadge')
      .sort({ createdAt: 1 });

    res.json(activeStories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new story
// @route   POST /api/stories
// @access  Private
router.post('/', protect, async (req, res) => {
  const { imageUrl, videoUrl, text, isHighlight, highlightName } = req.body;

  if (!imageUrl && !videoUrl && !text) {
    return res.status(400).json({ message: 'Story content is required' });
  }

  try {
    const story = await Story.create({
      author: req.user._id,
      image: imageUrl ? { url: imageUrl } : undefined,
      video: videoUrl ? { url: videoUrl } : undefined,
      text,
      isHighlight: !!isHighlight,
      highlightName: highlightName || undefined,
      // If it is a highlight, it does not expire in 24 hours (we set expiresAt way in the future)
      expiresAt: isHighlight 
        ? new Date(Date.now() + 1000 * 24 * 60 * 60 * 1000) 
        : new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    // Award XP for updating streak / story creation
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'gamification.xpPoints': 20 }
    });

    const populatedStory = await Story.findById(story._id).populate('author', 'username avatar isVerified verificationBadge');
    res.status(201).json(populatedStory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Register story view
// @route   POST /api/stories/:id/view
// @access  Private
router.post('/:id/view', protect, async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    const hasViewed = story.viewers.some((v) => v.user.toString() === req.user._id.toString());

    if (!hasViewed) {
      story.viewers.push({
        user: req.user._id,
        viewedAt: new Date(),
      });
      await story.save();
    }

    res.json({ viewers: story.viewers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add quick reaction to story
// @route   POST /api/stories/:id/react
// @access  Private
router.post('/:id/react', protect, async (req, res) => {
  const { reaction } = req.body;

  if (!reaction) {
    return res.status(400).json({ message: 'Reaction emoji is required' });
  }

  try {
    const story = await Story.findById(req.params.id);

    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    story.reactions.push({
      user: req.user._id,
      reaction,
      timestamp: new Date(),
    });

    await story.save();
    res.json({ message: 'Reaction sent successfully', reactions: story.reactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get highlights for a specific user
// @route   GET /api/stories/highlights/:userId
// @access  Private
router.get('/highlights/:userId', protect, async (req, res) => {
  try {
    const highlights = await Story.find({
      author: req.params.userId,
      isHighlight: true,
    }).sort({ createdAt: -1 });

    // Group stories by highlightName
    const grouped = highlights.reduce((acc, story) => {
      const key = story.highlightName || 'General';
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(story);
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
