import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { UserCheck, UserPlus, Edit2, X, Settings, Trophy, Shield, Gamepad, Award, BookOpen, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

const Profile = () => {
  const { id } = useParams();
  const { userInfo, updateProfile } = useContext(AuthContext);

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [reels, setReels] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts'); // posts, reels, saved
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Follow states
  const [isFollowing, setIsFollowing] = useState(false);

  // Edit profile states
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [coverPhoto, setCoverPhoto] = useState('');
  const [instagram, setInstagram] = useState('');
  const [twitter, setTwitter] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const isOwnProfile = userInfo._id === id;

  const fetchProfileAndContent = async () => {
    try {
      const { data: userProfile } = await API.get(`/api/users/${id}`);
      setProfile(userProfile);
      
      // Follow checks
      const followingStatus = userProfile.followers.some((f) => f._id === userInfo._id);
      setIsFollowing(followingStatus);

      // Load Posts & Reels
      const { data: feedPosts } = await API.get('/api/posts');
      const userPosts = feedPosts.filter((p) => p.user._id === id);
      setPosts(userPosts);

      const { data: feedReels } = await API.get('/api/reels');
      const userReels = feedReels.filter((r) => r.author._id === id);
      setReels(userReels);

      // Load Saved Posts
      const userSaved = feedPosts.filter((p) => p.saves && p.saves.includes(id));
      setSavedPosts(userSaved);

      // Init edit fields
      setBio(userProfile.bio || '');
      setAvatar(userProfile.avatar || '');
      setCoverPhoto(userProfile.coverPhoto || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=60');
      setInstagram(userProfile.socialLinks?.instagram || '');
      setTwitter(userProfile.socialLinks?.twitter || '');

      setLoading(false);
    } catch (err) {
      setError('Error loading profile');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndContent();
  }, [id, userInfo._id]);

  const handleFollowToggle = async () => {
    try {
      const { data } = await API.post(`/api/users/${id}/follow`);
      setIsFollowing(data.following);
      fetchProfileAndContent();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);

    try {
      // Custom update including cover and socials
      await API.put('/api/users/profile', {
        bio,
        avatar,
        coverPhoto,
        socialLinks: { instagram, twitter }
      });
      setIsEditOpen(false);
      fetchProfileAndContent();
      setEditLoading(false);
    } catch (err) {
      alert('Error updating profile');
      setEditLoading(false);
    }
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (field === 'avatar') setAvatar(reader.result);
        if (field === 'coverPhoto') setCoverPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Erase this post?')) {
      try {
        await API.delete(`/api/posts/${postId}`);
        setPosts((prev) => prev.filter((p) => p._id !== postId));
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Level progress calculator
  const xp = profile?.gamification?.xpPoints || 0;
  const level = profile?.gamification?.level || 1;
  const xpForNextLevel = Math.pow(level, 2) * 100;
  const xpPercent = Math.min(100, Math.round((xp / xpForNextLevel) * 100));

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen flex-1 text-white pb-16">
      
      {/* Cover Photo */}
      <div className="h-48 md:h-64 w-full overflow-hidden relative border-b border-slate-800 bg-slate-900">
        <img
          src={profile.coverPhoto || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=60'}
          alt="Cover"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
      </div>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto px-4 -mt-24 relative z-10 space-y-6">
        
        {/* Profile Info Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4 text-center md:text-left">
              <motion.img
                whileHover={{ scale: 1.05 }}
                src={profile.avatar}
                alt={profile.username}
                className="w-32 h-32 rounded-3xl object-cover border-4 border-slate-900 shadow-2xl"
              />
              <div className="space-y-1">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <h2 className="text-2xl font-black text-white">@{profile.username}</h2>
                  {profile.isVerified && (
                    <span className="text-sm px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono border border-indigo-500/30">
                      Creator
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">Member since {new Date(profile.createdAt).getFullYear()}</p>
                <p className="text-sm text-slate-300 max-w-md pt-2">{profile.bio || 'Initial bio state offline.'}</p>
                
                {/* Social links */}
                {(profile.socialLinks?.instagram || profile.socialLinks?.twitter) && (
                  <div className="flex justify-center md:justify-start gap-4 pt-3 text-xs text-indigo-400">
                    {profile.socialLinks.instagram && <span>📸 ig: {profile.socialLinks.instagram}</span>}
                    {profile.socialLinks.twitter && <span>🐦 tw: {profile.socialLinks.twitter}</span>}
                  </div>
                )}
              </div>
            </div>

            {/* Profile Action button */}
            <div className="shrink-0 flex justify-center w-full md:w-auto">
              {isOwnProfile ? (
                <button
                  onClick={() => setIsEditOpen(true)}
                  className="px-6 py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition"
                >
                  <Edit2 size={14} />
                  <span>Configure Node</span>
                </button>
              ) : (
                <button
                  onClick={handleFollowToggle}
                  className={`px-8 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition ${
                    isFollowing
                      ? 'bg-slate-800 text-red-400 border border-slate-700 hover:bg-red-950/20'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                  }`}
                >
                  {isFollowing ? <UserCheck size={14} /> : <UserPlus size={14} />}
                  <span>{isFollowing ? 'Disconnect' : 'Connect'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Followers counts / stats */}
          <div className="grid grid-cols-3 gap-4 border-t border-slate-800/80 mt-6 pt-6 text-center">
            <div>
              <p className="text-xl font-extrabold text-white">{posts.length}</p>
              <p className="text-[10px] text-slate-550 uppercase tracking-widest font-bold">Posts</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-white">{profile.followers?.length || 0}</p>
              <p className="text-[10px] text-slate-550 uppercase tracking-widest font-bold">Followers</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-white">{profile.following?.length || 0}</p>
              <p className="text-[10px] text-slate-550 uppercase tracking-widest font-bold">Following</p>
            </div>
          </div>
        </div>

        {/* Gamification Hub Panel */}
        <div className="grid md:grid-cols-12 gap-6">
          {/* XP Progress status card */}
          <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 flex items-center gap-2">
              <Trophy size={16} className="text-yellow-500" />
              <span>XP Level Interface</span>
            </h3>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 flex flex-col items-center justify-center shrink-0">
                <span className="text-xxs text-indigo-400 font-bold tracking-wider">LEVEL</span>
                <span className="text-lg font-black text-indigo-300">{level}</span>
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Current: {xp} XP</span>
                  <span className="text-indigo-400">{xpPercent}% towards Level {level + 1}</span>
                </div>
                <div className="w-full bg-slate-850 h-3 rounded-full overflow-hidden border border-slate-800">
                  <motion.div
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${xpPercent}%` }}
                    transition={{ duration: 1 }}
                  />
                </div>
              </div>
            </div>

            {/* Sub stats */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs text-slate-400 border-t border-slate-800 pt-3">
              <div>🎯 Wins: {profile.gamification?.gamesWon || 0}</div>
              <div>🎮 Matches: {profile.gamification?.totalGamesPlayed || 0}</div>
              <div>🔥 Daily Streak: {profile.gamification?.dailyStreak || 0} days</div>
            </div>
          </div>

          {/* Achievement Badges card */}
          <div className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 flex flex-col justify-between">
            <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 flex items-center gap-2">
              <Award size={16} className="text-purple-400" />
              <span>Unlock Achievements</span>
            </h3>
            
            <div className="flex flex-wrap gap-2.5">
              {level >= 2 && <span className="text-2xl p-1.5 bg-slate-950 border border-indigo-500/30 rounded-xl" title="Level 2 Practitioner">🚀</span>}
              {(profile.gamification?.gamesWon > 0) && <span className="text-2xl p-1.5 bg-slate-950 border border-indigo-500/30 rounded-xl" title="Arcade Winner">🏆</span>}
              {posts.length >= 1 && <span className="text-2xl p-1.5 bg-slate-950 border border-indigo-500/30 rounded-xl" title="First Node Post">📝</span>}
              {profile.followers?.length >= 1 && <span className="text-2xl p-1.5 bg-slate-950 border border-indigo-500/30 rounded-xl" title="Popular Anchor">📣</span>}
              {(!profile.gamification?.dailyStreak) && <span className="text-slate-500 text-xs italic">Earn achievements to showcase here</span>}
            </div>
            
            <p className="text-[10px] text-slate-500 leading-tight">Claim daily login XP at Gaming Arena to unlock tiers.</p>
          </div>
        </div>

        {/* Tab Selection Navigation */}
        <div className="flex border-b border-slate-800">
          {[
            { id: 'posts', label: 'Posts Grid', icon: <Layers size={14} /> },
            { id: 'reels', label: 'Reels', icon: <Gamepad size={14} /> },
            { id: 'saved', label: 'Bookmarks', icon: <BookOpen size={14} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition ${
                activeTab === tab.id
                  ? 'border-b-2 border-indigo-500 text-indigo-400'
                  : 'text-slate-450 hover:text-slate-350'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab contents */}
        <div className="space-y-6">
          {activeTab === 'posts' && (
            posts.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-slate-500 italic text-sm">
                No post entries in this directory node.
              </div>
            ) : (
              posts.map((post) => (
                <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
              ))
            )
          )}

          {activeTab === 'reels' && (
            reels.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-slate-500 italic text-sm">
                No Reels uploaded on this channel.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {reels.map((reel) => (
                  <div key={reel._id} className="relative rounded-2xl overflow-hidden border border-slate-800 aspect-[9/16] bg-slate-950 group">
                    <video src={reel.video.url} className="w-full h-full object-cover" controls={false} muted loop />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4">
                      <p className="text-xs font-bold text-white truncate">{reel.caption}</p>
                      <p className="text-[10px] text-slate-400">👀 {reel.views} views</p>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'saved' && (
            savedPosts.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-slate-500 italic text-sm">
                Bookmarks folder is empty.
              </div>
            ) : (
              savedPosts.map((post) => (
                <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
              ))
            )
          )}
        </div>
      </div>

      {/* Profile Edit Overlay */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-800 overflow-hidden"
          >
            <div className="flex justify-between items-center p-5 border-b border-slate-800 bg-slate-900/60">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Settings className="h-5 w-5 text-indigo-400" />
                <span>Configure Profile Settings</span>
              </h3>
              <button onClick={() => setIsEditOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-2">Avatar Profile Photo</label>
                <div className="flex items-center space-x-4">
                  <img src={avatar} alt="Preview" className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/20" />
                  <label className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-1.5 px-3 rounded-xl text-xxs cursor-pointer border border-slate-700 transition">
                    <span>Upload New Photo</span>
                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'avatar')} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-2">Cover Banner Photo</label>
                <div className="flex items-center space-x-4">
                  <img src={coverPhoto} alt="Cover Preview" className="w-20 h-10 rounded object-cover ring-2 ring-indigo-500/20" />
                  <label className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-1.5 px-3 rounded-xl text-xxs cursor-pointer border border-slate-700 transition">
                    <span>Upload Banner</span>
                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'coverPhoto')} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Grid Biography</label>
                <textarea
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Bio description..."
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Instagram Handle</label>
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="Username"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 tracking-wider mb-1">Twitter Handle</label>
                  <input
                    type="text"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    placeholder="Username"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-2 rounded-xl text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-2 rounded-xl text-xs uppercase transition shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                >
                  {editLoading ? 'Saving...' : 'Sync Settings'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Profile;
