import React, { useState } from 'react';
import { Users, Search, Mail, Phone, CheckCircle2, Clock, Ticket } from 'lucide-react';
import { EventRegistrantRecord } from '../../types';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { formatFeeAmount } from '../../utils/feeDiscount';

interface EventRegistrationsListProps {
  registrants: EventRegistrantRecord[];
  loading: boolean;
  eventTitle?: string;
}

export const EventRegistrationsList: React.FC<EventRegistrationsListProps> = ({
  registrants,
  loading,
  eventTitle,
}) => {
  const [query, setQuery] = useState('');

  const filtered = registrants.filter((reg) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      reg.user?.name?.toLowerCase().includes(q) ||
      reg.user?.email?.toLowerCase().includes(q) ||
      reg.user?.studentId?.toLowerCase().includes(q) ||
      reg.user?.department?.toLowerCase().includes(q) ||
      reg.ticketId?.toLowerCase().includes(q)
    );
  });

  const confirmedCount = registrants.filter((r) => r.status === 'CONFIRMED').length;
  const attendedCount = registrants.filter((r) => r.isAttended).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Registered Students{eventTitle ? ` — ${eventTitle}` : ''}</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70">
              {registrants.length}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono mt-0.5">
            Confirmed: {confirmedCount} • Checked-In (Present): {attendedCount}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by student, ID, ticket..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading registered students..." />
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center bg-slate-50/70 dark:bg-zinc-900/40 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
          {registrants.length === 0
            ? 'No students have registered for this event yet.'
            : 'No registered students match your search query.'}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#121217] rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">
                  <th className="py-3 px-3.5">Student</th>
                  <th className="py-3 px-3.5">ID &amp; Dept</th>
                  <th className="py-3 px-3.5">Ticket ID</th>
                  <th className="py-3 px-3.5">Status &amp; Fee</th>
                  <th className="py-3 px-3.5">Attendance</th>
                  <th className="py-3 px-3.5">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/70 text-xs">
                {filtered.map((reg) => {
                  const amount = Number(reg.paymentAmount || 0);
                  return (
                    <tr key={reg.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/40 transition-colors">
                      <td className="py-3 px-3.5">
                        <div className="font-semibold text-slate-900 dark:text-zinc-100">
                          {reg.user?.name || 'Registered Student'}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Mail className="w-3 h-3 shrink-0" />
                          <span>{reg.user?.email || '—'}</span>
                        </div>
                        {reg.user?.phone && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 font-mono">
                            <Phone className="w-3 h-3 shrink-0" />
                            <span>{reg.user.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-slate-600 dark:text-zinc-300">
                        <div className="font-mono font-semibold text-slate-800 dark:text-zinc-200">
                          {reg.user?.studentId || '—'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {reg.user?.department || 'General'}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 font-mono whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold text-[11px]">
                          <Ticket className="w-3 h-3 shrink-0" />
                          {reg.ticketId}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                            reg.status === 'CONFIRMED'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              : reg.status === 'PENDING'
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {reg.status}
                        </span>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-1">
                          {amount === 0 ? 'FREE' : `৳${formatFeeAmount(amount)}`}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        {reg.isAttended ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>PRESENT</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>Not Yet</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 font-mono text-slate-500 dark:text-zinc-400 text-[11px] whitespace-nowrap">
                        {new Date(reg.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
