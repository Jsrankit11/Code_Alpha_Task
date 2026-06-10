import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { Heart, MessageCircle, Trash2, Send } from 'lucide-react';

const PostCard = ({ post, onDelete }) => {
  const { userInfo } = useContext(AuthContext);
  const [likes, setLikes] = useState(post.likes || []);
  const [comments, setComments] = useState(post.comments || []);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  const isLiked = userInfo ? likes.includes(userInfo._id) : false;

  const handleLike = async () => {
    try {
      const { data } = await API.post(`/api/posts/${post._id}/like`);
      setLikes(data.likes);
    } catch (err) {
      console.error('Error liking post:', err);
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

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      {/* Header: User Profile */}
      <div className="p-4 flex items-center justify-between">
        <Link to={`/profile/${post.user._id}`} className="flex items-center space-x-3 group">
          <img
            src={post.user.avatar}
            alt={post.user.username}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-100"
          />
          <div>
            <div className="font-semibold text-sm text-slate-800 group-hover:text-purple-600">
              {post.user.username}
            </div>
            <div className="text-xxs text-slate-400">
              {new Date(post.createdAt).toLocaleDateString()}
            </div>
          </div>
        </Link>

        {userInfo && userInfo._id === post.user._id && (
          <button onClick={() => onDelete(post._id)} className="text-slate-400 hover:text-red-500">
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {/* Post Image */}
      {post.image && (
        <div className="relative pt-[70%] bg-slate-100 overflow-hidden">
          <img
            src={post.image}
            alt="Post content"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
      )}

      {/* Post Actions: Likes and Comments counts */}
      <div className="p-4">
        <p className="text-sm text-slate-700 mb-4">{post.caption}</p>

        <div className="flex items-center space-x-6 text-slate-500 text-sm border-t border-slate-100 pt-3.5">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1.5 focus:outline-none transition-colors ${
              isLiked ? 'text-red-500' : 'hover:text-red-500'
            }`}
          >
            <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
            <span className="font-semibold">{likes.length}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-1.5 hover:text-purple-600 focus:outline-none transition-colors"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="font-semibold">{comments.length}</span>
          </button>
        </div>
      </div>

      {/* Comments Drawer */}
      {showComments && (
        <div className="bg-slate-50 border-t border-slate-150 p-4 space-y-4">
          {comments.length > 0 && (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment._id} className="flex items-start justify-between text-xs gap-3">
                  <div className="flex items-start space-x-2">
                    <img
                      src={comment.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50&auto=format&fit=crop&q=60'}
                      alt={comment.username}
                      className="w-5.5 h-5.5 rounded-full object-cover mt-0.5"
                    />
                    <div>
                      <span className="font-bold text-slate-800">{comment.username}</span>{' '}
                      <span className="text-slate-600 leading-relaxed">{comment.text}</span>
                    </div>
                  </div>

                  {userInfo && (userInfo._id === comment.user || userInfo._id === post.user._id) && (
                    <button
                      onClick={() => handleCommentDelete(comment._id)}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Comment input form */}
          <form onSubmit={handleCommentSubmit} className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-md py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-purple-400"
            />
            <button
              type="submit"
              disabled={commentLoading}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-md p-1.5 flex items-center justify-center"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default PostCard;
