import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ThemeContext } from '../context/ThemeContext';
import { ShoppingBag, User, LogOut, Sun, Moon, Search, LayoutDashboard, Menu, X, Landmark } from 'lucide-react';

const Navbar = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/login');
  };

  return (
    <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60 sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 text-xl font-extrabold tracking-wider text-slate-800 dark:text-white">
              <span className="bg-emerald-500 text-white rounded-lg p-1.5 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span className="hidden sm:inline font-bold">AlphaShop</span>
            </Link>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-8 relative">
            <input
              type="text"
              placeholder="Search Apple, Amazon, Sony..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-emerald-400 text-slate-800 dark:text-slate-200"
            />
            <button type="submit" className="absolute left-3 top-2.5 text-slate-400 hover:text-emerald-500">
              <Search className="h-4.5 w-4.5" />
            </button>
          </form>

          {/* Action Icons */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/shop" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-500 dark:hover:text-emerald-400">
              Shop
            </Link>
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="text-slate-600 dark:text-slate-300 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Shopping Cart */}
            <Link to="/cart" className="relative text-slate-600 dark:text-slate-300 hover:text-emerald-500 dark:hover:text-emerald-400">
              <ShoppingBag className="h-5.5 w-5.5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-emerald-500 text-white text-xxs font-extrabold rounded-full h-4.5 w-4.5 flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile Dropdown */}
            {userInfo ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-1.5 hover:text-emerald-500 dark:hover:text-emerald-400 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  <User className="h-5 w-5" />
                  <span className="text-sm">{userInfo.name.split(' ')[0]}</span>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-3 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl py-1.5 z-50 ring-1 ring-black/5 dark:ring-white/5 border border-slate-100 dark:border-slate-700">
                    <Link
                      to="/dashboard"
                      onClick={() => setShowDropdown(false)}
                      className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-semibold text-slate-750 dark:text-slate-200"
                    >
                      User Dashboard
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setShowDropdown(false)}
                      className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-semibold text-slate-750 dark:text-slate-200"
                    >
                      My Orders
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setShowDropdown(false)}
                      className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-semibold text-slate-750 dark:text-slate-200"
                    >
                      Edit Profile
                    </Link>
                    {userInfo.isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setShowDropdown(false)}
                        className="block px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-bold text-emerald-500 flex items-center space-x-2 border-t border-slate-100 dark:border-slate-700 mt-1.5 pt-2"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-semibold text-red-500 border-t border-slate-100 dark:border-slate-750 mt-1 pt-2"
                    >
                      <LogOut className="h-3.5 w-3.5 inline mr-1.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex items-center space-x-1 hover:text-emerald-500 dark:hover:text-emerald-400 text-slate-600 dark:text-slate-300 font-semibold">
                <User className="h-5 w-5" />
                <span className="text-sm">Sign In</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Icon */}
          <div className="md:hidden flex items-center space-x-4">
            <button onClick={toggleTheme} className="text-slate-600 dark:text-slate-300">
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link to="/cart" className="relative text-slate-600 dark:text-slate-300">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-emerald-500 text-white text-[9px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 dark:text-slate-300"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 space-y-4 shadow-lg">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-xs text-slate-800 dark:text-slate-200"
            />
            <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          </form>

          <div className="space-y-2 font-semibold">
            <Link to="/shop" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm">
              Shop
            </Link>
            
            {userInfo ? (
              <>
                <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm">
                  User Dashboard
                </Link>
                <Link to="/orders" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm">
                  My Orders
                </Link>
                <Link to="/profile" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm">
                  My Profile
                </Link>
                {userInfo.isAdmin && (
                  <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 text-sm">
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-lg text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm border-t border-slate-100 dark:border-slate-800 mt-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-850 dark:text-slate-200 text-sm">
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
