import React from 'react';
import { EventStatus } from '../../types';

interface BadgeProps {
  status: EventStatus | 'ACTIVE' | 'UNASSIGNED' | 'SUCCESS' | 'PENDING' | 'REFUNDED' | string;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, size = 'sm', className = '' }) => {
  const normalized = status.toUpperCase();

  const getStyle = () => {
    switch (normalized) {
      case 'PUBLISHED':
      case 'SUCCESS':
      case 'ACTIVE':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
      
      case 'PENDING_APPROVAL':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40 animate-soft-pulse';

      case 'PENDING':
        return 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30';

      case 'DRAFT':
        return 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-400 border-zinc-500/30';

      case 'CANCELLED':
      case 'REFUNDED':
        return 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30';

      case 'COMPLETED':
        return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30';

      case 'UNASSIGNED':
        return 'bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30 border-dashed';

      default:
        return 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30';
    }
  };

  const getLabel = () => {
    switch (normalized) {
      case 'PENDING_APPROVAL':
        return 'Pending Super Admin Approval';
      case 'PUBLISHED':
        return 'Published';
      case 'DRAFT':
        return 'Draft';
      case 'CANCELLED':
        return 'Cancelled';
      case 'COMPLETED':
        return 'Completed';
      case 'ACTIVE':
        return 'Active Admin';
      case 'UNASSIGNED':
        return 'Unassigned Admin';
      default:
        return status;
    }
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium border rounded-full font-mono tracking-tight ${sizeClasses} ${getStyle()} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {getLabel()}
    </span>
  );
};
