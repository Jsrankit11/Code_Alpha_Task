import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Heart, Eye, MessageCircle } from 'lucide-react';

const Stories = () => {
  const [stories] = useState([
    {
      id: 1,
      author: 'john_doe',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
      image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&h=500&fit=crop',
      viewers: 342,
      reactions: 45,
      expiresIn: '2 hours',
      isHighlight: false,
    },
    {
      id: 2,
      author: 'jane_smith',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      image: 'https://images.unsplash.com/photo-1525398099351-c1aefb3c72d5?w=300&h=500&fit=crop',
      viewers: 521,
      reactions: 89,
      expiresIn: '4 hours',
      isHighlight: false,
    },
    {
      id: 3,
      author: 'mike_wilson',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=300&h=500&fit=crop',
      viewers: 289,
      reactions: 62,
      expiresIn: '6 hours',
      isHighlight: false,
    },
  ]);

  const [highlights] = useState([
    { id: 1, name: 'Summer Vibes', stories: 12, image: '☀️' },
    { id: 2, name: 'Travel', stories: 28, image: '✈️' },
    { id: 3, name: 'Moments', stories: 15, image: '🎬' },
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            Stories
          </motion.h1>
          <p className="text-slate-600 dark:text-slate-400">Share 24-hour stories with your followers</p>
        </div>

        {/* Add Story */}
        <div className="mb-8">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-slate-800 rounded-lg p-8 border-2 border-dashed border-indigo-300 dark:border-indigo-700 cursor-pointer text-center hover:border-indigo-500 transition"
          >
            <Plus size={32} className="mx-auto mb-2 text-indigo-500" />
            <p className="text-lg font-semibold">Add to Your Story</p>
            <p className="text-slate-500 dark:text-slate-400">Click to create a new story</p>
          </motion.div>
        </div>

        {/* Highlights Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Story Highlights</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-slate-800 rounded-lg p-6 text-center cursor-pointer hover:shadow-lg transition"
            >
              <div className="text-5xl mb-2">➕</div>
              <p className="font-semibold">Create Highlight</p>
            </motion.div>

            {highlights.map((highlight, index) => (
              <motion.div
                key={highlight.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="bg-white dark:bg-slate-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition cursor-pointer"
              >
                <div className="aspect-video bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center text-5xl">
                  {highlight.image}
                </div>
                <div className="p-4">
                  <p className="font-semibold">{highlight.name}</p>
                  <p className="text-sm text-slate-500">{highlight.stories} stories</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Stories Grid */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Recent Stories</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {stories.map((story, index) => (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="relative rounded-lg overflow-hidden shadow-lg cursor-pointer group"
              >
                <img src={story.image} alt="Story" className="w-full h-96 object-cover" />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />

                {/* Story Info */}
                <div className="absolute top-0 left-0 right-0 p-4">
                  <div className="flex items-center gap-2">
                    <img src={story.avatar} alt={story.author} className="w-8 h-8 rounded-full border-2 border-white" />
                    <span className="text-white font-semibold text-sm">{story.author}</span>
                    <span className="text-white text-xs ml-auto">{story.expiresIn}</span>
                  </div>
                </div>

                {/* Story Stats */}
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white opacity-0 group-hover:opacity-100 transition">
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1">
                      <Eye size={16} />
                      <span className="text-sm">{story.viewers}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart size={16} />
                      <span className="text-sm">{story.reactions}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stories;
