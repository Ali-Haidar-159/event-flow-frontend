import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building,
  Calendar,
  Shield,
  Search,
  Sparkles,
  Layers,
  AlertCircle,
  Sun,
  Moon,
  X,
  Clock,
  UserPlus,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { Club, BackendEvent } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { SimplifiedEventCard } from '../components/events/SimplifiedEventCard';
import { isUserAdminOfClub } from '../utils/feeDiscount';

export const ClubDetailsPage: React.FC = () => {
  const { clubId } = useParams<{ clubId: string }>();
  const navigate = useNavigate();
  const { currentUser, isAuthChecking } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();

  const [club, setClub] = useState<Club | null>(null);
  const [clubEvents, setClubEvents] = useState<BackendEvent[]>([]);
  const [isMember, setIsMember] = useState(false);
  const [joiningClub, setJoiningClub] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters: Search by name, Free Cost filter, Date filter (preset + specific date)
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free'>('all');
  const [dateTimeFilter, setDateTimeFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    document.title = club ? `Event Flow | ${club.name}` : 'Event Flow | Club Details';
  }, [club]);

  useEffect(() => {
    if (isAuthChecking || !currentUser) return;

    if (!clubId) {
      setError('Club ID not provided.');
      setLoading(false);
      return;
    }

    const loadClubData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [clubData, allEvents, myClubs] = await Promise.all([
          api.getSingleClub(clubId),
          api.getAllEvents().catch(() => [] as BackendEvent[]),
          api.getMyClubs(currentUser.id).catch(() => [])
        ]);

        if (!clubData) {
          setError('Club not found.');
          return;
        }

        setClub(clubData);
        setIsMember((myClubs || []).some((m) => m.clubId === clubData.id));
        const visibleEvents = (allEvents || []).filter(
          (e) =>
            e.clubId === clubData.id &&
            (e.status === 'PUBLISHED' || e.status === 'COMPLETED')
        );
        setClubEvents(visibleEvents);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load club details.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    loadClubData();
  }, [clubId, currentUser, isAuthChecking]);

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] flex items-center justify-center p-6">
        <LoadingSpinner message="Checking session..." />
      </div>
    );
  }

  if (!currentUser) {
    const redirectTarget = `/clubs/${clubId || ''}`;
    return <Navigate to={`/signin?redirect=${encodeURIComponent(redirectTarget)}`} replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] flex items-center justify-center p-6">
        <LoadingSpinner message="Loading club details & events..." />
      </div>
    );
  }

  if (error || !club) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 mb-4 border border-rose-200 dark:border-rose-900">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold mb-2">Club Not Available</h2>
        <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
          {error || 'The requested club could not be found.'}
        </p>
        <button
          onClick={() => navigate('/portal?tab=clubs')}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Clubs</span>
        </button>
      </div>
    );
  }

  const freeEventsCount = clubEvents.filter((e) => {
    const fee = Number(e.registrationFee);
    return isNaN(fee) || fee === 0;
  }).length;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const toLocalYMD = (isoDate: string) => {
    const d = new Date(isoDate);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const filteredEvents = clubEvents.filter((evt) => {
    // 1. Free cost filter
    if (priceFilter === 'free') {
      const fee = Number(evt.registrationFee);
      if (!isNaN(fee) && fee > 0) return false;
    }

    // 2. Date preset filter (upcoming vs past)
    const evtDate = new Date(evt.date);
    if (dateTimeFilter === 'upcoming' && !isNaN(evtDate.getTime())) {
      if (evtDate < todayStart || evt.status === 'COMPLETED') return false;
    }
    if (dateTimeFilter === 'past' && !isNaN(evtDate.getTime())) {
      if (evtDate >= todayStart && evt.status !== 'COMPLETED') return false;
    }

    // 3. Specific calendar date filter
    if (selectedDate) {
      const evtYMD = toLocalYMD(evt.date);
      const isoYMD = evt.date ? evt.date.slice(0, 10) : '';
      if (evtYMD !== selectedDate && isoYMD !== selectedDate) return false;
    }

    // 4. Search by event name (and venue/tags fallback)
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      evt.title.toLowerCase().includes(q) ||
      (evt.category && evt.category.toLowerCase().includes(q)) ||
      (evt.venue && evt.venue.toLowerCase().includes(q)) ||
      (evt.tags && evt.tags.some((t) => t.toLowerCase().includes(q)))
    );
  });

  const hasActiveFilters = Boolean(
    searchQuery.trim() || priceFilter !== 'all' || dateTimeFilter !== 'all' || selectedDate
  );

  const isOwnClubAdmin = isUserAdminOfClub(currentUser, club);

  const handleJoinClub = async () => {
    if (!currentUser || !club || isMember || isOwnClubAdmin) return;
    setJoiningClub(true);
    try {
      await api.joinClub(club.id, currentUser.id);
      setIsMember(true);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to join club');
    } finally {
      setJoiningClub(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setPriceFilter('all');
    setDateTimeFilter('all');
    setSelectedDate('');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 relative overflow-x-hidden transition-colors duration-200">
      {/* Ambient HomePage Colorful Glows */}
      <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[340px] bg-gradient-to-tr from-orange-500/15 via-indigo-500/10 to-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[320px] bg-gradient-to-br from-indigo-500/10 via-pink-500/5 to-orange-500/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="hidden sm:block group">
              <img
                src="/logo.png"
                alt="EventFlow"
                className="h-9 w-auto object-contain rounded-xl bg-white/95 px-2 py-0.5 shadow-sm group-hover:scale-105 transition-transform"
              />
            </Link>
            <button
              onClick={() => navigate('/portal?tab=clubs')}
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors py-2 px-3 rounded-xl hover:bg-orange-50/70 dark:hover:bg-orange-950/30"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Clubs</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <div className="text-right hidden sm:block pl-2 border-l border-slate-200 dark:border-zinc-800">
              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-slate-400 font-mono block">
                {currentUser.email}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 relative z-10 animate-fade-up">
        {/* Club Details Hero Card */}
        <div className="relative group">
          <div className="absolute -inset-0.5 rounded-[28px] bg-gradient-to-r from-orange-500/30 via-pink-500/20 to-indigo-600/30 opacity-60 blur-lg pointer-events-none" />
          <div className="relative p-6 sm:p-8 rounded-3xl bg-white/95 dark:bg-[#121217]/95 backdrop-blur-xl border border-slate-200/90 dark:border-zinc-800/90 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                {club.profileImage ? (
                  <img
                    src={club.profileImage}
                    alt={club.name}
                    className="w-24 h-24 rounded-2xl object-cover ring-2 ring-orange-500/30 shadow-lg shrink-0"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-orange-500 via-orange-600 to-indigo-600 text-white font-black text-3xl flex items-center justify-center shadow-lg shadow-orange-500/30 shrink-0">
                    {club.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60 uppercase animate-soft-pulse">
                      Official Club
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/60 uppercase">
                      Event Flow Directory
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                    {club.name}
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                    {club.description || 'Official student organization registered in Event Flow for organizing campus activities, workshops, and events.'}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-orange-500 shrink-0" />
                      <span>
                        Club Moderator:{' '}
                        <strong className="text-slate-800 dark:text-zinc-200">
                          {club.admin || 'Office of Student Affairs'}
                        </strong>
                      </span>
                    </div>
                    {club.createdAt && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span>Established: {new Date(club.createdAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Club Metrics & Membership Action */}
              <div className="flex flex-col gap-3 shrink-0 min-w-[190px]">
                {isOwnClubAdmin ? (
                  <div
                    title="You are the admin of this club, so you cannot join it as a member"
                    className="px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shadow-sm cursor-default"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Club Admin (Your Club)</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isMember || joiningClub}
                    onClick={handleJoinClub}
                    title={
                      isMember
                        ? 'Only the Club Admin can remove members from this club'
                        : 'Join this club to receive a 10% discount on its paid events'
                    }
                    className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md ${
                      isMember
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default'
                        : 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white shadow-orange-600/25 disabled:opacity-50'
                    }`}
                  >
                    {isMember ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Joined Member (10% Off)</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>{joiningClub ? 'Joining...' : 'Join Club (10% Off Events)'}</span>
                      </>
                    )}
                  </button>
                )}

                <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-50 to-indigo-50/60 dark:from-orange-950/30 dark:to-indigo-950/30 border border-orange-200/60 dark:border-zinc-800 text-center">
                  <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 uppercase block font-bold">
                    Total Events
                  </span>
                  <strong className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-indigo-600 dark:from-orange-400 dark:to-indigo-400 block mt-0.5 font-mono">
                    {clubEvents.length}
                  </strong>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 block">
                    Published & Completed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Club Events Section with Search, Free Cost & Date Filters */}
        <div className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <span>Events by {club.name}</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/60">
                  {filteredEvents.length}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono mt-0.5">
                Search by event name or filter by free entry and date.
              </p>
            </div>

            {/* Search Input by Event Name */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-500/80" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event by name..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none shadow-sm transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Toolbar: Free Cost + Date */}
          <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#121217]/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800/80 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Price Filter: All vs Free Cost */}
              <div className="flex items-center p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200/60 dark:border-zinc-700/50">
                <button
                  type="button"
                  onClick={() => setPriceFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    priceFilter === 'all'
                      ? 'bg-gradient-to-r from-orange-600 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>All Events</span>
                  <span className={`text-[10px] px-1.5 rounded-full font-mono ${
                    priceFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-zinc-700'
                  }`}>
                    {clubEvents.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPriceFilter('free')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    priceFilter === 'free'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Free Cost</span>
                  <span className={`text-[10px] px-1.5 rounded-full font-mono ${
                    priceFilter === 'free' ? 'bg-white/20 text-white' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {freeEventsCount}
                  </span>
                </button>
              </div>

              {/* Date Preset Filter: All Dates / Upcoming / Past */}
              <div className="flex items-center p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200/60 dark:border-zinc-700/50">
                <button
                  type="button"
                  onClick={() => setDateTimeFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    dateTimeFilter === 'all'
                      ? 'bg-white dark:bg-zinc-900 text-orange-600 dark:text-orange-400 shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  All Dates
                </button>
                <button
                  type="button"
                  onClick={() => setDateTimeFilter('upcoming')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                    dateTimeFilter === 'upcoming'
                      ? 'bg-white dark:bg-zinc-900 text-orange-600 dark:text-orange-400 shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>Upcoming</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDateTimeFilter('past')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    dateTimeFilter === 'past'
                      ? 'bg-white dark:bg-zinc-900 text-orange-600 dark:text-orange-400 shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  Completed / Past
                </button>
              </div>
            </div>

            {/* Specific Calendar Date Picker */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900">
                <Calendar className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 hidden sm:inline">
                  Date:
                </span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-xs font-mono text-slate-800 dark:text-zinc-200 outline-none"
                />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 text-xs font-semibold hover:bg-rose-100 transition-colors flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Events Grid */}
          {filteredEvents.length === 0 ? (
            <div className="p-12 text-center bg-white/90 dark:bg-[#121217]/90 rounded-3xl border border-slate-200 dark:border-zinc-800 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-orange-500 flex items-center justify-center mx-auto">
                <Building className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">
                {clubEvents.length === 0
                  ? 'No published or completed events yet'
                  : 'No events match your selected filters'}
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono max-w-md mx-auto">
                {clubEvents.length === 0
                  ? `${club.name} currently does not have any published or completed events.`
                  : 'Try clearing the event name search, Free Cost toggle, or Date filter to view all events.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 text-white text-xs font-bold shadow-md"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredEvents.map((evt) => (
                <SimplifiedEventCard
                  key={evt.id}
                  event={evt}
                  club={club}
                  isClubMember={isMember}
                  onClick={() => navigate(`/events/${evt.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ClubDetailsPage;
