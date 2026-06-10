import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

const Reels = () => {
  const [reels, setReels] = useState([
    {
      id: 1,
      author: { username: 'creator1', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop' },
      video: 'https://media.w3.org/2016/12/sample_mpeg4.mp4',
      caption: 'Check out this amazing content! 🎬',
      music: { name: 'Trending Track', artist: 'Artist Name' },
      likes: 1200,
      comments: 45,
      shares: 89,
      views: 5400,
    },
    {
      id: 2,
      author: { username: 'creator2', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
      video: 'https://media.w3.org/2016/12/sample_mpeg4.mp4',
      caption: 'New gaming highlights! 🎮',
      music: { name: 'Epic Music', artist: 'Composer' },
      likes: 890,
      comments: 32,
      shares: 56,
      views: 4200,
    },
  ]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const handleNextReel = () => {
    setCurrentIndex((prev) => (prev + 1) % reels.length);
  };

  const handlePrevReel = () => {
    setCurrentIndex((prev) => (prev - 1 + reels.length) % reels.length);
  };

  const currentReel = reels[currentIndex];

  return (
    <div className="h-screen bg-black relative overflow-hidden">
      {/* Main Video Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        <video
          key={currentReel.id}
          src={currentReel.video}
          muted={isMuted}
          autoPlay
          loop
          className="w-full h-full object-cover"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />

        {/* Video Controls - Left Side */}
        <div className="absolute right-6 top-1/2 transform -translate-y-1/2 flex flex-col gap-8 z-10">
          <motion.button
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-white bg-opacity-30 hover:bg-opacity-50 rounded-full p-4 backdrop-blur-lg transition"
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} />}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsMuted(!isMuted)}
            className="bg-white bg-opacity-30 hover:bg-opacity-50 rounded-full p-4 backdrop-blur-lg transition"
          >
            {isMuted ? <VolumeX size={28} /> : <Volume2 size={28} />}
          </motion.button>

          {/* Interaction Stats */}
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-2xl font-bold">❤️</div>
              <p className="text-sm text-white/80">{currentReel.likes}</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">💬</div>
              <p className="text-sm text-white/80">{currentReel.comments}</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">📤</div>
              <p className="text-sm text-white/80">{currentReel.shares}</p>
            </div>
          </div>
        </div>

        {/* Creator Info - Bottom Left */}
        <div className="absolute bottom-6 left-6 z-10">
          <div className="flex items-center gap-3">
            <img
              src={currentReel.author.avatar}
              alt={currentReel.author.username}
              className="w-12 h-12 rounded-full border-2 border-white"
            />
            <div>
              <p className="font-bold text-white">{currentReel.author.username}</p>
              <p className="text-white/70 text-sm">{currentReel.music.name}</p>
            </div>
          </div>
        </div>

        {/* Caption */}
        <div className="absolute bottom-24 left-6 right-6 z-10">
          <p className="text-white text-lg">{currentReel.caption}</p>
        </div>

        {/* Navigation Arrows */}
        <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-10">
          <motion.button
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePrevReel}
            className="bg-white bg-opacity-30 hover:bg-opacity-50 rounded-full p-3 backdrop-blur-lg transition"
          >
            ⬆️
          </motion.button>
        </div>

        <div className="absolute left-6 bottom-6 z-10">
          <motion.button
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleNextReel}
            className="bg-white bg-opacity-30 hover:bg-opacity-50 rounded-full p-3 backdrop-blur-lg transition"
          >
            ⬇️
          </motion.button>
        </div>

        {/* Reel Counter */}
        <div className="absolute top-6 right-6 z-10 text-white">
          <p className="text-sm font-semibold">{currentIndex + 1} / {reels.length}</p>
        </div>
      </div>
    </div>
  );
};

export default Reels;
