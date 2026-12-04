import React from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  Building,
  Tag,
  AlertCircle,
  Ticket,
  X,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { BackendEvent, Club } from '../../types';
import { computeMemberFee, formatFeeAmount } from '../../utils/feeDiscount';

interface EventDetailsModalProps {
  event: BackendEvent | null;
  club?: Club | null;
  isOpen: boolean;
  onClose: () => void;
  onRegister: (event: BackendEvent) => void;
  isRegistering?: boolean;
  isClubMember?: boolean;
}

export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({
  event,
  club,
  isOpen,
  onClose,
  onRegister,
  isRegistering = false,
  isClubMember = false,
}) => {
  if (!isOpen || !event) return null;

  const isCompleted = event.status === 'COMPLETED';
  const { originalFee, finalFee, discountAmount, isFree, hasDiscount } = computeMemberFee(
    event.registrationFee,
    isClubMember
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Dialog container */}
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner image or fallback with close button */}
        <div className="relative h-52 sm:h-64 w-full bg-gradient-to-tr from-indigo-950 via-slate-900 to-indigo-900 overflow-hidden">
          {event.bannerImage ? (
            <img
              src={event.bannerImage}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-indigo-300">
              <Calendar className="w-12 h-12 stroke-1 opacity-60 mb-2" />
              <span className="font-mono text-xs uppercase tracking-widest text-indigo-200/70">
                EventFlow Campus Event
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#121217] via-transparent to-black/40" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md transition-all shadow-md z-20"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badge overlays on top of banner */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider backdrop-blur-md border ${
                isCompleted
                  ? 'bg-blue-500/20 text-blue-300 border-blue-400/30'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
              }`}
            >
              {event.status}
            </span>

            {event.category && (
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-white/10 text-white border border-white/20 backdrop-blur-md">
                {event.category}
              </span>
            )}
          </div>

          {/* Club Pill bottom left of banner */}
          {club && (
            <div className="absolute bottom-4 left-4 flex items-center gap-2.5 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-white/10 text-white">
              {club.profileImage ? (
                <img
                  src={club.profileImage}
                  alt={club.name}
                  className="w-6 h-6 rounded-lg object-cover ring-1 ring-white/30"
                />
              ) : (
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {club.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-semibold">{club.name}</span>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[calc(85vh-200px)] overflow-y-auto">
          {/* Title & Fee */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-50 tracking-tight">
                {event.title}
              </h2>
              <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-indigo-500" />
                <span>Organized by {club?.name || 'University Club'}</span>
              </p>
            </div>

            <div className="shrink-0 px-4 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 text-right sm:text-center">
              <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 block uppercase font-semibold">
                Entry Fee
              </span>
              {hasDiscount ? (
                <div className="space-y-0.5">
                  <div className="flex items-center justify-end sm:justify-center gap-1.5">
                    <span className="text-xs font-mono line-through text-slate-400">
                      ৳{formatFeeAmount(originalFee)}
                    </span>
                    <strong className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                      ৳{formatFeeAmount(finalFee)}
                    </strong>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    10% Member Discount (-৳{formatFeeAmount(discountAmount)})
                  </span>
                </div>
              ) : (
                <strong className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
                  {isFree ? 'FREE' : `৳${formatFeeAmount(originalFee)}`}
                </strong>
              )}
            </div>
          </div>

          {/* Key Event Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-100 dark:border-zinc-800/80">
            <div className="flex items-center gap-3 text-xs font-mono text-slate-700 dark:text-zinc-300">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-sans">Date</span>
                <span className="font-semibold">{new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-slate-700 dark:text-zinc-300">
              <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-sans">Time</span>
                <span className="font-semibold">{event.time}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-slate-700 dark:text-zinc-300">
              <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] text-slate-400 block font-sans">Venue</span>
                <span className="font-semibold truncate block" title={event.venue}>
                  {event.venue || 'TBA'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-slate-700 dark:text-zinc-300">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-sans">Capacity</span>
                <span className="font-semibold">{event.capacity} seats</span>
              </div>
            </div>
          </div>

          {/* Registration Deadline Warning Banner */}
          {event.registrationDeadline && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-mono flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <span className="font-medium">Registration Closes:</span>
              </span>
              <strong className="font-bold">
                {new Date(event.registrationDeadline).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </strong>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
              About This Event
            </h4>
            <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {event.description || 'No detailed description provided for this campus event.'}
            </p>
          </div>

          {/* Tags */}
          {event.tags && event.tags.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
                Categories & Topics
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-xl text-xs bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono border border-slate-200/60 dark:border-zinc-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-900/40 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-medium transition-colors"
          >
            Close
          </button>

          {isCompleted ? (
            <span className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-400 text-xs font-mono font-medium">
              Event Concluded
            </span>
          ) : (
            <button
              type="button"
              disabled={isRegistering}
              onClick={() => onRegister(event)}
              className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Ticket className="w-4 h-4" />
              <span>
                {isRegistering
                  ? 'Processing Registration...'
                  : isFree
                    ? 'Register for Event (FREE)'
                    : hasDiscount
                      ? `Register for Event (৳${formatFeeAmount(finalFee)} • 10% Off)`
                      : `Register for Event (৳${formatFeeAmount(originalFee)})`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
