import React, { useEffect, useState, useContext } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import { UserCheck, UserPlus, Edit2, X, Settings } from 'lucide-react';

const Profile = () => {
  const { id } = useParams();
  const { userInfo, updateProfile } = useContext(AuthContext);

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Follow states
  const [isFollowing, setIsFollowing] = useState(false);

  // Edit profile states
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const isOwnProfile = userInfo._id === id;

  const fetchProfileAndPosts = async () => {
    try {
      const { data: userProfile } = await API.get(`/api/users/${id}`);
      setProfile(userProfile);
      
      // Check if logged in user is following
      const followingStatus = userProfile.followers.some((f) => f._id === userInfo._id);
      setIsFollowing(followingStatus);

      // Load all posts, filter by this user
      const { data: feedPosts } = await API.get('/api/posts');
      const userPosts = feedPosts.filter((p) => p.user._id === id);
      setPosts(userPosts);

      setBio(userProfile.bio);
      setAvatar(userProfile.avatar);
      setLoading(false);
    } catch (err) {
      setError('Error loading profile');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndPosts();
  }, [id, userInfo._id]);

  const handleFollowToggle = async () => {
    try {
      const { data } = await API.post(`/api/users/${id}/follow`);
      setIsFollowing(data.following);
      fetchProfileAndPosts(); // reload follower list counts
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);

    try {
      await updateProfile(bio, avatar);
      setIsEditOpen(false);
      fetchProfileAndPosts();
      setEditLoading(false);
    } catch (err) {
      alert('Error updating profile');
      setEditLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Delete this post?')) {
      try {
        await API.delete(`/api/posts/${postId}`);
        setPosts((prev) => prev.filter((p) => p._id !== postId));
      } catch (err) {
        console.error(err);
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

  if (error || !profile) {
    return (
      <div className="flex-1 text-center py-16 bg-slate-50 text-red-500 font-semibold text-lg">
        {error || 'User profile not found'}
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen flex-1 py-8 px-4">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col items-center text-center">
          <img src={profile.avatar} alt={profile.username} className="w-24 h-24 rounded-full object-cover ring-4 ring-purple-100 mb-4" />
          
          <h2 className="text-xl font-bold text-slate-900">@{profile.username}</h2>
          <p className="text-slate-600 text-sm mt-2 max-w-xs">{profile.bio || 'No bio written yet.'}</p>

          {/* Social Stats */}
          <div className="flex justify-center space-x-8 w-full mt-6 py-4 border-t border-b border-slate-100">
            <div className="text-center">
              <span className="block font-bold text-slate-800 text-lg">{posts.length}</span>
              <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Posts</span>
            </div>
            <div className="text-center">
              <span className="block font-bold text-slate-800 text-lg">{profile.followers?.length || 0}</span>
              <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Followers</span>
            </div>
            <div className="text-center">
              <span className="block font-bold text-slate-800 text-lg">{profile.following?.length || 0}</span>
              <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Following</span>
            </div>
          </div>

          {/* Actions */}
          <div className="w-full mt-6">
            {isOwnProfile ? (
              <button
                onClick={() => setIsEditOpen(true)}
                className="w-full bg-slate-100 text-slate-700 hover:bg-purple-600 hover:text-white font-bold uppercase tracking-wider py-2.5 rounded-lg text-xs flex items-center justify-center space-x-2"
              >
                <Edit2 className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={handleFollowToggle}
                className={`w-full font-bold uppercase tracking-wider py-2.5 rounded-lg text-xs flex items-center justify-center space-x-2 ${
                  isFollowing
                    ? 'bg-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600'
                    : 'bg-purple-600 text-white hover:bg-purple-700'
                }`}
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="h-4 w-4" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* User Posts list */}
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-2">
          {isOwnProfile ? 'My Posts' : `@${profile.username}'s Posts`} ({posts.length})
        </h3>

        {posts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 shadow-sm text-sm">
            This profile has no posts.
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} onDelete={handleDeletePost} />
            ))}
          </div>
        )}
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-xl border border-slate-250 overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                <Settings className="h-4.5 w-4.5 text-purple-600" />
                <span>Edit Profile Info</span>
              </h3>
              <button onClick={() => setIsEditOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Profile Avatar</label>
                <div className="flex items-center space-x-4">
                  <img src={avatar} alt="Preview" className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-100" />
                  <label className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-3 rounded text-xxs cursor-pointer border border-slate-200">
                    <span>Upload New Photo</span>
                    <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Biography</label>
                <textarea
                  rows="3"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-400"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
