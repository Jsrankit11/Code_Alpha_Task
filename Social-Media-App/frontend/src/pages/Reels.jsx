import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, Heart, MessageSquare, Share2, Plus, Sparkles, X, Music, Loader } from 'lucide-react';
import API from '../services/api';
import { toast } from 'react-hot-toast';

const Reels = () => {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [activeComments, setActiveComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [commentingLoading, setCommentingLoading] = useState(false);

  // Upload modal states
  const [showUpload, setShowUpload] = useState(false);
  const [videoFile, setVideoFile] = useState('');
  const [videoPreview, setVideoPreview] = useState('');
  const [caption, setCaption] = useState('');
  const [musicName, setMusicName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [aiCaptioning, setAiCaptioning] = useState(false);

  const containerRef = useRef(null);

  const fetchReels = async () => {
    try {
      const { data } = await API.get('/api/reels');
      setReels(data);
      setLoading(false);
    } catch (err) {
      console.error('Error loading reels:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const handleVideoIntersection = (entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting) {
        video.play().catch(() => {});
        setIsPlaying(true);
      } else {
        video.pause();
      }
    });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(handleVideoIntersection, {
      threshold: 0.8,
    });

    const videos = document.querySelectorAll('.reel-video');
    videos.forEach((vid) => observer.observe(vid));

    return () => {
      videos.forEach((vid) => observer.unobserve(vid));
    };
  }, [reels, currentIndex]);

  const handleLike = async (id, index) => {
    try {
      const { data } = await API.post(`/api/reels/${id}/like`);
      const updatedReels = [...reels];
      updatedReels[index].likes = data.likes;
      updatedReels[index].likeCount = data.likeCount;
      setReels(updatedReels);
    } catch (err) {
      console.error('Error toggling reel like:', err);
    }
  };

  const openComments = (reel) => {
    setActiveComments(reel.comments || []);
    setShowComments(reel._id);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentingLoading(true);

    try {
      const { data } = await API.post(`/api/reels/${showComments}/comments`, { text: commentText });
      const updatedReels = reels.map(r => {
        if (r._id === showComments) {
          const newComments = [...r.comments, data];
          setActiveComments(newComments);
          return { ...r, comments: newComments, commentCount: newComments.length };
        }
        return r;
      });
      setReels(updatedReels);
      setCommentText('');
      setCommentingLoading(false);
    } catch (err) {
      console.error('Error commenting on reel:', err);
      setCommentingLoading(false);
    }
  };

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoFile(reader.result); // Base64
        setVideoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateAICaption = async () => {
    setAiCaptioning(true);
    try {
      const { data } = await API.post('/api/ai/caption', { keyword: caption });
      setCaption(data.caption);
    } catch (err) {
      console.error('Error generating AI reel caption:', err);
    } finally {
      setAiCaptioning(false);
    }
  };

  const handleCreateReel = async (e) => {
    e.preventDefault();
    if (!videoFile) return;
    setUploading(true);

    try {
      const { data } = await API.post('/api/reels', {
        videoUrl: videoFile,
        caption,
        musicName,
      });
      setReels((prev) => [data, ...prev]);
      toast.success('Reel compiled successfully!');
      
      // Reset
      setVideoFile('');
      setVideoPreview('');
      setCaption('');
      setMusicName('');
      setShowUpload(false);
      setUploading(false);
    } catch (err) {
      toast.error('Failed to upload Reel');
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow bg-black flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-black relative flex items-center justify-center min-h-[calc(100vh-64px)] overflow-hidden">
      
      {/* Upload Trigger Floating Button */}
      <button
        onClick={() => setShowUpload(true)}
        className="absolute top-6 left-6 z-20 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase flex items-center gap-2 tracking-wider shadow-[0_0_15px_rgba(99,102,241,0.3)] transition"
      >
        <Plus size={16} />
        <span>Sync Reel</span>
      </button>

      {reels.length === 0 ? (
        <div className="text-center text-slate-500 max-w-sm p-8 italic">
          No vertical reels have been compiled. Click "Sync Reel" at the top to publish your first video.
        </div>
      ) : (
        /* Vertical Scroll Container */
        <div
          ref={containerRef}
          className="w-full max-w-[450px] h-[calc(100vh-64px)] overflow-y-scroll snap-y snap-mandatory scrollbar-none"
          onScroll={(e) => {
            const index = Math.round(e.target.scrollTop / e.target.clientHeight);
            if (index !== currentIndex && index >= 0 && index < reels.length) {
              setCurrentIndex(index);
              
              // Increment view
              API.post(`/api/reels/${reels[index]._id}/view`).catch(() => {});
            }
          }}
        >
          {reels.map((reel, index) => {
            const hasLiked = reel.likes?.includes(API.defaults.headers.common['Authorization']?.split(' ')[1] ? 'mock' : 'user'); // check logged-in status
            
            return (
              <div key={reel._id} className="w-full h-full snap-start relative bg-slate-950 flex items-center justify-center shrink-0">
                <video
                  src={reel.video.url}
                  className="reel-video w-full h-full object-cover cursor-pointer"
                  loop
                  muted={isMuted}
                  playsInline
                  onClick={(e) => {
                    const video = e.target;
                    if (video.paused) {
                      video.play();
                      setIsPlaying(true);
                    } else {
                      video.pause();
                      setIsPlaying(false);
                    }
                  }}
                />

                {/* Floating controls overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                {/* Status indicator on pause */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center text-white/50 pointer-events-none">
                    <Pause size={48} className="animate-ping" />
                  </div>
                )}

                {/* Side interactive buttons panel */}
                <div className="absolute right-4 bottom-28 flex flex-col gap-6 z-10">
                  {/* Like */}
                  <div className="text-center">
                    <motion.button
                      whileTap={{ scale: 0.8 }}
                      onClick={() => handleLike(reel._id, index)}
                      className={`p-3 rounded-full backdrop-blur-md transition ${
                        reel.likes?.length > 0 ? 'bg-red-500/20 text-red-500 border border-red-500/35' : 'bg-black/40 text-white hover:bg-black/60'
                      }`}
                    >
                      <Heart size={20} className={reel.likes?.length > 0 ? 'fill-current' : ''} />
                    </motion.button>
                    <p className="text-xs font-semibold text-white/80 mt-1">{reel.likeCount || 0}</p>
                  </div>

                  {/* Comment */}
                  <div className="text-center">
                    <button
                      onClick={() => openComments(reel)}
                      className="p-3 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition"
                    >
                      <MessageSquare size={20} />
                    </button>
                    <p className="text-xs font-semibold text-white/80 mt-1">{reel.commentCount || 0}</p>
                  </div>

                  {/* Audio Mute toggle */}
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-3 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition"
                  >
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  </button>
                </div>

                {/* Creator card Details footer */}
                <div className="absolute bottom-6 left-6 right-16 z-10 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={reel.author.avatar}
                      alt={reel.author.username}
                      className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500"
                    />
                    <div>
                      <p className="font-bold text-white flex items-center gap-1">
                        <span>@{reel.author.username}</span>
                        {reel.author.isVerified && <span className="text-[10px]">🛡️</span>}
                      </p>
                      <div className="flex items-center gap-1.5 text-xxs text-slate-400">
                        <Music size={10} className="text-indigo-400 animate-spin-slow" />
                        <span>{reel.music?.name}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed max-w-[90%]">{reel.caption}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload compiler overlay modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>📹</span>
                <span>Compile New Reel Channel</span>
              </h3>
              <button onClick={() => setShowUpload(false)} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateReel} className="space-y-4">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-2">Vertical Video MP4</label>
                {videoPreview ? (
                  <div className="relative aspect-[9/16] max-h-48 bg-black rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                    <video src={videoPreview} className="w-full h-full object-cover" controls muted />
                    <button
                      type="button"
                      onClick={() => { setVideoFile(''); setVideoPreview(''); }}
                      className="absolute top-2 right-2 bg-black/60 p-1 rounded-full text-white text-xs hover:bg-black"
                    >
                      &times;
                    </button>
                  </div>
                ) : (
                  <label className="w-full h-32 border-2 border-dashed border-slate-800 hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center cursor-pointer transition bg-slate-950/20">
                    <span className="text-xxs text-slate-400 font-semibold">Click to select vertical MP4 video</span>
                    <input type="file" accept="video/mp4" onChange={handleVideoSelect} className="hidden" />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Caption</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Describe your Reel..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 pr-10 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={aiCaptioning}
                    onClick={handleGenerateAICaption}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-purple-400 hover:text-purple-300 transition"
                  >
                    <Sparkles size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Audio Audio Track Title</label>
                <input
                  type="text"
                  placeholder="Trending Track or Original Audio..."
                  value={musicName}
                  onChange={(e) => setMusicName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !videoFile}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs uppercase transition shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                >
                  {uploading ? <Loader className="animate-spin mx-auto h-4 w-4" /> : 'Publish Reel'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Comments Sidebar/Overlay Panel */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900 border-t border-slate-800 rounded-t-3xl max-h-[50vh] overflow-hidden flex flex-col justify-between"
          >
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                <span>💬</span>
                <span>Node Grid Discussion ({activeComments.length})</span>
              </h4>
              <button onClick={() => setShowComments(false)} className="text-slate-400 hover:text-white font-bold text-lg">&times;</button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {activeComments.length === 0 ? (
                <p className="text-slate-550 text-xs italic text-center py-6">Discussion thread is empty. Be the first to reply!</p>
              ) : (
                activeComments.map((comment, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs">
                    <img src={comment.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&auto=format&fit=crop&q=60'} alt="User" className="w-6 h-6 rounded-full object-cover" />
                    <div>
                      <span className="font-bold text-white">@{comment.username}</span>{' '}
                      <span className="text-slate-300 leading-relaxed">{comment.text}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleCommentSubmit} className="p-4 border-t border-slate-800 bg-slate-950/30 flex gap-2 items-center">
              <input
                type="text"
                placeholder="Post reply..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2 px-4 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={commentingLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-2 transition"
              >
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Reels;
