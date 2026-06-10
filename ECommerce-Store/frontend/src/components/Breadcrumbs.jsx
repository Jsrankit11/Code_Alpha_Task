import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = ({ paths = [] }) => {
  return (
    <nav className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-6 uppercase tracking-wider">
      <Link to="/" className="hover:text-emerald-500 dark:hover:text-emerald-400 flex items-center space-x-1 transition-colors">
        <Home className="h-3.5 w-3.5" />
      </Link>
      
      {paths.map((p, idx) => (
        <React.Fragment key={idx}>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          {p.url ? (
            <Link to={p.url} className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">
              {p.name}
            </Link>
          ) : (
            <span className="text-slate-800 dark:text-slate-200 font-bold truncate max-w-[150px]">
              {p.name}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
