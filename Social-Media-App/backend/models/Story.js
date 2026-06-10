import mongoose from 'mongoose';

const StorySchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    image: {
      url: String,
      publicId: String,
    },
    video: {
      url: String,
      publicId: String,
    },
    text: String,
    textColor: {
      type: String,
      default: '#FFFFFF',
    },
    backgroundColor: {
      type: String,
      default: '#000000',
    },
    music: {
      name: String,
      artist: String,
      url: String,
    },
    hashtags: [String],
    mentions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    viewers: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        viewedAt: Date,
      },
    ],
    reactions: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        reaction: String,
        timestamp: Date,
      },
    ],
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      index: { expireAfterSeconds: 0 },
    },
    isHighlight: {
      type: Boolean,
      default: false,
    },
    highlightName: String,
  },
  { timestamps: true }
);

export default mongoose.model('Story', StorySchema);
