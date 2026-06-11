import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Search, X, MessageSquare, PlusCircle, LayoutGrid, CheckCircle } from 'lucide-react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { toast } from 'react-hot-toast';

const Communities = () => {
  const { userInfo } = useContext(AuthContext);
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected active community forum
  const [activeCommunity, setActiveCommunity] = useState(null);
  const [communityPosts, setCommunityPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);

  // New post in community states
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [newPostImagePreview, setNewPostImagePreview] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [showPollInputs, setShowPollInputs] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Create community modal states
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('gaming');
  const [banner, setBanner] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchCommunities = async () => {
    try {
      const { data } = await API.get('/api/communities');
      setCommunities(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching communities:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities();
  }, []);

  const handleSelectCommunity = async (comm) => {
    setActiveCommunity(comm);
    setLoadingPosts(true);
    try {
      const { data } = await API.get(`/api/communities/${comm._id}/posts`);
      setCommunityPosts(data);
      setLoadingPosts(false);
    } catch (err) {
      console.error('Error loading community posts:', err);
      setLoadingPosts(false);
    }
  };

  const handleJoinToggle = async (e, commId, index) => {
    e.stopPropagation();
    try {
      const { data } = await API.post(`/api/communities/${commId}/join`);
      toast.success(data.message);
      
      const updated = [...communities];
      updated[index].members = data.members;
      updated[index].memberCount = data.memberCount;
      setCommunities(updated);

      if (activeCommunity && activeCommunity._id === commId) {
        setActiveCommunity({
          ...activeCommunity,
          members: data.members,
          memberCount: data.memberCount
        });
      }
    } catch (err) {
      toast.error('Failed to change join status');
    }
  };

  const handleCreateCommunitySubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);

    try {
      const { data } = await API.post('/api/communities', {
        name,
        description,
        category,
        communityPhoto: banner,
      });

      toast.success(`Community "${name}" initialized successfully!`);
      setShowCreate(false);
      setName('');
      setDescription('');
      setBanner('');
      setCreating(false);
      fetchCommunities();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create community');
      setCreating(false);
    }
  };

  const handleBannerSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBanner(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPostImage(reader.result);
        setNewPostImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateCommunityPost = async (e) => {
    e.preventDefault();
    if (!newPostText.trim() && !newPostImage && !pollQuestion.trim()) return;
    setPublishing(true);

    try {
      const payload = {
        caption: newPostText,
        image: newPostImage,
      };

      if (showPollInputs && pollQuestion.trim()) {
        payload.pollQuestion = pollQuestion;
        payload.pollOptions = pollOptions.filter(opt => opt.trim() !== '');
      }

      const { data } = await API.post(`/api/communities/${activeCommunity._id}/posts`, payload);
      setCommunityPosts((prev) => [data, ...prev]);
      
      // Reset
      setNewPostText('');
      setNewPostImage('');
      setNewPostImagePreview('');
      setPollQuestion('');
      setPollOptions(['', '']);
      setShowPollInputs(false);
      setPublishing(false);
      toast.success('Dispatched post inside community grid!');
    } catch (err) {
      toast.error('Failed to publish post inside community');
      setPublishing(false);
    }
  };

  const filteredCommunities = communities.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 relative font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header navigation back buttons if active community is opened */}
        <div className="flex items-center justify-between border-b border-slate-900 pb-4">
          <div>
            <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              {activeCommunity ? activeCommunity.name : 'Nexus Hub Communities'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {activeCommunity 
                ? activeCommunity.description || 'Virtual community forum workspace.' 
                : 'Join creator hubs, vote in polls, and answer discussion boards.'}
            </p>
          </div>

          {activeCommunity && (
            <button
              onClick={() => { setActiveCommunity(null); setCommunityPosts([]); }}
              className="px-4 py-2 border border-slate-800 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-900 transition flex items-center gap-1.5"
            >
              <LayoutGrid size={14} />
              <span>Back to Hubs</span>
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {!activeCommunity ? (
            /* Browse Communities View */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Search and compiler controls */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:max-w-md">
                  <Search className="absolute left-4 top-3.5 text-slate-500" size={18} />
                  <input
                    type="text"
                    placeholder="Filter creator nodes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-850 bg-slate-900/60 text-white focus:outline-none focus:border-indigo-500 transition text-xs"
                  />
                </div>

                <button
                  onClick={() => setShowCreate(true)}
                  className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] transition"
                >
                  <Plus size={16} />
                  <span>Start Hub</span>
                </button>
              </div>

              {/* Grid */}
              <div className="grid md:grid-cols-3 gap-6">
                {filteredCommunities.map((comm, idx) => {
                  const isJoined = comm.members?.includes(userInfo._id);
                  return (
                    <div
                      key={comm._id}
                      onClick={() => handleSelectCommunity(comm)}
                      className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden cursor-pointer hover:border-indigo-500/30 hover:shadow-[0_0_20px_rgba(99,102,241,0.05)] transition hover:scale-[1.01] flex flex-col justify-between"
                    >
                      <div className="h-20 bg-gradient-to-r from-indigo-500/20 to-purple-600/20" />
                      
                      <div className="p-5 -mt-10 relative">
                        <div className="w-16 h-16 rounded-2xl border-2 border-slate-900 bg-slate-950 flex items-center justify-center text-3xl overflow-hidden mb-3">
                          {comm.communityPhoto?.url ? (
                            <img src={comm.communityPhoto.url} alt="Banner" className="w-full h-full object-cover" />
                          ) : (
                            <span>💬</span>
                          )}
                        </div>

                        <h3 className="text-base font-black text-white">{comm.name}</h3>
                        <p className="text-slate-400 text-[11px] leading-relaxed mt-1 mb-4 h-8 overflow-hidden line-clamp-2">{comm.description}</p>
                        
                        <div className="flex items-center justify-between text-xxs font-bold text-slate-500 border-t border-slate-850 pt-4 mt-2">
                          <div className="flex items-center gap-1.5">
                            <Users size={12} className="text-indigo-400" />
                            <span>{comm.memberCount} members</span>
                          </div>
                          
                          <button
                            onClick={(e) => handleJoinToggle(e, comm._id, idx)}
                            className={`px-4 py-1.5 rounded-lg border font-black transition ${
                              isJoined 
                                ? 'bg-slate-950 border-red-500/30 text-red-400 hover:bg-red-950/20'
                                : 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-600 hover:text-white'
                            }`}
                          >
                            {isJoined ? 'Leave' : 'Join'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            /* Open Community Forum View */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid md:grid-cols-12 gap-8"
            >
              {/* Left Column Feed posts */}
              <div className="md:col-span-8 space-y-6">
                
                {/* Community Post Composer */}
                {activeCommunity.members?.includes(userInfo._id) ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl">
                    <form onSubmit={handleCreateCommunityPost} className="space-y-4">
                      <div className="flex gap-3">
                        <img src={userInfo.avatar} alt="Me" className="w-9 h-9 rounded-xl object-cover shrink-0" />
                        <div className="flex-1 space-y-3">
                          <textarea
                            rows="2"
                            placeholder="Share an entry in this forum..."
                            value={newPostText}
                            onChange={(e) => setNewPostText(e.target.value)}
                            className="w-full bg-transparent border-none outline-none text-xs text-white placeholder-slate-500 resize-none py-1"
                          />

                          {/* Image preview */}
                          {newPostImagePreview && (
                            <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950 max-h-40">
                              <img src={newPostImagePreview} alt="Post content preview" className="w-full h-full object-contain" />
                              <button
                                type="button"
                                onClick={() => { setNewPostImage(''); setNewPostImagePreview(''); }}
                                className="absolute top-1 right-1 bg-black/60 p-0.5 rounded-full text-white text-xxs"
                              >
                                &times;
                              </button>
                            </div>
                          )}

                          {/* Poll Widget */}
                          {showPollInputs && (
                            <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-3.5 space-y-2.5">
                              <input
                                type="text"
                                placeholder="Poll Question..."
                                value={pollQuestion}
                                onChange={(e) => setPollQuestion(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-850 rounded-lg py-1.5 px-3 text-xxs focus:outline-none focus:border-indigo-500 text-white"
                              />
                              <div className="space-y-1.5">
                                {pollOptions.map((opt, oIdx) => (
                                  <input
                                    key={oIdx}
                                    type="text"
                                    placeholder={`Choice Option ${oIdx + 1}`}
                                    value={opt}
                                    onChange={(e) => {
                                      const updatedOpts = [...pollOptions];
                                      updatedOpts[oIdx] = e.target.value;
                                      setPollOptions(updatedOpts);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-850/50 rounded-lg py-1 px-3 text-xxs focus:outline-none focus:border-indigo-500 text-white"
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-center border-t border-slate-800/80 pt-3">
                        <div className="flex gap-4">
                          <label className="flex items-center space-x-1.5 text-slate-400 hover:text-indigo-400 cursor-pointer text-xs font-semibold">
                            <PlusCircle size={16} />
                            <span>Photo</span>
                            <input type="file" accept="image/*" onChange={handlePostImageSelect} className="hidden" />
                          </label>

                          <button
                            type="button"
                            onClick={() => setShowPollInputs(!showPollInputs)}
                            className={`flex items-center space-x-1.5 text-xs font-semibold ${
                              showPollInputs ? 'text-indigo-400' : 'text-slate-400 hover:text-indigo-400'
                            }`}
                          >
                            <span>📊</span>
                            <span>Poll Options</span>
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={publishing || (!newPostText.trim() && !newPostImage && !pollQuestion.trim())}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider py-1.5 px-4 rounded-xl text-[10px] flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {publishing ? <Loader className="animate-spin h-3.5 w-3.5" /> : 'Broadcast'}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center text-slate-500 text-xs italic">
                    Join this community hub to publish forum updates.
                  </div>
                )}

                {/* Forum list */}
                {loadingPosts ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader className="animate-spin text-indigo-500" size={24} />
                  </div>
                ) : communityPosts.length === 0 ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center text-slate-500 italic text-xs">
                    Forum board has no entries. Write the first post!
                  </div>
                ) : (
                  <div className="space-y-6">
                    {communityPosts.map((post) => (
                      <PostCard key={post._id} post={post} onDelete={async (pId) => {
                        if (window.confirm('Delete this post?')) {
                          try {
                            await API.delete(`/api/posts/${pId}`);
                            setCommunityPosts(prev => prev.filter(p => p._id !== pId));
                          } catch (err) {
                            console.error(err);
                          }
                        }
                      }} />
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column sidebar info */}
              <div className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-6 max-h-[500px] overflow-y-auto">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Member Registry</h3>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                    <Users size={16} className="text-indigo-400" />
                    <span>{activeCommunity.memberCount} members connected</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Moderators</h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 bg-slate-950/45 p-2 rounded-xl border border-slate-900">
                      <span className="text-xxs">🛡️</span>
                      <span className="text-xs font-bold text-slate-300">@FounderNode</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Initialize Community Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
                <span>🛸</span>
                <span>Initialize Hub Node</span>
              </h3>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateCommunitySubmit} className="space-y-4">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Hub Name</label>
                <input
                  type="text"
                  placeholder="e.g. Cyber Design Guild..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Description</label>
                <textarea
                  rows="2"
                  placeholder="Focus category description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Category Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-400 focus:outline-none focus:border-indigo-500"
                >
                  <option value="gaming">Gaming</option>
                  <option value="art">Aesthetics & Art</option>
                  <option value="tech">Cybertech / Dev</option>
                  <option value="music">Audio Music</option>
                  <option value="lifestyle">Lifestyle</option>
                  <option value="sports">Athletics / Sports</option>
                  <option value="other">Other grid hubs</option>
                </select>
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-2">Cover Banner Preview</label>
                {banner ? (
                  <div className="relative aspect-video bg-black border border-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
                    <img src={banner} alt="Cover Banner" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setBanner('')}
                      className="absolute top-2 right-2 bg-black/60 p-1 rounded-full text-white text-xs hover:bg-black"
                    >
                      &times;
                    </button>
                  </div>
                ) : (
                  <label className="w-full h-20 border-2 border-dashed border-slate-850 hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center cursor-pointer transition bg-slate-950/10">
                    <span className="text-[10px] text-slate-450 font-semibold">Select banner photo file</span>
                    <input type="file" accept="image/*" onChange={handleBannerSelect} className="hidden" />
                  </label>
                )}
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !name.trim()}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs uppercase transition shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                >
                  {creating ? 'Seeding...' : 'Initialize'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Communities;
