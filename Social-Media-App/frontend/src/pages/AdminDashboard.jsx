import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, Activity, AlertCircle, Trash2, Ban, ShieldAlert, Award, ShieldCheck, Check } from 'lucide-react';
import API from '../services/api';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalReels: 0,
    totalCommunities: 0,
    activeGames: 0,
    completedGames: 0,
    pendingReports: 0,
  });
  
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // User search/edit states
  const [userQuery, setUserQuery] = useState('');
  const [searchedUsers, setSearchedUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  
  const [verifyTier, setVerifyTier] = useState('none');
  const [isCreator, setIsCreator] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const fetchAdminDetails = async () => {
    try {
      const statsRes = await API.get('/api/admin/stats');
      setMetrics(statsRes.data.metrics);

      const reportsRes = await API.get('/api/admin/reports');
      setReports(reportsRes.data);
      
      setLoading(false);
    } catch (err) {
      console.error('Error loading admin details:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminDetails();
  }, []);

  const handleSearchUsers = async () => {
    if (!userQuery.trim()) return;
    try {
      const { data } = await API.get(`/api/users/search?query=${userQuery}`);
      setSearchedUsers(data);
    } catch (err) {
      console.error('Error searching users:', err);
    }
  };

  const handleSelectUserEdit = (user) => {
    setEditingUser(user);
    setVerifyTier(user.verificationBadge || 'none');
    setIsCreator(user.isCreator || false);
    setIsAdmin(user.isAdmin || false);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      await API.put(`/api/admin/users/${editingUser._id}`, {
        isVerified: verifyTier !== 'none',
        verificationBadge: verifyTier,
        isCreator,
        isAdmin,
      });

      toast.success(`User settings sync'd for @${editingUser.username}`);
      setEditingUser(null);
      fetchAdminDetails();
    } catch (err) {
      toast.error('Failed to update user roles');
    }
  };

  const handleBanUser = async (userId, username) => {
    if (window.confirm(`Deactivate access link for @${username}?`)) {
      try {
        await API.put(`/api/admin/users/${userId}`, { banUser: true });
        toast.success(`Access de-auth'd for @${username}`);
        fetchAdminDetails();
      } catch (err) {
        toast.error('Failed to disable user');
      }
    }
  };

  const handleRemoveContent = async (reportId, contentId, contentType) => {
    if (window.confirm('Delete this reported item and resolve warnings?')) {
      try {
        if (contentType === 'post') {
          await API.delete(`/api/admin/posts/${contentId}`);
        }
        
        toast.success('Offending content erased from grid nodes');
        fetchAdminDetails();
      } catch (err) {
        toast.error('Failed to delete reported item');
      }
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
    <div className="min-h-screen bg-cyber-grid bg-slate-950 text-white p-6 relative font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-red-500 to-indigo-500 bg-clip-text text-transparent">
            Platform Command Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">Platform moderation. Statistics dashboard. Node connections audit.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Total Users', value: metrics.totalUsers, color: 'text-indigo-400' },
            { label: 'Posts Published', value: metrics.totalPosts, color: 'text-pink-500' },
            { label: 'Active Matches', value: metrics.activeGames, color: 'text-emerald-400' },
            { label: 'Pending Reports', value: metrics.pendingReports, color: 'text-red-400' },
          ].map((m, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <p className="text-[10px] font-bold text-slate-550 uppercase tracking-widest">{m.label}</p>
              <h3 className={`text-2xl font-black mt-1.5 ${m.color}`}>{m.value.toLocaleString()}</h3>
            </div>
          ))}
        </div>

        {/* SVG charts metrics */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <BarChart3 size={14} className="text-indigo-400" />
            <span>Load Performance Audits</span>
          </h3>

          <div className="h-24 flex items-end gap-3.5 pt-4">
            {/* Custom SVG bars representing visual charts heights */}
            <div className="flex-1 bg-slate-850 h-full rounded-lg relative overflow-hidden">
              <div className="absolute bottom-0 left-0 right-0 bg-indigo-500/20 border-t border-indigo-500 h-[80%] flex items-center justify-center text-[10px] text-indigo-400 font-bold">80% Users Activity</div>
            </div>
            <div className="flex-1 bg-slate-850 h-full rounded-lg relative overflow-hidden">
              <div className="absolute bottom-0 left-0 right-0 bg-pink-500/20 border-t border-pink-500 h-[65%] flex items-center justify-center text-[10px] text-pink-400 font-bold">65% Content Creation</div>
            </div>
            <div className="flex-1 bg-slate-850 h-full rounded-lg relative overflow-hidden">
              <div className="absolute bottom-0 left-0 right-0 bg-emerald-500/20 border-t border-emerald-500 h-[35%] flex items-center justify-center text-[10px] text-emerald-400 font-bold">35% Gaming matchmaking</div>
            </div>
          </div>
        </div>

        {/* User Search & Edit Panel */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Users size={16} className="text-indigo-400" />
              <span>Modify User Nodes</span>
            </h3>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Search usernames..."
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-850 rounded-xl py-2 px-4 text-xs focus:outline-none focus:border-indigo-500 text-white"
              />
              <button
                type="button"
                onClick={handleSearchUsers}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-xl text-xxs font-bold uppercase tracking-wider transition"
              >
                Query
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {searchedUsers.map((user) => (
                <div
                  key={user._id}
                  onClick={() => handleSelectUserEdit(user)}
                  className="p-2.5 rounded-xl border border-slate-850 bg-slate-950/40 hover:bg-slate-850/50 flex justify-between items-center cursor-pointer transition"
                >
                  <span className="text-xs font-bold">@{user.username}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleBanUser(user._id, user.username); }}
                      className="text-xxs px-2.5 py-1 bg-red-600/10 text-red-400 border border-red-500/25 rounded hover:bg-red-500 hover:text-white transition"
                    >
                      Ban
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* User Settings Editing Form */}
          <AnimatePresence mode="wait">
            {editingUser && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl"
              >
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-bold uppercase text-slate-300">Edit Settings: @{editingUser.username}</h4>
                  <button onClick={() => setEditingUser(null)} className="text-slate-500 hover:text-white">&times;</button>
                </div>

                <form onSubmit={handleUpdateUser} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Verify Badge</label>
                      <select
                        value={verifyTier}
                        onChange={(e) => setVerifyTier(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-300 focus:outline-none"
                      >
                        <option value="none">None</option>
                        <option value="gold">Gold</option>
                        <option value="blue">Blue</option>
                        <option value="silver">Silver</option>
                      </select>
                    </div>

                    <div className="flex flex-col justify-end space-y-3 pb-1.5 pl-4">
                      <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isCreator}
                          onChange={(e) => setIsCreator(e.target.checked)}
                          className="accent-indigo-500"
                        />
                        <span>Creator Role</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isAdmin}
                          onChange={(e) => setIsAdmin(e.target.checked)}
                          className="accent-indigo-500"
                        />
                        <span>System Admin</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="flex-1 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs uppercase"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-indigo-600 text-white font-bold py-2 rounded-xl text-xs uppercase transition shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                    >
                      Sync Roles
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Pending Content Reports List */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <ShieldAlert size={16} className="text-red-400 animate-pulse" />
            <span>Moderation Warnings Queue ({reports.length})</span>
          </h3>

          <div className="space-y-4">
            {reports.length === 0 ? (
              <p className="text-slate-550 text-xs italic text-center py-6">All grid node contents are verified and safe.</p>
            ) : (
              reports.map((report) => (
                <div
                  key={report._id}
                  className="border border-slate-850 bg-slate-950/40 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition hover:border-red-500/25"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xxs px-2 py-0.5 rounded bg-red-600/10 text-red-400 font-mono border border-red-500/20 uppercase">
                        {report.reason}
                      </span>
                      <span className="text-slate-500 text-xxs">Reported by @{report.reporter?.username}</span>
                    </div>

                    <p className="text-xs font-semibold text-slate-300">
                      {report.description || 'Inappropriate digital signature.'}
                    </p>
                    
                    {report.content && (
                      <p className="text-[10px] text-slate-500 max-w-lg truncate italic bg-slate-950/80 px-2 py-1 rounded">
                        Target Preview: "{report.content.caption || 'File Upload'}"
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRemoveContent(report._id, report.contentId, report.contentType)}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xxs font-bold uppercase tracking-wider transition"
                    >
                      Remove Item
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
