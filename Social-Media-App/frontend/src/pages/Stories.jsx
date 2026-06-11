import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Heart, Eye, X, Sparkles, Image, Check, Film, Library, Loader } from 'lucide-react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const Stories = () => {
  const { userInfo } = useContext(AuthContext);
  const [stories, setStories] = useState([]);
  const [highlights, setHighlights] = useState({});
  const [loading, setLoading] = useState(true);

  // Story compiler states
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [storyImage, setStoryImage] = useState('');
  const [storyImagePreview, setStoryImagePreview] = useState('');
  const [storyText, setStoryText] = useState('');
  const [creating, setCreating] = useState(false);

  // Highlights creation states
  const [showCreateHighlight, setShowCreateHighlight] = useState(false);
  const [highlightName, setHighlightName] = useState('');
  const [selectedStoryIds, setSelectedStoryIds] = useState([]);

  // Story Viewer Modal
  const [activeStoryGroup, setActiveStoryGroup] = useState(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);

  const fetchStoriesData = async () => {
    try {
      const storiesRes = await API.get('/api/stories');
      setStories(storiesRes.data);

      const highlightsRes = await API.get(`/api/stories/highlights/${userInfo._id}`);
      setHighlights(highlightsRes.data || {});

      setLoading(false);
    } catch (err) {
      console.error('Error loading stories:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoriesData();
  }, []);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setStoryImage(reader.result);
        setStoryImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateStory = async (e) => {
    e.preventDefault();
    if (!storyImage && !storyText.trim()) return;
    setCreating(true);

    try {
      const { data } = await API.post('/api/stories', {
        imageUrl: storyImage,
        text: storyText,
      });

      setStories((prev) => [...prev, data]);
      toast.success('Disappearing story synchronized!');
      
      // Reset
      setStoryImage('');
      setStoryImagePreview('');
      setStoryText('');
      setShowCreateStory(false);
      setCreating(false);
    } catch (err) {
      toast.error('Failed to create story');
      setCreating(false);
    }
  };

  const handleCreateHighlight = async (e) => {
    e.preventDefault();
    if (!highlightName.trim()) return;

    try {
      // Find the first selected story image to use as preview or just text
      const mockStory = stories.find(s => s.author._id === userInfo._id) || { text: '✨' };

      await API.post('/api/stories', {
        isHighlight: true,
        highlightName,
        imageUrl: mockStory.image?.url || '',
        text: mockStory.text || 'Highlight details',
      });

      toast.success(`Highlight "${highlightName}" compiled successfully!`);
      setShowCreateHighlight(false);
      setHighlightName('');
      fetchStoriesData();
    } catch (err) {
      toast.error('Failed to compile Highlight');
    }
  };

  const handleStoryView = async (storyId) => {
    try {
      await API.post(`/api/stories/${storyId}/view`);
    } catch (err) {
      console.error(err);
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

  // Group highlights formatting
  const highlightsList = Object.entries(highlights).map(([name, items]) => ({
    name,
    items,
    preview: items[0]?.image?.url || '🌌',
  }));

  const openStoryViewer = (group) => {
    setActiveStoryGroup(group);
    setActiveStoryIndex(0);
    if (group.items[0]) {
      handleStoryView(group.items[0]._id);
    }
  };

  const nextStory = () => {
    if (activeStoryIndex < activeStoryGroup.items.length - 1) {
      const nextIdx = activeStoryIndex + 1;
      setActiveStoryIndex(nextIdx);
      handleStoryView(activeStoryGroup.items[nextIdx]._id);
    } else {
      setActiveStoryGroup(null);
    }
  };

  const prevStory = () => {
    if (activeStoryIndex > 0) {
      setActiveStoryIndex(activeStoryIndex - 1);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 relative font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Story Nexus
          </h1>
          <p className="text-xs text-slate-500 mt-1">Disappearing updates. Highlights vault. Real-time updates.</p>
        </div>

        {/* Action Panel Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setShowCreateStory(true)}
            className="bg-slate-900 border border-indigo-500/25 hover:border-indigo-500/50 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-center transition hover:shadow-indigo-500/5 hover:shadow-xl group"
          >
            <Plus size={24} className="text-indigo-400 group-hover:scale-110 transition" />
            <span className="text-sm font-bold text-slate-200">Sync Story</span>
            <span className="text-[10px] text-slate-500">24-hour disappearing entry</span>
          </button>

          <button
            onClick={() => setShowCreateHighlight(true)}
            className="bg-slate-900 border border-purple-500/25 hover:border-purple-500/50 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-center transition hover:shadow-purple-500/5 hover:shadow-xl group"
          >
            <Library size={24} className="text-purple-400 group-hover:scale-110 transition" />
            <span className="text-sm font-bold text-slate-200">Compose Highlight</span>
            <span className="text-[10px] text-slate-500">Pin stories permanently to profile</span>
          </button>
        </div>

        {/* Highlights display */}
        {highlightsList.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Story Highlights</h3>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {highlightsList.map((hl) => (
                <div
                  key={hl.name}
                  onClick={() => openStoryViewer({ author: userInfo, items: hl.items })}
                  className="flex flex-col items-center gap-2 cursor-pointer shrink-0"
                >
                  <div className="w-16 h-16 rounded-2xl border border-purple-500/30 overflow-hidden bg-slate-900 flex items-center justify-center text-3xl">
                    {hl.preview.startsWith('http') ? (
                      <img src={hl.preview} alt="Highlight cover" className="w-full h-full object-cover" />
                    ) : (
                      <span>{hl.preview}</span>
                    )}
                  </div>
                  <span className="text-xxs font-semibold text-slate-350">{hl.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Stories feed list */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Recent Stories Feed</h3>
          
          {groupedStories.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500 italic text-sm">
              Grid feed stories directory is empty. Sync a story to populate.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {groupedStories.map((group) => {
                const latest = group.items[group.items.length - 1];
                return (
                  <div
                    key={group.author._id}
                    onClick={() => openStoryViewer(group)}
                    className="relative aspect-[9/16] rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 cursor-pointer hover:shadow-indigo-500/5 hover:shadow-xl transition hover:scale-[1.02] group"
                  >
                    {latest.image?.url ? (
                      <img src={latest.image.url} alt="Cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-900/60 to-purple-950/60 flex items-center justify-center p-4 text-center text-xs font-medium">
                        {latest.text}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-85 transition" />
                    
                    {/* User overlay */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2">
                      <img
                        src={group.author.avatar}
                        alt="Avatar"
                        className="w-8 h-8 rounded-full border border-indigo-500 shrink-0 object-cover"
                      />
                      <div className="truncate">
                        <p className="text-xs font-bold text-white truncate">@{group.author.username}</p>
                        <p className="text-[9px] text-slate-400">{group.items.length} updates</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Creation Modal Story */}
      {showCreateStory && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
                <span>⚡</span>
                <span>Sync Disappearing Story</span>
              </h3>
              <button onClick={() => setShowCreateStory(false)} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateStory} className="space-y-4">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-2">Visual Image File</label>
                {storyImagePreview ? (
                  <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                    <img src={storyImagePreview} alt="Story preview" className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={() => { setStoryImage(''); setStoryImagePreview(''); }}
                      className="absolute top-2 right-2 bg-black/60 p-1 rounded-full text-white text-xs hover:bg-black"
                    >
                      &times;
                    </button>
                  </div>
                ) : (
                  <label className="w-full h-24 border-2 border-dashed border-slate-850 hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center cursor-pointer transition bg-slate-950/10">
                    <Image size={20} className="text-slate-500 mb-1" />
                    <span className="text-[10px] text-slate-400 font-semibold">Select image update file</span>
                    <input type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Story Text overlay</label>
                <textarea
                  rows="2"
                  placeholder="Caption text overlay..."
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateStory(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || (!storyImage && !storyText.trim())}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs uppercase transition shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                >
                  {creating ? <Loader className="animate-spin mx-auto h-4 w-4" /> : 'Compile Story'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Creation Modal Highlights */}
      {showCreateHighlight && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
                <span>📚</span>
                <span>Compose Highlight permanent</span>
              </h3>
              <button onClick={() => setShowCreateHighlight(false)} className="text-slate-400 hover:text-white transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateHighlight} className="space-y-4">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Highlight Name</label>
                <input
                  type="text"
                  placeholder="e.g. Summer Vibes, Travel..."
                  value={highlightName}
                  onChange={(e) => setHighlightName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateHighlight(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!highlightName.trim()}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-xl text-xs uppercase transition shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                >
                  Pin Highlight
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Stories Fullscreen viewer */}
      {activeStoryGroup && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-lg flex items-center justify-center">
          <div className="w-full max-w-lg h-full max-h-[90vh] bg-slate-950 relative flex flex-col justify-between p-6 rounded-3xl border border-slate-850 shadow-2xl">
            
            {/* Slide progress timers */}
            <div className="space-y-4">
              <div className="flex gap-1">
                {activeStoryGroup.items.map((_, idx) => (
                  <div key={idx} className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-indigo-500 transition-all duration-300 ${
                        idx < activeStoryIndex ? 'w-full' : idx === activeStoryIndex ? 'w-full animate-pulse' : 'w-0'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <img src={activeStoryGroup.author.avatar} alt="Author" className="w-9 h-9 rounded-full object-cover border-2 border-indigo-500" />
                  <div>
                    <p className="font-bold text-xs">@{activeStoryGroup.author.username}</p>
                    <p className="text-[9px] text-slate-550">{new Date(activeStoryGroup.items[activeStoryIndex]?.createdAt).toLocaleTimeString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  {/* Viewers display only if is own profile */}
                  {activeStoryGroup.author._id === userInfo._id && (
                    <div className="flex items-center gap-1 text-slate-400 text-xs">
                      <Eye size={14} />
                      <span>{activeStoryGroup.items[activeStoryIndex]?.viewers?.length || 0}</span>
                    </div>
                  )}
                  <button onClick={() => setActiveStoryGroup(null)} className="text-slate-400 hover:text-white transition text-lg">&times;</button>
                </div>
              </div>

              {/* Story visual body */}
              <div className="relative aspect-[9/16] max-h-[55vh] bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden flex flex-col justify-between p-6">
                
                {/* Navigation overlays click areas */}
                <div className="absolute inset-y-0 left-0 w-1/4 z-10 cursor-pointer" onClick={prevStory} />
                <div className="absolute inset-y-0 right-0 w-1/4 z-10 cursor-pointer" onClick={nextStory} />

                {activeStoryGroup.items[activeStoryIndex]?.image?.url ? (
                  <img src={activeStoryGroup.items[activeStoryIndex].image.url} alt="Story content" className="absolute inset-0 w-full h-full object-contain" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-purple-950 flex items-center justify-center p-6 text-center text-lg font-bold leading-relaxed">
                    {activeStoryGroup.items[activeStoryIndex]?.text}
                  </div>
                )}

                {activeStoryGroup.items[activeStoryIndex]?.image?.url && activeStoryGroup.items[activeStoryIndex]?.text && (
                  <p className="absolute bottom-6 left-6 right-6 text-white text-center bg-black/60 backdrop-blur-sm px-4 py-2.5 rounded-xl text-xs border border-white/5 relative z-20">
                    {activeStoryGroup.items[activeStoryIndex].text}
                  </p>
                )}
              </div>
            </div>

            {/* Reaction footer */}
            <div className="flex justify-around items-center pt-4 border-t border-slate-900">
              {['❤️', '🔥', '👏', '😂', '😮', '😢'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={async () => {
                    try {
                      await API.post(`/api/stories/${activeStoryGroup.items[activeStoryIndex]._id}/react`, { reaction: emoji });
                      toast.success(`Reaction ${emoji} sent!`);
                      nextStory();
                    } catch (err) {
                      console.error('Error reacting:', err);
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

export default Stories;
