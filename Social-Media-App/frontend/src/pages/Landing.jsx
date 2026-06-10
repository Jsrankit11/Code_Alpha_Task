import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';

const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: '🎬', title: 'Reels', desc: 'Full-screen vertical video content' },
    { icon: '📱', title: 'Stories', desc: '24-hour disappearing content' },
    { icon: '💬', title: 'Messaging', desc: 'Real-time encrypted chat' },
    { icon: '🎮', title: 'Games', desc: 'Multiplayer gaming platform' },
    { icon: '🤖', title: 'AI Features', desc: 'Smart content recommendations' },
    { icon: '👥', title: 'Communities', desc: 'Creator-led communities' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white overflow-hidden">
      <AnimatedBackground />

      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent"
        >
          AntiGravity
        </motion.h1>
        {!isAuthenticated && (
          <div className="flex gap-4">
            <Link to="/login" className="px-6 py-2 border border-indigo-400 rounded-lg hover:bg-indigo-400 hover:text-black transition">
              Login
            </Link>
            <Link to="/register" className="px-6 py-2 bg-indigo-500 rounded-lg hover:bg-indigo-600 transition">
              Sign Up
            </Link>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-4">
            The Next Generation
            <br />
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Social Platform
            </span>
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Experience the future of social media with gravity-defying animations,
            AI-powered features, and an immersive community experience.
          </p>
          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate('/register')}
              className="px-8 py-3 bg-indigo-500 rounded-lg font-semibold hover:bg-indigo-600"
            >
              Get Started
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate('/login')}
              className="px-8 py-3 border-2 border-indigo-400 rounded-lg font-semibold hover:bg-indigo-400 hover:text-black"
            >
              Login
            </motion.button>
          </div>
        </motion.div>

        {/* 3D Floating Elements */}
        <motion.div
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="relative h-96"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur-3xl opacity-30"
          />
          <div className="absolute inset-0 flex items-center justify-center text-8xl">
            ✨
          </div>
        </motion.div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-20">
        <motion.h3
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-4xl font-bold text-center mb-12"
        >
          Powerful Features
        </motion.h3>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/10 backdrop-blur-lg p-6 rounded-xl border border-white/20 hover:border-indigo-400 transition"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
              <p className="text-slate-300">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-7xl mx-auto px-4 py-20 text-center"
      >
        <h3 className="text-4xl font-bold mb-4">Ready to Join AntiGravity?</h3>
        <p className="text-xl text-slate-300 mb-8">
          Join thousands of creators and connect with the world
        </p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={() => navigate('/register')}
          className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg font-semibold"
        >
          Start Creating Today
        </motion.button>
      </motion.div>
    </div>
  );
};

export default Landing;
