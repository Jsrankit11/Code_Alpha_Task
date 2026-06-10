import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Paperclip, Smile, Phone, Video } from 'lucide-react';

const Messages = () => {
  const [conversations, setConversations] = useState([
    { id: 1, username: 'john_doe', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop', lastMessage: 'Hey! How are you?', unread: 2 },
    { id: 2, username: 'jane_smith', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop', lastMessage: 'Check out this link!', unread: 0 },
    { id: 3, username: 'mike_wilson', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop', lastMessage: 'Thanks for everything', unread: 1 },
  ]);

  const [selectedConversation, setSelectedConversation] = useState(conversations[0]);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'john_doe', content: 'Hey! How are you?', timestamp: '10:30 AM' },
    { id: 2, sender: 'me', content: 'I\'m great! How about you?', timestamp: '10:31 AM' },
    { id: 3, sender: 'john_doe', content: 'All good! Wanna hangout?', timestamp: '10:32 AM' },
  ]);
  const [messageText, setMessageText] = useState('');

  const handleSendMessage = () => {
    if (messageText.trim()) {
      setMessages([...messages, { id: messages.length + 1, sender: 'me', content: messageText, timestamp: new Date().toLocaleTimeString() }]);
      setMessageText('');
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950">
      {/* Conversations List */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-800 overflow-y-auto bg-white dark:bg-slate-900">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold">Messages</h2>
        </div>

        {conversations.map((conv, index) => (
          <motion.div
            key={conv.id}
            whileHover={{ backgroundColor: 'rgba(99, 102, 241, 0.05)' }}
            onClick={() => setSelectedConversation(conv)}
            className={`p-4 border-b border-slate-200 dark:border-slate-800 cursor-pointer transition ${
              selectedConversation.id === conv.id ? 'bg-indigo-50 dark:bg-indigo-950' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <img src={conv.avatar} alt={conv.username} className="w-12 h-12 rounded-full" />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{conv.username}</p>
                <p className="text-sm text-slate-500 truncate">{conv.lastMessage}</p>
              </div>
              {conv.unread > 0 && (
                <span className="bg-indigo-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {conv.unread}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={selectedConversation.avatar} alt={selectedConversation.username} className="w-10 h-10 rounded-full" />
            <div>
              <p className="font-semibold">{selectedConversation.username}</p>
              <p className="text-xs text-slate-500">Active now</p>
            </div>
          </div>
          <div className="flex gap-2">
            <motion.button whileHover={{ scale: 1.1 }} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
              <Phone size={20} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
              <Video size={20} />
            </motion.button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.sender === 'me'
                    ? 'bg-indigo-500 text-white rounded-br-none'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-none'
                }`}
              >
                <p>{msg.content}</p>
                <p className="text-xs opacity-70 mt-1">{msg.timestamp}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-full px-4 py-2">
            <motion.button whileHover={{ scale: 1.1 }} className="text-indigo-500">
              <Paperclip size={20} />
            </motion.button>
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Message..."
              className="flex-1 bg-transparent outline-none dark:text-white"
            />
            <motion.button whileHover={{ scale: 1.1 }} className="text-indigo-500">
              <Smile size={20} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              onClick={handleSendMessage}
              className="text-indigo-500 hover:text-indigo-600"
            >
              <Send size={20} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
