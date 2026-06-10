import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Search as SearchIcon, UserPlus, UserCheck } from 'lucide-react';

const Search = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/api/users/search?query=${query}`);
        setResults(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <div className="bg-slate-50 min-h-screen flex-1 py-8 px-4">
      <div className="max-w-md mx-auto space-y-6">
        <h1 className="text-xl font-bold text-slate-800 pl-1">Find Creators</h1>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Type a username..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-1 focus:ring-purple-400 text-sm"
          />
          <SearchIcon className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="flex justify-center py-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
          </div>
        )}

        {/* Search Results list */}
        {!loading && query && results.length === 0 && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-slate-400 text-sm">
            No matching users found.
          </div>
        )}

        <div className="space-y-3">
          {results.map((user) => (
            <div
              key={user._id}
              className="bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between shadow-sm"
            >
              <Link to={`/profile/${user._id}`} className="flex items-center space-x-3 group">
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-50"
                />
                <div>
                  <div className="font-semibold text-slate-800 text-sm group-hover:text-purple-600">
                    @{user.username}
                  </div>
                  <p className="text-xxs text-slate-400 line-clamp-1 w-44">{user.bio || 'Developer'}</p>
                </div>
              </Link>

              <Link
                to={`/profile/${user._id}`}
                className="bg-slate-100 hover:bg-purple-600 hover:text-white text-slate-700 font-bold uppercase tracking-wider py-1.5 px-3 rounded text-xxs flex items-center space-x-1"
              >
                <span>View Profile</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Search;
