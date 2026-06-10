import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Search } from 'lucide-react';

const Communities = () => {
  const [communities] = useState([
    { id: 1, name: 'Tech Creators', members: 12400, icon: '💻', category: 'tech', description: 'For all tech enthusiasts and developers' },
    { id: 2, name: 'Gaming Hub', members: 23500, icon: '🎮', category: 'gaming', description: 'Hardcore gamers and casual players' },
    { id: 3, name: 'Art Lovers', members: 8900, icon: '🎨', category: 'art', description: 'Showcase your creative artwork' },
    { id: 4, name: 'Music Station', members: 15600, icon: '🎵', category: 'music', description: 'For musicians and music enthusiasts' },
    { id: 5, name: 'Fitness Friends', members: 11200, icon: '💪', category: 'fitness', description: 'Health and fitness community' },
    { id: 6, name: 'Travel Tales', members: 9800, icon: '✈️', category: 'travel', description: 'Share travel experiences and tips' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredCommunities = communities.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            Communities
          </motion.h1>
          <p className="text-slate-600 dark:text-slate-400">Join communities, connect with like-minded people, and grow your network</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-3 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search communities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Create Community Button */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="mb-8 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg p-6 cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <Plus size={32} />
            <div>
              <h3 className="text-2xl font-bold">Create Your Community</h3>
              <p>Build a space for your followers to connect</p>
            </div>
          </div>
        </motion.div>

        {/* Communities Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCommunities.map((community, index) => (
            <motion.div
              key={community.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-slate-800 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition"
            >
              {/* Community Header */}
              <div className="h-24 bg-gradient-to-r from-indigo-400 to-purple-500" />

              {/* Community Info */}
              <div className="p-6 -mt-8 relative">
                <div className="mb-4">
                  <div className="text-5xl mb-2">{community.icon}</div>
                  <h3 className="text-xl font-bold mb-1">{community.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{community.description}</p>
                </div>

                {/* Members */}
                <div className="flex items-center gap-2 mb-4 text-slate-600 dark:text-slate-400">
                  <Users size={16} />
                  <span>{community.members.toLocaleString()} members</span>
                </div>

                {/* Join Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full py-2 bg-indigo-500 text-white rounded-lg font-semibold hover:bg-indigo-600 transition"
                >
                  Join Community
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredCommunities.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-600 dark:text-slate-400 text-lg">No communities found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Communities;
