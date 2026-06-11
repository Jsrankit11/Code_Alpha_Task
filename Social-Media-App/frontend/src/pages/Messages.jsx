import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Smile, Phone, Video, Users, Mic, CheckCircle, Volume2, UserPlus, X, Loader } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import API from '../services/api';
import { toast } from 'react-hot-toast';

const Messages = () => {
  const { userInfo } = useContext(AuthContext);
  const socket = useSocket();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);

  // Group creation states
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);

  // Attachment states
  const [attachment, setAttachment] = useState('');
  const [attachmentPreview, setAttachmentPreview] = useState('');
  const [voiceFile, setVoiceFile] = useState(null);

  // Typing states
  const [isTyping, setIsTyping] = useState(false);
  const [activeTypers, setActiveTypers] = useState({});

  const messagesEndRef = useRef(null);

  const fetchConversations = async () => {
    try {
      const { data } = await API.get('/api/messages/conversations');
      setConversations(data);
      if (data.length > 0 && !selectedConversation) {
        handleSelectConversation(data[0]);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching conversations:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleSelectConversation = async (conv) => {
    setSelectedConversation(conv);
    try {
      const { data } = await API.get(`/api/messages/${conv.id}`);
      setMessages(data);
      
      // Clear unreads
      const updated = conversations.map(c => c.id === conv.id ? { ...c, unread: 0 } : c);
      setConversations(updated);

      // Trigger read receipt on socket
      if (socket && data.length > 0) {
        socket.emit('markRead', {
          messageIds: data.map(m => m._id),
          senderId: userInfo._id,
          receiverId: conv.isGroup ? null : conv.id
        });
      }
    } catch (err) {
      console.error('Error loading message history:', err);
    }
  };

  // Socket triggers
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (data) => {
      // Append if it's from the currently selected conversation
      const isFromActive = selectedConversation && 
        (data.chatRoomId === selectedConversation.id || 
         (!data.isGroup && data.sender === selectedConversation.id));
      
      if (isFromActive) {
        setMessages((prev) => [...prev, data]);
        
        // Mark read
        socket.emit('markRead', {
          messageIds: [data._id],
          senderId: userInfo._id,
          receiverId: data.isGroup ? null : data.sender
        });
      } else {
        // Increment unread count or add new conv
        const exists = conversations.some(c => c.id === data.sender);
        if (exists) {
          setConversations(prev => prev.map(c => 
            c.id === data.sender ? { ...c, lastMessage: data.content, unread: (c.unread || 0) + 1 } : c
          ));
        } else {
          fetchConversations();
        }
      }
    };

    const handleTypingStatus = (data) => {
      const { senderId, isTyping: typingState } = data;
      setActiveTypers((prev) => ({
        ...prev,
        [senderId]: typingState,
      }));
    };

    socket.on('receiveMessage', handleReceiveMessage);
    socket.on('typingStatus', handleTypingStatus);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('typingStatus', handleTypingStatus);
    };
  }, [socket, selectedConversation, conversations]);

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTypers]);

  const handleInputChange = (e) => {
    setMessageText(e.target.value);
    
    // Emit typing status
    if (socket && selectedConversation) {
      socket.emit('typing', {
        senderId: userInfo._id,
        receiverId: selectedConversation.isGroup ? null : selectedConversation.id,
        chatRoomId: selectedConversation.isGroup ? selectedConversation.id : null,
        isTyping: e.target.value.trim().length > 0,
        isGroup: selectedConversation.isGroup,
      });
    }
  };

  const handleFileAttach = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment(reader.result);
        setAttachmentPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendVoice = () => {
    // Mock sending voice message duration
    setVoiceFile('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
    toast.success('Audio message recorded! Ready to dispatch.');
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() && !attachment && !voiceFile) return;

    try {
      const payload = {
        recipientId: selectedConversation.isGroup ? undefined : selectedConversation.id,
        groupChatId: selectedConversation.isGroup ? selectedConversation.id : undefined,
        content: messageText,
        mediaUrl: attachment,
        voiceUrl: voiceFile,
      };

      const { data } = await API.post('/api/messages', payload);
      
      // Append to local state immediately
      setMessages((prev) => [...prev, data]);

      // Emit event over sockets for live relaying
      if (socket && selectedConversation) {
        socket.emit('sendMessage', {
          messageId: data._id,
          senderId: userInfo._id,
          receiverId: selectedConversation.isGroup ? null : selectedConversation.id,
          content: messageText,
          mediaUrl: attachment,
          voiceUrl: voiceFile,
          isGroup: selectedConversation.isGroup,
          chatRoomId: selectedConversation.isGroup ? selectedConversation.id : null,
        });
      }

      // Reset fields
      setMessageText('');
      setAttachment('');
      setAttachmentPreview('');
      setVoiceFile(null);

      // Stop typing emitter
      if (socket && selectedConversation) {
        socket.emit('typing', {
          senderId: userInfo._id,
          receiverId: selectedConversation.isGroup ? null : selectedConversation.id,
          chatRoomId: selectedConversation.isGroup ? selectedConversation.id : null,
          isTyping: false,
          isGroup: selectedConversation.isGroup,
        });
      }
    } catch (err) {
      toast.error('Sync error, failed to transmit message');
    }
  };

  // Group creation trigger
  const openCreateGroupModal = async () => {
    setShowCreateGroup(true);
    try {
      const { data } = await API.get('/api/users/search?query=');
      setAvailableUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateGroupSubmit = async (e) => {
    e.preventDefault();
    if (!groupName.trim() || selectedUserIds.length === 0) return;

    try {
      const { data } = await API.post('/api/messages/group', {
        name: groupName,
        memberIds: selectedUserIds,
      });

      toast.success(`Group "${groupName}" initialized on grid!`);
      setShowCreateGroup(false);
      setGroupName('');
      setSelectedUserIds([]);
      fetchConversations();
    } catch (err) {
      toast.error('Failed to create groupchat thread');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  const userTyping = selectedConversation && activeTypers[selectedConversation.id];

  return (
    <div className="flex h-[calc(100vh-64px)] bg-slate-950 text-white relative">
      
      {/* Conversations Panel */}
      <div className="w-80 border-r border-slate-900 flex flex-col justify-between bg-slate-950 shrink-0">
        <div>
          <div className="p-4 border-b border-slate-900 flex justify-between items-center bg-slate-900/40">
            <h2 className="text-xl font-bold tracking-wider text-indigo-400">THREADS</h2>
            
            {/* Create Group Button */}
            <button
              onClick={openCreateGroupModal}
              className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-400 transition"
              title="Create Groupchat thread"
            >
              <UserPlus size={16} />
            </button>
          </div>

          <div className="overflow-y-auto max-h-[calc(100vh-140px)]">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => handleSelectConversation(conv)}
                className={`p-4 border-b border-slate-900 cursor-pointer flex items-center justify-between transition ${
                  selectedConversation?.id === conv.id ? 'bg-indigo-500/10 border-l-4 border-l-indigo-500' : 'hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img src={conv.avatar} alt={conv.username} className="w-11 h-11 rounded-xl object-cover" />
                    {!conv.isGroup && conv.isOnline && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full ring-2 ring-slate-950 animate-pulse" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{conv.username}</p>
                    <p className="text-xxs text-slate-500 truncate max-w-[150px]">
                      {conv.isGroup ? 'Group Conversation' : 'Direct Message'}
                    </p>
                  </div>
                </div>

                {conv.unread > 0 && (
                  <span className="bg-indigo-500 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {conv.unread}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Message window */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col justify-between bg-slate-900/40">
          {/* Header */}
          <div className="p-4 border-b border-slate-900 flex justify-between items-center bg-slate-950/20">
            <div className="flex items-center gap-3">
              <img src={selectedConversation.avatar} alt="Active user" className="w-10 h-10 rounded-xl object-cover" />
              <div>
                <p className="font-bold text-sm text-white">{selectedConversation.username}</p>
                <p className="text-xxs text-slate-500">
                  {selectedConversation.isGroup 
                    ? 'Multipoint Nexus' 
                    : selectedConversation.isOnline ? 'Direct link connected' : 'Offline link'}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button className="p-2 bg-slate-900 border border-slate-800 hover:text-indigo-400 rounded-xl transition">
                <Phone size={16} />
              </button>
              <button className="p-2 bg-slate-900 border border-slate-800 hover:text-indigo-400 rounded-xl transition">
                <Video size={16} />
              </button>
            </div>
          </div>

          {/* Messages Feed area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isOwn = msg.sender._id ? msg.sender._id === userInfo._id : msg.sender === userInfo._id;
              
              return (
                <div key={msg._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs space-y-1 ${isOwn ? 'text-right' : 'text-left'}`}>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        isOwn
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-br-none shadow-[0_0_10px_rgba(99,102,241,0.1)]'
                          : 'bg-slate-800/80 border border-slate-700/45 text-white rounded-bl-none'
                      }`}
                    >
                      {/* Media image */}
                      {msg.mediaFiles && msg.mediaFiles.length > 0 && (
                        <img src={msg.mediaFiles[0].url} alt="Attachment" className="rounded-lg mb-2 max-h-40 object-cover" />
                      )}

                      {/* Voice Note */}
                      {msg.voiceNote?.url && (
                        <div className="flex items-center gap-2 py-1.5 text-indigo-300 font-mono text-[10px]">
                          <Volume2 size={14} className="animate-bounce" />
                          <audio src={msg.voiceNote.url} controls className="w-36 h-6 outline-none" />
                        </div>
                      )}

                      <p>{msg.content}</p>
                    </div>
                    <span className="text-[9px] text-slate-500 block px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Typing status label */}
            {userTyping && (
              <div className="text-xxs text-slate-500 italic pl-1 flex items-center gap-1.5 animate-pulse">
                <span>⚡</span>
                <span>@{selectedConversation.username} is translating...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form Composer input */}
          <div className="p-4 border-t border-slate-900 bg-slate-950/20">
            {attachmentPreview && (
              <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-800 mb-3 bg-slate-950">
                <img src={attachmentPreview} alt="Upload preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setAttachment(''); setAttachmentPreview(''); }}
                  className="absolute top-1 right-1 bg-black/60 p-0.5 rounded-full text-white text-xxs"
                >
                  &times;
                </button>
              </div>
            )}

            <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2">
              <label className="text-slate-400 hover:text-indigo-400 cursor-pointer">
                <Paperclip size={18} />
                <input type="file" accept="image/*" onChange={handleFileAttach} className="hidden" />
              </label>

              <input
                type="text"
                value={messageText}
                onChange={handleInputChange}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Secure grid transmission..."
                className="flex-1 bg-transparent border-none outline-none text-xs text-white py-1 focus:ring-0"
              />

              <button
                type="button"
                onClick={handleSendVoice}
                className={`text-slate-400 hover:text-indigo-400 transition ${voiceFile ? 'text-indigo-400' : ''}`}
                title="Attach Voice Note"
              >
                <Mic size={18} />
              </button>

              <button
                onClick={handleSendMessage}
                disabled={!messageText.trim() && !attachment && !voiceFile}
                className="text-indigo-500 hover:text-indigo-400 transition disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center items-center text-slate-500 italic text-sm">
          Select or initialize a thread to establish transmission
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="font-bold text-white flex items-center gap-2 text-sm">
                <Users size={18} className="text-indigo-400" />
                <span>Initialize Group Thread</span>
              </h3>
              <button onClick={() => setShowCreateGroup(false)} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateGroupSubmit} className="space-y-4">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Group Thread Name</label>
                <input
                  type="text"
                  placeholder="e.g. CodeAlpha Hackers..."
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-2">Members Selection</label>
                <div className="max-h-32 overflow-y-auto space-y-2 border border-slate-850 p-2.5 rounded-xl bg-slate-950">
                  {availableUsers.map((user) => {
                    const isSelected = selectedUserIds.includes(user._id);
                    return (
                      <div
                        key={user._id}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedUserIds(prev => prev.filter(id => id !== user._id));
                          } else {
                            setSelectedUserIds(prev => [...prev, user._id]);
                          }
                        }}
                        className={`p-2 rounded-lg cursor-pointer flex justify-between items-center border transition ${
                          isSelected ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300' : 'bg-slate-900/50 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="text-xs">@{user.username}</span>
                        {isSelected && <CheckCircle size={14} className="text-indigo-400" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateGroup(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!groupName.trim() || selectedUserIds.length === 0}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs uppercase transition shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                >
                  Initialize
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Messages;
