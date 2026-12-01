import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  AlertCircle,
  QrCode,
  Search,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Building,
  UserCheck,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Home,
  User,
  GraduationCap,
  Layers,
  Sun,
  Moon
} from 'lucide-react';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { AttendanceResult } from '../types';

export const AttendanceCheckInPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isDarkMode, toggleTheme } = useTheme();

  const ticketIdFromUrl = searchParams.get('ticketId') || '';
  const eventIdFromUrl = searchParams.get('eventId') || '';

  const [ticketInput, setTicketInput] = useState(ticketIdFromUrl);
  const [eventIdInput, setEventIdInput] = useState(eventIdFromUrl);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'already_marked' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<AttendanceResult | null>(null);
  const [isAlreadyMarked, setIsAlreadyMarked] = useState(false);

  // Helper to extract clean ticketId from URL or JSON payload
  const parseTicketId = (raw: string): string => {
    let clean = raw.trim();
    if (clean.includes('ticketId=')) {
      try {
        const match = clean.match(/[?&]ticketId=([^&]+)/);
        if (match) clean = decodeURIComponent(match[1]);
      } catch {
        // use raw
      }
    } else if (clean.startsWith('{')) {
      try {
        const json = JSON.parse(clean);
        if (json.ticketId) clean = json.ticketId;
      } catch {
        // use raw
      }
    }
    return clean;
  };

  const executeCheckIn = useCallback(async (ticketIdToMark: string, eventIdToVerify?: string) => {
    const cleanId = parseTicketId(ticketIdToMark);
    if (!cleanId) {
      setErrorMessage('Please enter a valid Ticket ID or QR payload.');
      setStatus('error');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await api.markAttendance(cleanId, eventIdToVerify || undefined);
      setResult(res);
      // Backend returns alreadyMarked flag if previously scanned
      const already = (res as any).alreadyMarked === true;
      setIsAlreadyMarked(already);
      setStatus(already ? 'already_marked' : 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Attendance verification failed.';
      setErrorMessage(msg);
      setStatus('error');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto check-in if ticketId is provided in URL
  useEffect(() => {
    document.title = 'Event Flow | QR Attendance Check-In';
    if (ticketIdFromUrl) {
      executeCheckIn(ticketIdFromUrl, eventIdFromUrl);
    }
  }, [ticketIdFromUrl, eventIdFromUrl, executeCheckIn]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCheckIn(ticketInput, eventIdInput);
  };

  const handleReset = () => {
    setTicketInput('');
    setResult(null);
    setStatus('idle');
    setErrorMessage(null);
    setIsAlreadyMarked(false);
  };

  // Safe field getters to guarantee NO "N/A" for available user info and NO "Invalid Date"
  const studentName = result?.studentName || (result as any)?.attendee?.name || (result as any)?.user?.name || 'Registered Student';
  const studentId = result?.studentId || (result as any)?.attendee?.studentId || (result as any)?.user?.studentId || 'N/A';
  const department = result?.department || (result as any)?.attendee?.department || (result as any)?.user?.department || 'General';
  const email = result?.email || (result as any)?.attendee?.email || (result as any)?.user?.email || '';
  const eventTitle = result?.eventTitle || (result as any)?.event?.title || 'Campus Event';
  const clubName = result?.clubName || (result as any)?.event?.club?.name || 'University Club';
  const venue = result?.venue || (result as any)?.event?.venue || 'Campus Venue';
  const ticketId = result?.ticketId || (result as any)?.attendance?.ticketId || parseTicketId(ticketInput);

  const rawDate = result?.markedAt || (result as any)?.scannedAt || (result as any)?.attendance?.scannedAt;
  const formattedTime = (() => {
    if (!rawDate) return new Date().toLocaleTimeString();
    const d = new Date(rawDate);
    return isNaN(d.getTime()) ? new Date().toLocaleTimeString() : `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at ${d.toLocaleTimeString()}`;
  })();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col transition-colors duration-200 relative overflow-hidden">
      {/* Ambient HomePage Colorful Glows */}
      <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[340px] bg-gradient-to-tr from-orange-500/15 via-indigo-500/10 to-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[320px] bg-gradient-to-br from-indigo-500/10 via-pink-500/5 to-orange-500/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 p-2 rounded-xl text-slate-500 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50/70 dark:hover:bg-orange-950/30 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-semibold hidden sm:inline">Back to Portal</span>
          </Link>
          <div className="h-4 w-px bg-slate-200 dark:bg-zinc-800" />
          <div className="flex items-center gap-2.5">
            <Link to="/" className="flex items-center group">
              <img
                src="/logo.png"
                alt="EventFlow"
                className="h-9 w-auto object-contain rounded-xl bg-white/95 px-2 py-0.5 shadow-sm group-hover:scale-105 transition-transform"
              />
            </Link>
            <span className="text-[10px] font-mono font-bold text-orange-600 dark:text-orange-400 px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200/80 dark:border-orange-800/80 animate-soft-pulse">
              CHECK-IN
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-orange-500/50 hover:bg-orange-50/70 dark:hover:bg-orange-950/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Home className="w-3.5 h-3.5 text-orange-500" />
            <span className="hidden sm:inline">Home</span>
          </Link>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 max-w-xl mx-auto w-full relative z-10 animate-fade-up">
        <div className="w-full space-y-6">

          {/* Loading State */}
          {loading && (
            <div className="p-8 rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-xl text-center space-y-4 animate-in fade-in">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
                <RefreshCw className="w-8 h-8 animate-spin" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  Verifying Ticket & Marking Attendance...
                </h2>
                <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 mt-1">
                  Connecting to EventFlow server to register presence
                </p>
              </div>
            </div>
          )}

          {/* Success / Already Marked Confirmation Card */}
          {!loading && result && (status === 'success' || status === 'already_marked') && (
            <div className="rounded-3xl bg-white dark:bg-[#121217] border border-emerald-500/40 dark:border-emerald-500/30 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              {/* Header Banner */}
              <div
                className={`p-6 sm:p-7 text-white ${
                  isAlreadyMarked
                    ? 'bg-gradient-to-r from-amber-600 to-amber-700'
                    : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg">
                    {isAlreadyMarked ? (
                      <ShieldCheck className="w-7 h-7 text-white" />
                    ) : (
                      <CheckCircle2 className="w-7 h-7 text-white" />
                    )}
                  </div>
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-white/25 text-white mb-1">
                      {isAlreadyMarked ? 'ALREADY RECORDED' : 'CHECK-IN CONFIRMED'}
                    </span>
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                      {isAlreadyMarked ? 'Attendance Already Verified' : 'Attendance Marked Successfully!'}
                    </h1>
                  </div>
                </div>
                <p className="text-xs text-white/90 font-mono">
                  {isAlreadyMarked
                    ? 'This attendee was already marked PRESENT earlier.'
                    : 'Attendee presence has been successfully registered in the database.'}
                </p>
              </div>

              {/* Attendee Details Body */}
              <div className="p-6 sm:p-7 space-y-6">
                {/* Student Info Box */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold block">
                        STUDENT NAME
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100">
                        {studentName}
                      </h2>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      PRESENT
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200/80 dark:border-zinc-800/80 text-xs">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Student ID</span>
                      <strong className="text-slate-800 dark:text-zinc-200 font-mono">{studentId}</strong>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono text-slate-400 block uppercase">Department</span>
                      <span className="text-slate-700 dark:text-zinc-300 font-medium">{department}</span>
                    </div>

                    {email && (
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-[10px] font-mono text-slate-400 block uppercase">Email</span>
                        <span className="text-slate-700 dark:text-zinc-300 truncate block font-mono text-[11px]">{email}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Event Logistics Box */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 space-y-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-zinc-500 font-semibold block">
                      EVENT DETAILS
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                      {eventTitle}
                    </h3>
                  </div>

                  <div className="space-y-2 text-xs font-medium text-slate-600 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      <Building className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{clubName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="font-mono text-slate-700 dark:text-zinc-300">
                        Check-in Time: {formattedTime}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ticket ID Bar */}
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-xs font-mono">
                  <span className="text-slate-500 dark:text-zinc-400">Ticket ID:</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 tracking-wider">
                    {ticketId}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Check In Another Student</span>
                  </button>

                  <Link
                    to="/"
                    className="py-3 px-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <Home className="w-4 h-4" />
                    <span>Back to Portal</span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Error Card */}
          {!loading && status === 'error' && (
            <div className="rounded-3xl bg-white dark:bg-[#121217] border border-rose-300 dark:border-rose-900 shadow-2xl p-6 sm:p-7 space-y-4 animate-in zoom-in-95">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                    Check-in Verification Failed
                  </h2>
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-mono mt-1">
                    {errorMessage || 'Ticket could not be verified. It may be invalid or belongs to another event.'}
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors"
                >
                  Try Again / Re-enter Ticket
                </button>
                <Link
                  to="/"
                  className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold text-xs text-center transition-colors"
                >
                  Return Home
                </Link>
              </div>
            </div>
          )}

          {/* Manual Input Form (shown when idle or below result) */}
          {!loading && status === 'idle' && (
            <div className="rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-xl p-6 sm:p-8 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm">
                  <QrCode className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  Event Attendance Check-in
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Scan a student's ticket QR code or enter their Ticket ID manually
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-semibold uppercase text-slate-500 dark:text-zinc-400">
                    Ticket ID or Check-in URL
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={ticketInput}
                      onChange={(e) => setTicketInput(e.target.value)}
                      placeholder="e.g. TICKET_A1B2C3D4 or paste URL / payload"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono text-slate-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/40 outline-none"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-semibold uppercase text-slate-500 dark:text-zinc-400">
                    Event ID (Optional Filter)
                  </label>
                  <input
                    type="text"
                    value={eventIdInput}
                    onChange={(e) => setEventIdInput(e.target.value)}
                    placeholder="Leave empty to auto-match any event"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono text-slate-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !ticketInput.trim()}
                  className="w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Mark Student Present</span>
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 text-center">
                <p className="text-[11px] font-mono text-slate-400">
                  Tip: Point a smartphone camera at the downloaded ticket QR code to open this page and auto-check in!
                </p>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};
