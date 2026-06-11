import React, { useEffect, useState, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import PhotoEditor from '../components/PhotoEditor';
import { Image, Send, Loader, Sparkles, HelpCircle, BarChart2, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Feed = () => {
  const { userInfo } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Post composer states
  const [caption, setCaption] = useState('');
  const [images, setImages] = useState([]); // Array of base64 images
  const [imagePreviews, setImagePreviews] = useState([]);
  const [posting, setPosting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Photo Editor states
  const [selectedEditorImage, setSelectedEditorImage] = useState(null);
  const [editorIndex, setEditorIndex] = useState(null);

  // Poll states
  const [showPollComposer, setShowPollComposer] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  // Story Viewer Modal
  const [activeStoryGroup, setActiveStoryGroup] = useState(null);

  const fetchFeedData = async () => {
    try {
      const postsRes = await API.get('/api/posts');
      setPosts(postsRes.data);

      const storiesRes = await API.get('/api/stories');
      setStories(storiesRes.data);
      
      setLoading(false);
    } catch (err) {
      setError('Error loading grid data.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedData();
  }, []);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Open Editor for the first image or add to queue
        setSelectedEditorImage(reader.result);
        setEditorIndex(images.length);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleEditorSave = (editedBase64) => {
    setImages((prev) => [...prev, editedBase64]);
    setImagePreviews((prev) => [...prev, editedBase64]);
    setSelectedEditorImage(null);
  };

  const handleGenerateAICaption = async () => {
    setAiLoading(true);
    try {
      const { data } = await API.post('/api/ai/caption', { keyword: caption });
      setCaption(data.caption);
    } catch (err) {
      console.error('Error generating AI caption:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!caption.trim() && images.length === 0 && !pollQuestion.trim()) return;
    setPosting(true);

    try {
      const postPayload = {
        caption,
        image: images[0] || '', // primary image
        images: images,       // carousel array
      };

      if (showPollComposer && pollQuestion.trim()) {
        postPayload.pollQuestion = pollQuestion;
        postPayload.pollOptions = pollOptions.filter(opt => opt.trim() !== '');
      }

      const { data } = await API.post('/api/posts', postPayload);
      setPosts((prev) => [data, ...prev]);
      
      // Reset composer
      setCaption('');
      setImages([]);
      setImagePreviews([]);
      setShowPollComposer(false);
      setPollQuestion('');
      setPollOptions(['', '']);
      setPosting(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to sync post with grid');
      setPosting(false);
    }
  };

  const handleDeletePost = async (id) => {
    if (window.confirm('Erase this record from the node?')) {
      try {
        await API.delete(`/api/posts/${id}`);
        setPosts((prev) => prev.filter((p) => p._id !== id));
      } catch (err) {
        alert(err.response?.data?.message || 'Deletion unsuccessful');
      }
    }
  };

  // Group stories by author for display
  const storiesByAuthor = stories.reduce((acc, story) => {
    const authorId = story.author._id;
    if (!acc[authorId]) {
      acc[authorId] = {
        author: story.author,
        items: [],
      };
    }
    acc[authorId].items.push(story);
    return acc;
  }, {});

  const groupedStories = Object.values(storiesByAuthor);

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen flex-1 py-8 px-4 text-white relative">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Horizontal Stories bar */}
        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 overflow-x-auto shadow-xl">
          {/* Create Story trigger */}
          <Link to="/stories" className="flex flex-col items-center gap-1.5 min-w-[70px] cursor-pointer shrink-0">
            <div className="w-14 h-14 rounded-full border border-dashed border-indigo-500/50 flex items-center justify-center bg-indigo-500/5 hover:bg-indigo-500/10 transition">
              <Plus size={20} className="text-indigo-400" />
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Add Story</span>
          </Link>

          {groupedStories.length === 0 ? (
            <div className="text-xxs text-slate-500 italic flex items-center justify-center h-14 pl-4">
              No active stories on the grid
            </div>
          ) : (
            groupedStories.map((group) => (
              <div
                key={group.author._id}
                onClick={() => setActiveStoryGroup(group)}
                className="flex flex-col items-center gap-1.5 min-w-[70px] cursor-pointer shrink-0"
              >
                <div className="w-14 h-14 rounded-full p-0.5 ring-2 ring-indigo-500 animate-pulse-glow">
                  <img
                    src={group.author.avatar}
                    alt={group.author.username}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <span className="text-[10px] text-slate-300 font-semibold truncate max-w-[65px]">{group.author.username}</span>
              </div>
            ))
          )}
        </div>

        {/* Post Composer card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="flex space-x-3.5">
              <img
                src={userInfo.avatar}
                alt={userInfo.username}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/20"
              />
              <div className="flex-1 space-y-3">
                <textarea
                  rows="2"
                  placeholder="Share a digital footprint..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full border-none bg-transparent resize-none focus:ring-0 focus:outline-none text-sm placeholder-slate-500 py-1 text-white"
                ></textarea>

                {/* Previews Grid */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950 aspect-square">
                        <img src={preview} alt="Upload Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            setImages((prev) => prev.filter((_, idx) => idx !== index));
                            setImagePreviews((prev) => prev.filter((_, idx) => idx !== index));
                          }}
                          className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 text-xxs hover:bg-black"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Poll Creator widget */}
                {showPollComposer && (
                  <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-3">
                    <input
                      type="text"
                      placeholder="Ask the grid..."
                      value={pollQuestion}
                      onChange={(e) => setPollQuestion(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                    
                    <div className="space-y-2">
                      {pollOptions.map((opt, idx) => (
                        <input
                          key={idx}
                          type="text"
                          placeholder={`Option ${idx + 1}`}
                          value={opt}
                          onChange={(e) => {
                            const newOptions = [...pollOptions];
                            newOptions[idx] = e.target.value;
                            setPollOptions(newOptions);
                          }}
                          className="w-full bg-slate-900 border border-slate-850 rounded-lg py-1.5 px-3 text-xxs text-white focus:outline-none focus:border-indigo-500"
                        />
                      ))}
                    </div>

                    {pollOptions.length < 5 && (
                      <button
                        type="button"
                        onClick={handleAddPollOption}
                        className="text-xxs text-indigo-400 font-semibold hover:text-indigo-300 transition"
                      >
                        + Add option choice
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions bar */}
            <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
              <div className="flex gap-4 items-center">
                <label className="flex items-center space-x-1.5 text-slate-400 hover:text-indigo-400 cursor-pointer text-xs font-semibold">
                  <Image className="h-4.5 w-4.5" />
                  <span>Photo Editor</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowPollComposer(!showPollComposer)}
                  className={`flex items-center space-x-1.5 text-xs font-semibold transition ${
                    showPollComposer ? 'text-indigo-400' : 'text-slate-400 hover:text-indigo-400'
                  }`}
                >
                  <BarChart2 className="h-4.5 w-4.5" />
                  <span>Create Poll</span>
                </button>

                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleGenerateAICaption}
                  className="flex items-center space-x-1.5 text-slate-450 hover:text-purple-400 text-xs font-semibold disabled:opacity-50"
                  title="Generate AI Caption"
                >
                  <Sparkles className="h-4.5 w-4.5 text-purple-400" />
                  <span>AI Assist</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={posting || (caption.trim() === '' && images.length === 0 && !pollQuestion.trim())}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider py-1.5 px-4 rounded-xl text-[10px] flex items-center space-x-1.5 disabled:opacity-50 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
              >
                {posting ? (
                  <Loader className="animate-spin h-3.5 w-3.5" />
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Upload</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Feed list */}
        {posts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-sm italic">
            All nodes are quiet. Write a new post or search other profiles to populate your dashboard feed.
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
            ))}
          </div>
        )}
      </div>

      {/* Photo Editor Overlay */}
      {selectedEditorImage && (
        <PhotoEditor
          imageSrc={selectedEditorImage}
          onSave={handleEditorSave}
          onCancel={() => setSelectedEditorImage(null)}
        />
      )}

      {/* Stories Viewer Overlay modal */}
      {activeStoryGroup && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          <div className="w-full max-w-lg h-full max-h-[85vh] relative bg-slate-950 flex flex-col justify-between p-6 rounded-2xl border border-slate-800">
            {/* Header progress bar */}
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <img src={activeStoryGroup.author.avatar} alt="Author" className="w-8 h-8 rounded-full border border-indigo-500" />
                  <span className="font-bold">{activeStoryGroup.author.username}</span>
                </div>
                <button onClick={() => setActiveStoryGroup(null)} className="text-slate-400 hover:text-white font-bold text-lg">&times;</button>
              </div>

              {/* Story Content slider */}
              <div className="aspect-[9/16] bg-slate-900 border border-slate-850 rounded-xl overflow-hidden flex flex-col justify-between p-6 relative">
                {activeStoryGroup.items[0]?.image?.url ? (
                  <img src={activeStoryGroup.items[0].image.url} alt="Story content" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-purple-950 flex items-center justify-center p-6 text-center text-lg font-medium">
                    {activeStoryGroup.items[0]?.text}
                  </div>
                )}
                
                {/* Text overlays if image is present */}
                {activeStoryGroup.items[0]?.image?.url && activeStoryGroup.items[0]?.text && (
                  <p className="absolute bottom-6 left-6 right-6 text-white text-center bg-black/60 backdrop-blur-sm px-4 py-2 rounded-lg text-sm border border-white/5">
                    {activeStoryGroup.items[0].text}
                  </p>
                )}
              </div>
            </div>

            {/* Quick reaction footer */}
            <div className="flex justify-around items-center pt-4 border-t border-slate-900">
              {['❤️', '🔥', '👏', '😂', '😮', '😢'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={async () => {
                    try {
                      await API.post(`/api/stories/${activeStoryGroup.items[0]._id}/react`, { reaction: emoji });
                      setActiveStoryGroup(null);
                    } catch (err) {
                      console.error('Error sending story emoji:', err);
                    }
                  }}
                  className="text-2xl hover:scale-125 transition"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feed;
