import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    groupChat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroupChat',
    },
    content: String,
    mediaFiles: [
      {
        url: String,
        publicId: String,
        type: String,
      },
    ],
    voiceNote: {
      url: String,
      publicId: String,
      duration: Number,
    },
    videoMessage: {
      url: String,
      publicId: String,
      duration: Number,
    },
    reactions: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        reaction: String,
      },
    ],
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    isEdited: {
      type: Boolean,
      default: false,
    },
    editedAt: Date,
    isForwarded: {
      type: Boolean,
      default: false,
    },
    originalMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Message', MessageSchema);
