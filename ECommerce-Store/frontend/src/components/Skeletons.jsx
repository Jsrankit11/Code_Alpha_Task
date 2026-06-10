import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700/60 p-4 space-y-4 animate-pulse">
      <div className="bg-slate-200 dark:bg-slate-750 pt-[75%] rounded-lg w-full"></div>
      <div className="h-4 bg-slate-200 dark:bg-slate-750 rounded w-2/3"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-750 rounded w-1/3"></div>
      <div className="flex justify-between items-center pt-2">
        <div className="h-6 bg-slate-200 dark:bg-slate-750 rounded w-1/4"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-750 rounded w-1/3"></div>
      </div>
    </div>
  );
};

export const DetailSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-100 dark:border-slate-700/60 animate-pulse">
      <div className="bg-slate-200 dark:bg-slate-750 rounded-lg h-[450px]"></div>
      <div className="space-y-6 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="h-4 bg-slate-200 dark:bg-slate-750 rounded w-1/6"></div>
          <div className="h-8 bg-slate-200 dark:bg-slate-750 rounded w-3/4"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-750 rounded w-1/4"></div>
          <div className="h-10 bg-slate-200 dark:bg-slate-750 rounded w-1/3 mt-6"></div>
          <div className="space-y-2 pt-6">
            <div className="h-3 bg-slate-200 dark:bg-slate-750 rounded w-full"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-750 rounded w-5/6"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-750 rounded w-2/3"></div>
          </div>
        </div>
        <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-700">
          <div className="h-4 bg-slate-200 dark:bg-slate-750 rounded w-1/3"></div>
          <div className="h-12 bg-slate-200 dark:bg-slate-750 rounded w-full"></div>
        </div>
      </div>
    </div>
  );
};

export const GridSkeleton = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {[...Array(count).keys()].map((i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
};
