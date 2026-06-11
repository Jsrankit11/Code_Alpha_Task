import express from 'express';
import Message from '../models/Message.js';
import GroupChat from '../models/GroupChat.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get active conversations (users and groups)
// @route   GET /api/messages/conversations
// @access  Private
router.get('/conversations', protect, async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Get group chats current user is a member of
    const groups = await GroupChat.find({ members: currentUserId });

    // Find distinct users we have exchanged messages with
    const directMessages = await Message.find({
      $or: [{ sender: currentUserId }, { recipient: currentUserId }],
    });

    const userIds = new Set();
    directMessages.forEach((msg) => {
      if (msg.sender.toString() !== currentUserId.toString()) {
        userIds.add(msg.sender.toString());
      }
      if (msg.recipient && msg.recipient.toString() !== currentUserId.toString()) {
        userIds.add(msg.recipient.toString());
      }
    });

    const usersList = await User.find({ _id: { $in: Array.from(userIds) } })
      .select('username avatar bio isOnline lastSeen');

    const formattedConversations = [
      ...usersList.map((usr) => ({
        id: usr._id,
        username: usr.username,
        avatar: usr.avatar,
        bio: usr.bio,
        isOnline: usr.isOnline,
        lastSeen: usr.lastSeen,
        isGroup: false,
      })),
      ...groups.map((grp) => ({
        id: grp._id,
        username: grp.name,
        avatar: grp.avatar,
        isGroup: true,
      })),
    ];

    res.json(formattedConversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get message history with a user or group
// @route   GET /api/messages/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  const targetId = req.params.id;
  const currentUserId = req.user._id;

  try {
    // Check if targetId is a Group Chat
    const isGroup = await GroupChat.exists({ _id: targetId });

    let messages;
    if (isGroup) {
      messages = await Message.find({ groupChat: targetId })
        .populate('sender', 'username avatar')
        .sort({ createdAt: 1 });
    } else {
      messages = await Message.find({
        $or: [
          { sender: currentUserId, recipient: targetId },
          { sender: targetId, recipient: currentUserId },
        ],
      })
        .populate('sender', 'username avatar')
        .sort({ createdAt: 1 });
    }

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
router.post('/', protect, async (req, res) => {
  const { recipientId, groupChatId, content, mediaUrl, voiceUrl } = req.body;

  if (!content && !mediaUrl && !voiceUrl) {
    return res.status(400).json({ message: 'Message content, media, or voice note is required' });
  }

  try {
    const message = await Message.create({
      sender: req.user._id,
      recipient: recipientId || undefined,
      groupChat: groupChatId || undefined,
      content,
      mediaFiles: mediaUrl ? [{ url: mediaUrl, type: 'image' }] : [],
      voiceNote: voiceUrl ? { url: voiceUrl, duration: 5 } : undefined,
    });

    const populated = await Message.findById(message._id).populate('sender', 'username avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a group chat
// @route   POST /api/messages/group
// @access  Private
router.post('/group', protect, async (req, res) => {
  const { name, memberIds } = req.body;

  if (!name || !memberIds || memberIds.length === 0) {
    return res.status(400).json({ message: 'Group name and member IDs are required' });
  }

  try {
    const group = await GroupChat.create({
      name,
      creator: req.user._id,
      members: [...new Set([...memberIds, req.user._id.toString()])],
    });

    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
