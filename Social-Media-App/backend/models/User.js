import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    firstName: String,
    lastName: String,
    bio: {
      type: String,
      default: '',
      maxlength: 150,
    },
    website: String,
    location: String,
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60',
    },
    coverPhoto: String,
    profileCustomization: {
      theme: {
        type: String,
        enum: ['dark', 'light', 'auto'],
        default: 'dark',
      },
      accentColor: {
        type: String,
        default: '#6366f1',
      },
      layout: String,
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationBadge: {
      type: String,
      enum: ['none', 'gold', 'blue', 'silver'],
      default: 'none',
    },
    isCreator: {
      type: Boolean,
      default: false,
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    authProviders: {
      email: Boolean,
      google: Boolean,
      github: Boolean,
    },
    googleId: String,
    githubId: String,
    phoneNumber: String,
    phoneVerified: Boolean,
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: String,
    otpAttempts: {
      count: {
        type: Number,
        default: 0,
      },
      lastAttempt: Date,
    },
    privacySettings: {
      isPrivate: {
        type: Boolean,
        default: false,
      },
      allowMessages: {
        type: Boolean,
        default: true,
      },
      allowTagging: {
        type: Boolean,
        default: true,
      },
      allowComments: {
        type: Boolean,
        default: true,
      },
      showActivity: {
        type: Boolean,
        default: true,
      },
    },
    socialLinks: {
      instagram: String,
      twitter: String,
      tiktok: String,
      youtube: String,
      twitch: String,
    },
    gamification: {
      xpPoints: {
        type: Number,
        default: 0,
      },
      level: {
        type: Number,
        default: 1,
      },
      achievements: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Achievement',
        },
      ],
      dailyStreak: {
        type: Number,
        default: 0,
      },
      lastActivityDate: Date,
      totalGamesPlayed: {
        type: Number,
        default: 0,
      },
      gamesWon: {
        type: Number,
        default: 0,
      },
    },
    analytics: {
      totalPosts: {
        type: Number,
        default: 0,
      },
      totalReels: {
        type: Number,
        default: 0,
      },
      totalLikes: {
        type: Number,
        default: 0,
      },
      engagementRate: {
        type: Number,
        default: 0,
      },
    },
    notifications: {
      likes: {
        type: Boolean,
        default: true,
      },
      comments: {
        type: Boolean,
        default: true,
      },
      follows: {
        type: Boolean,
        default: true,
      },
      messages: {
        type: Boolean,
        default: true,
      },
      pushNotifications: {
        type: Boolean,
        default: true,
      },
    },
    savedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
      },
    ],
    lastLogin: Date,
    lastSeen: Date,
    isOnline: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

// Method to compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

export default User;
