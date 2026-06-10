import mongoose from 'mongoose';

const AchievementSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: String,
    icon: String,
    badge: String,
    criteria: {
      type: String,
      enum: ['posts', 'followers', 'likes', 'games', 'reels', 'streak', 'custom'],
    },
    requirement: Number,
    xpReward: {
      type: Number,
      default: 0,
    },
    rarity: {
      type: String,
      enum: ['common', 'uncommon', 'rare', 'legendary'],
      default: 'common',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Achievement', AchievementSchema);
