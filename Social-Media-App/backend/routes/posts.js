import express from 'express';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
router.post('/', protect, async (req, res) => {
  const { caption, image } = req.body;

  if (!caption && !image) {
    return res.status(400).json({ message: 'Post caption or image is required' });
  }

  try {
    const post = await Post.create({
      user: req.user._id,
      caption,
      image,
    });

    const populatedPost = await Post.findById(post._id).populate('user', 'username avatar bio');
    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get feed posts (own + following)
// @route   GET /api/posts
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    // Find users they follow
    const currentUser = await User.findById(req.user._id);
    const following = currentUser.following || [];
    
    // Include self in feed
    const queryIds = [...following, req.user._id];

    // Find all posts from these users, sorted newest first
    const posts = await Post.find({ user: { $in: queryIds } })
      .populate('user', 'username avatar bio')
      .populate('comments.user', 'username avatar')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check ownership
    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User not authorized to delete this post' });
    }

    await Post.deleteOne({ _id: req.params.id });
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Like or Unlike post
// @route   POST /api/posts/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.likes.includes(req.user._id)) {
      // Unlike
      post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
      await post.save();
      res.json({ message: 'Post unliked', likes: post.likes });
    } else {
      // Like
      post.likes.push(req.user._id);
      await post.save();
      res.json({ message: 'Post liked', likes: post.likes });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add comment to post
// @route   POST /api/posts/:id/comments
// @access  Private
router.post('/:id/comments', protect, async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ message: 'Comment text is required' });
  }

  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = {
      user: req.user._id,
      username: req.user.username,
      avatar: req.user.avatar,
      text,
    };

    post.comments.push(comment);
    await post.save();

    res.status(201).json(post.comments[post.comments.length - 1]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete comment from post
// @route   DELETE /api/posts/:id/comments/:commentId
// @access  Private
router.delete('/:id/comments/:commentId', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = post.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check ownership of the comment OR the post
    if (
      comment.user.toString() !== req.user._id.toString() &&
      post.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to delete comment' });
    }

    comment.deleteOne();
    await post.save();

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Save or Bookmark post
// @route   POST /api/posts/:id/save
// @access  Private
router.post('/:id/save', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!post || !user) {
      return res.status(404).json({ message: 'Post or User not found' });
    }

    const hasSaved = user.savedPosts.includes(post._id);

    if (hasSaved) {
      // Unsave
      user.savedPosts = user.savedPosts.filter((id) => id.toString() !== post._id.toString());
      post.saves = post.saves.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      // Save
      user.savedPosts.push(post._id);
      post.saves.push(req.user._id);
    }

    await user.save();
    await post.save();

    res.json({ message: hasSaved ? 'Post unsaved' : 'Post saved', saved: !hasSaved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Vote in a post poll
// @route   POST /api/posts/:id/vote
// @access  Private
router.post('/:id/vote', protect, async (req, res) => {
  const { optionIndex } = req.body;

  if (optionIndex === undefined) {
    return res.status(400).json({ message: 'Option index is required' });
  }

  try {
    const post = await Post.findById(req.params.id);

    if (!post || !post.poll) {
      return res.status(404).json({ message: 'Post or Poll not found' });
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
