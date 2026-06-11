import express from 'express';
import User from '../models/User.js';
import Achievement from '../models/Achievement.js';
import Game from '../models/Game.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get global leaderboard
// @route   GET /api/games/leaderboard
// @access  Private
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const leaderboard = await User.find()
      .select('username avatar gamification')
      .sort({ 'gamification.xpPoints': -1 })
      .limit(10);
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all achievements (with auto-seeding if none exist)
// @route   GET /api/games/achievements
// @access  Private
router.get('/achievements', protect, async (req, res) => {
  try {
    let achievements = await Achievement.find();
    
    if (achievements.length === 0) {
      // Auto seed default achievements
      const defaults = [
        { name: 'First Steps', description: 'Create your first post', icon: '📝', badge: 'common', criteria: 'posts', requirement: 1, xpReward: 50, rarity: 'common' },
        { name: 'Influencer', description: 'Gain 5 followers', icon: '📣', badge: 'uncommon', criteria: 'followers', requirement: 5, xpReward: 150, rarity: 'uncommon' },
        { name: 'Reels Guru', description: 'Publish 3 video reels', icon: '🎬', badge: 'rare', criteria: 'reels', requirement: 3, xpReward: 200, rarity: 'rare' },
        { name: 'Gaming Legend', description: 'Win 5 multiplayer matches', icon: '🏆', badge: 'legendary', criteria: 'games', requirement: 5, xpReward: 500, rarity: 'legendary' },
      ];
      achievements = await Achievement.create(defaults);
    }
    
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Claim daily XP rewards & update streak
// @route   POST /api/games/reward
// @access  Private
router.post('/reward', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastClaim = user.gamification.lastActivityDate;
    
    if (lastClaim) {
      const lastClaimDate = new Date(lastClaim);
      lastClaimDate.setHours(0, 0, 0, 0);

      // Check if already claimed today
      if (today.getTime() === lastClaimDate.getTime()) {
        return res.status(400).json({ message: 'Daily reward already claimed today. Come back tomorrow!' });
      }

      const diffTime = Math.abs(today - lastClaimDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        // Increment streak
        user.gamification.dailyStreak += 1;
      } else {
        // Reset streak
        user.gamification.dailyStreak = 1;
      }
    } else {
      user.gamification.dailyStreak = 1;
    }

    // Reward XP based on streak (base 100 XP + streak bonus)
    const rewardXP = 100 + (user.gamification.dailyStreak * 10);
    user.gamification.xpPoints += rewardXP;
    user.gamification.lastActivityDate = new Date();

    // Check level up
    const nextLevel = Math.floor(Math.sqrt(user.gamification.xpPoints / 100)) + 1;
    let leveledUp = false;
    if (nextLevel > user.gamification.level) {
      user.gamification.level = nextLevel;
      leveledUp = true;
    }

    await user.save();

    res.json({
      message: `Daily reward claimed! +${rewardXP} XP`,
      xpPoints: user.gamification.xpPoints,
      dailyStreak: user.gamification.dailyStreak,
      level: user.gamification.level,
      leveledUp,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user's game matches history
// @route   GET /api/games/history
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const history = await Game.find({
      $or: [{ player1: req.user._id }, { player2: req.user._id }],
    })
      .populate('player1', 'username avatar')
      .populate('player2', 'username avatar')
      .populate('winner', 'username')
      .sort({ createdAt: -1 });

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
