import React, { useEffect, useState, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { Image, Send, Loader } from 'lucide-react';

const Feed = () => {
  const { userInfo } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Post composer states
  const [caption, setCaption] = useState('');
  const [image, setImage] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [posting, setPosting] = useState(false);

  const fetchFeed = async () => {
    try {
      const { data } = await API.get('/api/posts');
      setPosts(data);
      setLoading(false);
    } catch (err) {
      setError('Error loading feed posts.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeed();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result); // Base64 string
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!caption.trim() && !image) return;
    setPosting(true);

    try {
      const { data } = await API.post('/api/posts', { caption, image });
      setPosts((prev) => [data, ...prev]);
      setCaption('');
      setImage('');
      setImagePreview('');
      setPosting(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create post');
      setPosting(false);
    }
  };

  const handleDeletePost = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await API.delete(`/api/posts/${id}`);
        setPosts((prev) => prev.filter((p) => p._id !== id));
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete post');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen flex-1 py-8 px-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Post Composer Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="flex space-x-3">
              <img
                src={userInfo.avatar}
                alt={userInfo.username}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-100"
              />
              <textarea
                rows="2"
                placeholder="What is on your mind?"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full border-none resize-none focus:ring-0 focus:outline-none text-sm placeholder-slate-400 py-1"
              ></textarea>
            </div>

            {imagePreview && (
              <div className="relative rounded-lg overflow-hidden border border-slate-100 max-h-60 bg-slate-100">
                <img src={imagePreview} alt="Upload Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setImage('');
                    setImagePreview('');
                  }}
                  className="absolute top-2 right-2 bg-slate-900/60 text-white rounded-full p-1 text-xs hover:bg-slate-900"
                >
                  &times;
                </button>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <label className="flex items-center space-x-1.5 text-slate-500 hover:text-purple-600 cursor-pointer text-xs font-semibold">
                <Image className="h-4.5 w-4.5" />
                <span>Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                disabled={posting || (!caption.trim() && !image)}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold uppercase tracking-wider py-1.5 px-4 rounded-lg text-xxs flex items-center space-x-1.5 disabled:opacity-50"
              >
                {posting ? (
                  <Loader className="animate-spin h-3.5 w-3.5" />
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Post Feed list */}
        {posts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 shadow-sm text-sm">
            No posts to show. Search other users to follow them or share your own thoughts first!
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Feed;
