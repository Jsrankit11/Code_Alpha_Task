import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Users, Activity, AlertCircle, Trash2, Ban } from 'lucide-react';

const AdminDashboard = () => {
  const [stats] = useState({
    totalUsers: 125420,
    activeUsers: 45320,
    totalPosts: 892450,
    totalReports: 234,
    bannedUsers: 89,
    verifiedUsers: 12450,
  });

  const [reports] = useState([
    { id: 1, reason: 'Inappropriate content', user: 'user_123', status: 'Pending', date: '2 hours ago' },
    { id: 2, reason: 'Harassment', user: 'user_456', status: 'Reviewing', date: '4 hours ago' },
    { id: 3, reason: 'Spam', user: 'user_789', status: 'Resolved', date: '1 day ago' },
  ]);

  const [bannedUsers] = useState([
    { id: 1, username: 'spammer_001', reason: 'Continuous spam', bannedDate: '2024-06-05', duration: 'Permanent' },
    { id: 2, username: 'troll_user', reason: 'Harassment', bannedDate: '2024-06-04', duration: '30 days' },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400">Manage platform, users, and content</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[
            { icon: Users, label: 'Total Users', value: stats.totalUsers.toLocaleString(), color: 'from-blue-400 to-blue-600' },
            { icon: Activity, label: 'Active Users', value: stats.activeUsers.toLocaleString(), color: 'from-green-400 to-green-600' },
            { icon: BarChart3, label: 'Total Posts', value: stats.totalPosts.toLocaleString(), color: 'from-indigo-400 to-indigo-600' },
            { icon: AlertCircle, label: 'Reports', value: stats.totalReports, color: 'from-red-400 to-red-600' },
            { icon: Ban, label: 'Banned Users', value: stats.bannedUsers, color: 'from-orange-400 to-orange-600' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br ${stat.color} text-white rounded-lg p-6 shadow-lg`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <stat.icon size={32} className="opacity-50" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Reports Section */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Pending Reports */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold mb-6">Reported Content</h2>
            <div className="space-y-4">
              {reports.map((report) => (
                <div key={report.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold">{report.reason}</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      report.status === 'Pending' ? 'bg-red-100 text-red-700' :
                      report.status === 'Reviewing' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {report.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">User: {report.user} • {report.date}</p>
                  <div className="flex gap-2 mt-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Remove Content
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      Review
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Banned Users */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold mb-6">Banned Users</h2>
            <div className="space-y-4">
              {bannedUsers.map((user) => (
                <div key={user.id} className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold">{user.username}</p>
                    <span className="px-3 py-1 text-xs font-semibold bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-full">
                      {user.duration}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">Reason: {user.reason} • Banned: {user.bannedDate}</p>
                  <div className="flex gap-2 mt-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600"
                    >
                      Unban
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Extend Ban
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6"
        >
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { label: 'Send Announcement', color: 'bg-blue-500' },
              { label: 'Clear Cache', color: 'bg-purple-500' },
              { label: 'Generate Report', color: 'bg-green-500' },
              { label: 'Backup Database', color: 'bg-orange-500' },
            ].map((action, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`${action.color} text-white py-3 rounded-lg font-semibold hover:opacity-90 transition`}
              >
                {action.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
