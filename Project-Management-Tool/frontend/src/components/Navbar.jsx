import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, LogOut, Kanban } from 'lucide-react';

const Navbar = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 flex-row">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 text-xl font-bold tracking-wider text-indigo-400">
              <Kanban className="h-6 w-6" />
              <span>AlphaPM</span>
            </Link>
          </div>

          {userInfo && (
            <div className="flex items-center space-x-6">
              <Link to="/" className="hover:text-indigo-400 font-medium flex items-center space-x-1">
                <LayoutDashboard className="h-5 w-5" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              
              <div className="flex items-center space-x-2 border-l border-slate-700 pl-6">
                <img src={userInfo.avatar} alt={userInfo.username} className="w-7 h-7 rounded-full object-cover ring-2 ring-indigo-500/20" />
                <span className="text-sm font-semibold text-slate-200 hidden sm:inline">{userInfo.username}</span>
              </div>

              <button
                onClick={handleLogout}
                className="text-slate-400 hover:text-red-400 transition-colors flex items-center space-x-1"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
