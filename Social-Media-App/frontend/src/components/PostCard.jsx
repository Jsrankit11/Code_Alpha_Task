import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { Heart, MessageCircle, Bookmark, Trash2, Send, ChevronLeft, ChevronRight, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

const PostCard = ({ post, onDelete }) => {
  const { userInfo } = useContext(AuthContext);
  const [likes, setLikes] = useState(post.likes || []);
  const [comments, setComments] = useState(post.comments || []);
  const [saves, setSaves] = useState(post.saves || []);
  const [poll, setPoll] = useState(post.poll || null);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);

  const isLiked = userInfo ? likes.includes(userInfo._id) : false;
  const isSaved = userInfo ? saves.includes(userInfo._id) : false;

  const handleLike = async () => {
    try {
      const { data } = await API.post(`/api/posts/${post._id}/like`);
      setLikes(data.likes);
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  const handleSave = async () => {
    try {
      const { data } = await API.post(`/api/posts/${post._id}/save`);
      if (userInfo) {
        if (data.saved) {
          setSaves((prev) => [...prev, userInfo._id]);
        } else {
          setSaves((prev) => prev.filter((id) => id !== userInfo._id));
        }
      }
    } catch (err) {
      console.error('Error saving post:', err);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);

    try {
      const { data } = await API.post(`/api/posts/${post._id}/comments`, { text: commentText });
      setComments((prev) => [...prev, data]);
      setCommentText('');
      setCommentLoading(false);
    } catch (err) {
      console.error('Error adding comment:', err);
      setCommentLoading(false);
    }
  };

  const handleCommentDelete = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await API.delete(`/api/posts/${post._id}/comments/${commentId}`);
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      } catch (err) {
        console.error('Error deleting comment:', err);
      }
    }
  };

  const handleVote = async (optionIndex) => {
    try {
      const { data } = await API.post(`/api/posts/${post._id}/vote`, { optionIndex });
      setPoll(data);
    } catch (err) {
      console.error('Error casting vote:', err);
    }
  };

  // Carousel helpers
  const mediaList = [];
  if (post.image) mediaList.push(post.image);
  if (post.images && post.images.length > 0) {
    post.images.forEach(img => {
      if (img && !mediaList.includes(img)) mediaList.push(img);
    });
  }

  const prevSlide = (e) => {
    e.stopPropagation();
    setCarouselIndex((prev) => (prev === 0 ? mediaList.length - 1 : prev - 1));
  };

  const nextSlide = (e) => {
    e.stopPropagation();
    setCarouselIndex((prev) => (prev === mediaList.length - 1 ? 0 : prev + 1));
  };

  // Poll percentage calculator
  const totalVotes = poll ? poll.options.reduce((sum, opt) => sum + (opt.votes ? opt.votes.length : 0), 0) : 0;
  const userHasVoted = poll && userInfo ? poll.options.some(opt => opt.votes && opt.votes.includes(userInfo._id)) : false;

  const renderCaption = (text) => {
    if (!text) return '';
    return text.split(' ').map((word, i) => {
      if (word.startsWith('#')) {
        return <span key={i} className="text-indigo-400 font-semibold hover:underline cursor-pointer">{word} </span>;
      }
      if (word.startsWith('@')) {
        return <span key={i} className="text-purple-400 font-semibold hover:underline cursor-pointer">{word} </span>;
      }
      return word + ' ';
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl hover:shadow-indigo-500/5 transition duration-300">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <Link to={`/profile/${post.user._id}`} className="flex items-center space-x-3 group">
          <img
            src={post.user.avatar}
            alt={post.user.username}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/30"
          />
          <div>
            <div className="font-bold text-sm text-white group-hover:text-indigo-400 transition flex items-center gap-1.5">
              <span>{post.user.username}</span>
              {post.user.isVerified && (
                <span className="text-xs" title="Verified Creator">🛡️</span>
              )}
            </div>
            <div className="text-xxs text-slate-500">
              {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </div>
        </Link>

        {userInfo && userInfo._id === post.user._id && (
          <button onClick={() => onDelete(post._id)} className="text-slate-500 hover:text-red-400 transition">
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {/* Media Carousel */}
      {mediaList.length > 0 && (
        <div className="relative pt-[75%] bg-slate-950 overflow-hidden group/carousel">
          <img
            src={mediaList[carouselIndex]}
            alt="Post content"
            className="absolute inset-0 w-full h-full object-cover"
          />
          
          {mediaList.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/85 text-white p-1.5 rounded-full backdrop-blur transition opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/85 text-white p-1.5 rounded-full backdrop-blur transition opacity-0 group-hover/carousel:opacity-100"
              >
                <ChevronRight size={18} />
              </button>
              <div className="absolute bottom-3 right-3 bg-black/70 px-2 py-0.5 rounded text-[10px] font-semibold text-white tracking-widest">
                {carouselIndex + 1}/{mediaList.length}
              </div>
            </>
          )}
        </div>
      )}

      {/* Content details */}
      <div className="p-4 space-y-4">
        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{renderCaption(post.caption)}</p>

        {/* Poll Widget */}
        {poll && (
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
              <BarChart2 size={14} className="text-indigo-400" />
              <span>{poll.question}</span>
            </div>
            
            <div className="space-y-2.5">
              {poll.options.map((opt, idx) => {
                const optVotes = opt.votes ? opt.votes.length : 0;
                const percentage = totalVotes > 0 ? Math.round((optVotes / totalVotes) * 100) : 0;
                const votedForThis = opt.votes && userInfo && opt.votes.includes(userInfo._id);

                return (
                  <button
                    key={opt._id || idx}
                    disabled={userHasVoted}
                    onClick={() => handleVote(idx)}
                    className="w-full text-left relative overflow-hidden rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 py-2.5 px-4 text-xs font-medium text-white transition flex justify-between items-center group disabled:cursor-default"
                  >
                    {/* Animated Vote background progress bar */}
                    {userHasVoted && (
                      <motion.div
                        className="absolute left-0 top-0 bottom-0 bg-indigo-500/10 z-0"
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <span>{opt.text}</span>
                      {votedForThis && <span className="text-[10px] text-indigo-400">✓</span>}
                    </span>
                    {userHasVoted && <span className="relative z-10 font-bold text-slate-400">{percentage}%</span>}
                  </button>
                );
              })}
            </div>
            <div className="text-[10px] text-slate-500 flex justify-between">
              <span>{totalVotes} total votes</span>
              {userHasVoted && <span className="text-indigo-400/80">Voting complete</span>}
            </div>
          </div>
        )}

        {/* Actions bar */}
        <div className="flex items-center justify-between text-slate-400 text-xs border-t border-slate-800/80 pt-3.5">
          <div className="flex items-center space-x-6">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-1.5 focus:outline-none transition ${
                isLiked ? 'text-red-500' : 'hover:text-red-400'
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
              <span className="font-bold">{likes.length}</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1.5 hover:text-indigo-400 focus:outline-none transition"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="font-bold">{comments.length}</span>
            </button>
          </div>

          <button
            onClick={handleSave}
            className={`flex items-center space-x-1.5 focus:outline-none transition ${
              isSaved ? 'text-indigo-400' : 'hover:text-indigo-400'
            }`}
          >
            <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="bg-slate-950/50 border-t border-slate-800/80 p-4 space-y-4">
          {comments.length > 0 && (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment._id} className="flex items-start justify-between text-xs gap-3">
                  <div className="flex items-start space-x-2">
                    <img
                      src={comment.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&auto=format&fit=crop&q=60'}
                      alt={comment.username}
                      className="w-6 h-6 rounded-full object-cover mt-0.5"
                    />
                    <div>
                      <span className="font-bold text-white">{comment.username}</span>{' '}
                      <span className="text-slate-300 leading-relaxed">{comment.text}</span>
                    </div>
                  </div>

                  {userInfo && (userInfo._id === comment.user || userInfo._id === post.user._id) && (
                    <button
                      onClick={() => handleCommentDelete(comment._id)}
                      className="text-slate-500 hover:text-red-400 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* New Comment submission */}
          <form onSubmit={handleCommentSubmit} className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Add to grid discussion..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 text-white rounded-xl py-2 px-4 text-xs focus:outline-none focus:border-indigo-500/80"
            />
            <button
              type="submit"
              disabled={commentLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-2 flex items-center justify-center transition disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PostCard;
