import React, { useState } from 'react';
import {
  X,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Search,
  UserCheck,
  Building,
  Calendar,
  Sparkles,
  RefreshCw,
  Camera
} from 'lucide-react';
import { api } from '../../services/api';
import { AttendanceResult } from '../../types';

interface AttendanceCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTicketId?: string;
  initialEventId?: string;
}

export const AttendanceCheckInModal: React.FC<AttendanceCheckInModalProps> = ({
  isOpen,
  onClose,
  initialTicketId = '',
  initialEventId,
}) => {
  const [ticketInput, setTicketInput] = useState(initialTicketId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attendanceResult, setAttendanceResult] = useState<AttendanceResult | null>(null);

  if (!isOpen) return null;

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAttendanceResult(null);

    let parsedTicketId = ticketInput.trim();
    if (!parsedTicketId) {
      setError('Please provide a Ticket ID or paste the QR Code payload.');
      return;
    }

    // Defensive parsing: If user pasted a URL with ?ticketId=... or raw JSON payload
    if (parsedTicketId.includes('ticketId=')) {
      try {
        const match = parsedTicketId.match(/[?&]ticketId=([^&]+)/);
        if (match) parsedTicketId = decodeURIComponent(match[1]);
      } catch {
        // use raw string
      }
    } else if (parsedTicketId.startsWith('{')) {
      try {
        const json = JSON.parse(parsedTicketId);
        if (json.ticketId) {
          parsedTicketId = json.ticketId;
        }
      } catch {
        // use raw string
      }
    }

    setLoading(true);
    try {
      const result = await api.markAttendance(parsedTicketId, initialEventId);
      setAttendanceResult(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to mark attendance';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetForNext = () => {
    setTicketInput('');
    setAttendanceResult(null);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-lg bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                Attendance Check-in Scanner
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                Verify Ticket ID and mark student presence
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Form */}
          <form onSubmit={handleMarkAttendance} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-semibold uppercase text-slate-500 dark:text-zinc-400">
                Ticket ID or QR Code Payload
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={ticketInput}
                  onChange={(e) => setTicketInput(e.target.value)}
                  placeholder="e.g. TICKET_A1B2C3D4 or paste QR payload..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono text-slate-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  autoFocus
                />
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Marking Presence...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Verify Ticket & Mark Attendance</span>
                </>
              )}
            </button>
          </form>

          {/* Success Result Confirmation Card */}
          {attendanceResult && (() => {
            const studentName = attendanceResult.studentName || (attendanceResult as any).attendee?.name || (attendanceResult as any).user?.name || 'Registered Student';
            const studentId = attendanceResult.studentId || (attendanceResult as any).attendee?.studentId || (attendanceResult as any).user?.studentId || 'N/A';
            const department = attendanceResult.department || (attendanceResult as any).attendee?.department || (attendanceResult as any).user?.department || 'General';
            const eventTitle = attendanceResult.eventTitle || (attendanceResult as any).event?.title || 'Campus Event';
            const ticketId = attendanceResult.ticketId || (attendanceResult as any).attendance?.ticketId || ticketInput;
            const rawDate = attendanceResult.markedAt || (attendanceResult as any).scannedAt || (attendanceResult as any).attendance?.scannedAt;
            const formattedTime = (() => {
              if (!rawDate) return new Date().toLocaleTimeString();
              const d = new Date(rawDate);
              return isNaN(d.getTime()) ? new Date().toLocaleTimeString() : d.toLocaleTimeString();
            })();

            return (
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 space-y-3.5 animate-in zoom-in-95">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                      Present: {studentName} marked attended for {eventTitle}
                    </h4>
                    <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {attendanceResult.alreadyMarked
                        ? 'This ticket was already marked attended previously.'
                        : attendanceResult.certificateSent
                          ? `Official participation certificate (PNG) sent to ${attendanceResult.email || 'student email'}!`
                          : 'Attendance successfully registered in EventFlow database.'}
                    </p>
                  </div>
                </div>

                {/* Attendee Details Grid */}
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-white/60 dark:bg-zinc-900/60 border border-emerald-200/60 dark:border-emerald-900/60 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Student ID</span>
                    <strong className="text-slate-800 dark:text-zinc-200">{studentId}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Department</span>
                    <span className="text-slate-700 dark:text-zinc-300">{department}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Ticket ID</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">{ticketId}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Time Checked In</span>
                    <span className="text-slate-700 dark:text-zinc-300">
                      {formattedTime}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetForNext}
                  className="w-full py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 text-xs font-semibold transition-colors"
                >
                  Scan Next Ticket
                </button>
              </div>
            );
          })()}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            Close Scanner
          </button>
        </div>
      </div>
    </div>
  );
};
