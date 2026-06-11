import express from 'express';
import Community from '../models/Community.js';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all communities
// @route   GET /api/communities
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const communities = await Community.find()
      .populate('founder', 'username avatar')
      .populate('members', 'username avatar');
    res.json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new community
// @route   POST /api/communities
// @access  Private
router.post('/', protect, async (req, res) => {
  const { name, description, category, communityPhoto } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Community name is required' });
  }

  try {
    const exists = await Community.findOne({ name });
    if (exists) {
      return res.status(400).json({ message: 'Community name already exists' });
    }

    const community = await Community.create({
      name,
      description,
      category: category || 'other',
      communityPhoto: communityPhoto ? { url: communityPhoto } : undefined,
      founder: req.user._id,
      moderators: [req.user._id],
      members: [req.user._id],
      memberCount: 1,
    });

    res.status(201).json(community);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Join or Leave a community
// @route   POST /api/communities/:id/join
// @access  Private
router.post('/:id/join', protect, async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    const isMember = community.members.includes(req.user._id);

    if (isMember) {
      // Leave
      community.members = community.members.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      // Join
      community.members.push(req.user._id);
    }

    community.memberCount = community.members.length;
    await community.save();

    res.json({ message: isMember ? 'Left community' : 'Joined community', members: community.members, memberCount: community.memberCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all posts in a community
// @route   GET /api/communities/:id/posts
// @access  Private
router.get('/:id/posts', protect, async (req, res) => {
  try {
    const community = await Community.findById(req.params.id)
      .populate({
        path: 'posts',
        populate: [
          { path: 'user', select: 'username avatar isVerified verificationBadge' },
          { path: 'comments.user', select: 'username avatar' }
        ]
      });

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    res.json(community.posts || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a post inside a community (including optional poll)
// @route   POST /api/communities/:id/posts
// @access  Private
router.post('/:id/posts', protect, async (req, res) => {
  const { caption, image, pollQuestion, pollOptions } = req.body;

  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }

    // Prepare poll object if provided
    let poll = undefined;
    if (pollQuestion && pollOptions && pollOptions.length > 0) {
      poll = {
        question: pollQuestion,
        options: pollOptions.map((opt) => ({ text: opt, votes: [] })),
      };
    }

    const post = await Post.create({
      user: req.user._id,
      caption,
      image,
      poll,
    });

    community.posts.push(post._id);
    await community.save();

    const populatedPost = await Post.findById(post._id).populate('user', 'username avatar isVerified verificationBadge');
    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Vote in a community post's poll
// @route   POST /api/communities/:id/posts/:postId/vote
// @access  Private
router.post('/:id/posts/:postId/vote', protect, async (req, res) => {
  const { optionIndex } = req.body;

  if (optionIndex === undefined) {
    return res.status(400).json({ message: 'Option index is required' });
  }

  try {
    const post = await Post.findById(req.params.postId);

    if (!post || !post.poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Remove user's previous votes in this poll
    post.poll.options.forEach((opt) => {
      opt.votes = opt.votes.filter((vId) => vId.toString() !== req.user._id.toString());
    });

    // Add vote to the selected option
    if (post.poll.options[optionIndex]) {
      post.poll.options[optionIndex].votes.push(req.user._id);
    } else {
      return res.status(400).json({ message: 'Invalid option index' });
    }

    await post.save();
    res.json(post.poll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
