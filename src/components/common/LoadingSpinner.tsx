import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  fullHeight?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading data...',
  size = 'md',
  fullHeight = false
}) => {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${fullHeight ? 'min-h-[400px]' : 'py-12'}`}>
      <Loader2 className={`${sizeMap[size]} text-indigo-500 animate-spin`} />
      {message && (
        <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          {message}
        </p>
      )}
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="w-full space-y-3 animate-pulse">
      <div className="h-10 bg-slate-200 dark:bg-zinc-800 rounded-lg w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 bg-slate-100 dark:bg-zinc-800/60 rounded-lg w-full flex items-center px-4 gap-4">
          <div className="w-8 h-8 bg-slate-200 dark:bg-zinc-700 rounded-full" />
          <div className="h-4 bg-slate-200 dark:bg-zinc-700 rounded w-1/4" />
          <div className="h-4 bg-slate-200 dark:bg-zinc-700 rounded w-1/3" />
          <div className="h-4 bg-slate-200 dark:bg-zinc-700 rounded w-1/6 ml-auto" />
        </div>
      ))}
    </div>
  );
};
