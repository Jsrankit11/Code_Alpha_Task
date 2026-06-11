import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Video, MessageSquare, Gamepad2, Users, Eye, ArrowRight, ShieldCheck } from 'lucide-react';
import AnimatedBackground from '../components/AnimatedBackground';

const Landing = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: <Video className="w-8 h-8 text-cyan-400" />, title: 'AntiGravity Reels', desc: 'Immersive vertical video feed with viewport autoplay & music sync.' },
    { icon: <Sparkles className="w-8 h-8 text-pink-500" />, title: 'AI Assistant Core', desc: 'Generate high-impact posts, bios, and captions in a single click.' },
    { icon: <MessageSquare className="w-8 h-8 text-indigo-400" />, title: 'Real-Time Matrix', desc: 'Socket.io messaging featuring live typing states and read receipts.' },
    { icon: <Gamepad2 className="w-8 h-8 text-emerald-400" />, title: 'Arcade Arena', desc: 'Play multiplayer Chess & Tic-Tac-Toe matches in real-time.' },
    { icon: <Users className="w-8 h-8 text-purple-400" />, title: 'Nexus Communities', desc: 'Create hubs, build forum discussions, and launch interactive polls.' },
    { icon: <ShieldCheck className="w-8 h-8 text-yellow-500" />, title: 'Moderator Shield', desc: 'Automated AI content moderation safeguarding positive interactions.' },
  ];

  return (
    <div className="min-h-screen bg-cyber-grid bg-slate-950 text-white relative overflow-hidden font-sans">
      <AnimatedBackground />

      {/* Floating Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[120px] animate-pulse-glow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-purple-500/10 blur-[150px] animate-pulse-glow pointer-events-none" />

      {/* Header Bar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center border-b border-white/5 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2.5 font-bold text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500"
        >
          <span>✨</span>
          <span>AntiGravity</span>
        </motion.div>
        
        <div className="flex gap-4 items-center">
          {isAuthenticated ? (
            <Link to="/home" className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl font-semibold hover:shadow-[0_0_15px_rgba(99,102,241,0.4)] transition flex items-center gap-2">
              <span>Go to Feed</span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="px-5 py-2 text-slate-300 hover:text-white transition font-medium">
                Log In
              </Link>
              <Link to="/register" className="px-5 py-2 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl font-semibold transition">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Content Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-16 grid md:grid-cols-12 gap-12 items-center">
        <motion.div
          className="md:col-span-7 space-y-6 text-left"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles size={12} className="animate-spin-slow" />
            <span>The Social Grid Evolved</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Defy Social
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 neon-text-glow">
              Gravity.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 leading-relaxed max-w-xl">
            Welcome to AntiGravity. Immersive glassmorphism UI, real-time gaming arenas, instant messaging, and AI creative suites combined into a seamless, high-fidelity experience.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <button
              onClick={() => navigate(isAuthenticated ? '/home' : '/register')}
              className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-2xl font-bold transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <span>Initialize Node</span>
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-2xl font-bold transition"
            >
              Access Grid
            </button>
          </div>
        </motion.div>

        {/* 3D-Like Floating Mockup Interface */}
        <motion.div
          className="md:col-span-5 relative flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <div className="absolute w-72 h-72 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 blur-3xl opacity-20 animate-pulse-glow" />
          
          <motion.div
            className="w-full max-w-sm glass-card-neon rounded-2xl p-6 relative border border-white/10 shadow-2xl animate-float"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center font-bold">AG</div>
              <div>
                <p className="font-bold text-sm">charlie_ux</p>
                <p className="text-xxs text-indigo-300">Level 42 • Creator Account</p>
              </div>
            </div>

            <div className="aspect-video rounded-xl bg-slate-950 border border-slate-800 overflow-hidden mb-4 relative flex items-center justify-center">
              <span className="text-slate-500 text-xs">Aesthetic Render Loading...</span>
              <div className="absolute bottom-2 right-2 bg-indigo-500 text-[10px] px-2 py-0.5 rounded font-mono">0.0 G</div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Defying social constraints with the new glassmorphism skin. Truly premium feel. ✨🛰️
            </p>

            <div className="flex justify-between items-center border-t border-white/5 pt-4 text-xs text-slate-400">
              <span>❤️ 2,456 Likes</span>
              <span>💬 412 Comments</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Grid Features */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-28 border-t border-white/5">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">System Core Modules</h2>
          <p className="text-slate-400 text-base md:text-lg">Every module is built with micro-interactions, responsive sizing, and cyberpunk aesthetics.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card rounded-2xl p-6 border border-white/5 hover:border-indigo-500/40 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)] transition-all group"
            >
              <div className="mb-4 bg-slate-900/60 w-14 h-14 rounded-xl flex items-center justify-center group-hover:scale-110 transition duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-300 transition">{feature.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Platform Analytics Display */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-28">
        <div className="glass-card-neon rounded-3xl p-8 md:p-12 border border-white/5 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <h4 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400 neon-text-glow">100k+</h4>
            <p className="text-xs text-slate-400 uppercase tracking-widest mt-2">Active Creators</p>
          </div>
          <div>
            <h4 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500 neon-text-glow">5M+</h4>
            <p className="text-xs text-slate-400 uppercase tracking-widest mt-2">Reels Streamed</p>
          </div>
          <div>
            <h4 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500 neon-text-glow">120k+</h4>
            <p className="text-xs text-slate-400 uppercase tracking-widest mt-2">Games Fought</p>
          </div>
          <div>
            <h4 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400 neon-text-glow">400k+</h4>
            <p className="text-xs text-slate-400 uppercase tracking-widest mt-2">AI Captions Synthesized</p>
          </div>
        </div>
      </div>

      {/* Footer Call to Action */}
      <div className="relative z-10 border-t border-white/5 py-16 text-center text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} AntiGravity. Built with React & Node fallbacks.</p>
          <div className="flex gap-6">
            <span className="hover:text-indigo-400 cursor-pointer">Protocol terms</span>
            <span className="hover:text-indigo-400 cursor-pointer">Privacy core</span>
            <span className="hover:text-indigo-400 cursor-pointer">Security logs</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
