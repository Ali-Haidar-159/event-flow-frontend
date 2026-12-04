import React from 'react';
import { Calendar, Clock, ArrowRight, Building, Sparkles } from 'lucide-react';
import { BackendEvent, Club } from '../../types';
import { computeMemberFee, formatFeeAmount } from '../../utils/feeDiscount';

interface SimplifiedEventCardProps {
  event: BackendEvent;
  club?: Club | null;
  onClick: () => void;
  matchPercent?: number;
  isClubMember?: boolean;
}

export const SimplifiedEventCard: React.FC<SimplifiedEventCardProps> = ({
  event,
  club,
  onClick,
  matchPercent,
  isClubMember = false,
}) => {
  const isCompleted = event.status === 'COMPLETED';
  const { originalFee, finalFee, isFree, hasDiscount } = computeMemberFee(
    event.registrationFee,
    isClubMember
  );

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className="cursor-pointer group relative bg-white/95 dark:bg-[#121217]/95 backdrop-blur-sm border border-slate-200/80 dark:border-zinc-800/80 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:border-orange-500/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle background glow on hover */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-orange-500/10 to-indigo-500/10 rounded-full blur-2xl pointer-events-none group-hover:from-orange-500/20 group-hover:to-indigo-500/20 transition-all" />

      <div className="space-y-3.5 relative z-10">
        {/* Top bar: Category badge & Status badge */}
        <div className="flex items-center justify-between gap-2">
          {event.category ? (
            <span className="px-2.5 py-1 rounded-xl text-[11px] font-mono font-semibold bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/50 truncate max-w-[170px]">
              {event.category}
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-xl text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-zinc-800">
              Campus Event
            </span>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {typeof matchPercent === 'number' && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-gradient-to-r from-orange-500/15 to-indigo-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30 inline-flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-orange-500" />
                <span>{matchPercent}% Match</span>
              </span>
            )}
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                isCompleted
                  ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              }`}
            >
              {event.status}
            </span>
          </div>
        </div>

        {/* Event Title */}
        <h3 className="font-bold text-base text-slate-900 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug">
          {event.title}
        </h3>

        {/* Hosting Club Name */}
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
          {club?.profileImage ? (
            <img
              src={club.profileImage}
              alt={club.name}
              className="w-5 h-5 rounded-md object-cover ring-1 ring-slate-200 dark:ring-zinc-700 shrink-0"
            />
          ) : (
            <div className="w-5 h-5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0">
              <Building className="w-3 h-3" />
            </div>
          )}
          <span className="font-medium truncate">
            {club?.name || 'University Club'}
          </span>
        </div>

        {/* Date & Time */}
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-zinc-400 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
          <Calendar className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          <span>
            {new Date(event.date).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
          <span>•</span>
          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{event.time}</span>
        </div>
      </div>

      {/* Card Footer: Fee & Click indicator */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-3 relative z-10">
        <div>
          <span className="text-[10px] font-mono text-slate-400 block leading-none mb-1">
            REGISTRATION FEE
          </span>
          {hasDiscount ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-mono line-through text-slate-400">
                ৳{formatFeeAmount(originalFee)}
              </span>
              <span className="font-bold font-mono text-sm text-emerald-600 dark:text-emerald-400">
                ৳{formatFeeAmount(finalFee)}
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                -10%
              </span>
            </div>
          ) : (
            <span className="font-bold font-mono text-sm text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-indigo-600 dark:from-orange-400 dark:to-indigo-400">
              {isFree ? 'FREE' : `৳${formatFeeAmount(originalFee)}`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-xs font-semibold text-slate-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
          <span>Details</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </div>
  );
};
