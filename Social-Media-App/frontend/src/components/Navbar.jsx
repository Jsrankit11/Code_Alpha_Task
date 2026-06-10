import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Home, Search, User, LogOut, Flame, Menu, X, MessageCircle, Star, Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 backdrop-blur-lg bg-opacity-80">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/home" className="flex items-center space-x-2 text-2xl font-bold tracking-wider bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
              <motion.div whileHover={{ scale: 1.1, rotate: 10 }}>
                ✨
              </motion.div>
              <span>AntiGravity</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          {userInfo && (
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/home" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors" title="Home Feed">
                <Home className="h-5 w-5" />
                <span>Home</span>
              </Link>
              <Link to="/reels" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors" title="Reels">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity }}>
                  📽️
                </motion.div>
                <span>Reels</span>
              </Link>
              <Link to="/messages" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors" title="Messages">
                <MessageCircle className="h-5 w-5" />
                <span>Messages</span>
              </Link>
              <Link to="/games" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors" title="Games">
                <Gamepad2 className="h-5 w-5" />
                <span>Games</span>
              </Link>
              <Link to="/communities" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors" title="Communities">
                <Star className="h-5 w-5" />
                <span>Communities</span>
              </Link>
              <Link to={`/profile/${userInfo._id}`} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors" title="My Profile">
                <img src={userInfo.avatar} alt={userInfo.username} className="w-6 h-6 rounded-full object-cover ring-2 ring-indigo-200" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{userInfo.username}</span>
              </Link>
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={handleLogout}
                className="text-slate-400 hover:text-red-500 transition-colors"
                title="Log Out"
              >
                <LogOut className="h-5 w-5" />
              </motion.button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && userInfo && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden pb-4 space-y-2"
          >
            <Link to="/home" className="block p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
              Home
            </Link>
            <Link to="/reels" className="block p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
              Reels
            </Link>
            <Link to="/messages" className="block p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
              Messages
            </Link>
            <Link to="/games" className="block p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
              Games
            </Link>
            <Link to="/communities" className="block p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
              Communities
            </Link>
            <Link to={`/profile/${userInfo._id}`} className="block p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="w-full text-left p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 rounded"
            >
              Logout
            </button>
          </motion.div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
