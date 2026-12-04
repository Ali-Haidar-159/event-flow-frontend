import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Building,
  Users,
  Shield,
  Ticket,
  AlertCircle,
  CheckCircle2,
  Share2,
  Tag,
  Trash2,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { BackendEvent, Club, EventStatus, TicketInfo, EventRegistrantRecord } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { BkashPaymentModal } from '../components/payment/BkashPaymentModal';
import { EventTicketModal } from '../components/ticket/EventTicketModal';
import { EventRegistrationsList } from '../components/events/EventRegistrationsList';
import { computeMemberFee, formatFeeAmount, isUserAdminOfClub } from '../utils/feeDiscount';

export const EventDetailsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, superAdmin, isAuthChecking } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();

  const navState = (location.state as { from?: string; backTo?: string } | null) || null;
  const isSuperAdminView = Boolean(superAdmin) && (!currentUser || navState?.from === 'super-admin');
  const [event, setEvent] = useState<BackendEvent | null>(null);
  const [club, setClub] = useState<Club | null>(null);
  const isAdminView =
    !isSuperAdminView &&
    Boolean(currentUser?.role === 'ADMIN') &&
    (navState?.from === 'admin' || isUserAdminOfClub(currentUser, club || (event?.clubId ? { id: event.clubId } : null)));
  const canViewRegistrants = isSuperAdminView || isAdminView;
  const backTarget = isSuperAdminView
    ? (navState?.backTo || '/super-admin?tab=events')
    : isAdminView || navState?.from === 'admin'
      ? (navState?.backTo || '/admin')
      : '/portal';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Admin Event Registrations state
  const [registrants, setRegistrants] = useState<EventRegistrantRecord[]>([]);
  const [loadingRegistrants, setLoadingRegistrants] = useState(false);
  const [isRegistrantsModalOpen, setIsRegistrantsModalOpen] = useState(false);

  // Super Admin governance state
  const [govUpdating, setGovUpdating] = useState(false);
  const [govNotice, setGovNotice] = useState<string | null>(null);

  // Student club membership state (10% event fee discount for joined club members)
  const [joinedClubIds, setJoinedClubIds] = useState<Set<string>>(new Set());
  const [joiningClub, setJoiningClub] = useState(false);

  // Registration & Payment state
  const [isRegistering, setIsRegistering] = useState(false);
  const [isBkashOpen, setIsBkashOpen] = useState(false);
  const [bkashPaymentSession, setBkashPaymentSession] = useState<{
    paymentId: string;
    amount: number;
  } | null>(null);

  // Ticket modal state
  const [generatedTicket, setGeneratedTicket] = useState<TicketInfo | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    document.title = event ? `Event Flow | ${event.title}` : 'Event Flow | Event Details';
  }, [event]);

  useEffect(() => {
    if (isAuthChecking || (!currentUser && !superAdmin)) return;

    if (!eventId) {
      setError('Event ID not provided');
      setLoading(false);
      return;
    }

    const loadEventDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const [eventData, allClubs, myMemberships] = await Promise.all([
          api.getSingleEvent(eventId),
          api.getAllClubs().catch(() => [] as Club[]),
          currentUser ? api.getMyClubs(currentUser.id).catch(() => []) : Promise.resolve([])
        ]);

        if (!eventData) {
          setError('Event not found.');
          return;
        }

        setEvent(eventData);
        const hostClub = allClubs.find((c) => c.id === eventData.clubId);
        setClub(hostClub || null);
        setJoinedClubIds(new Set((myMemberships || []).map((m) => m.clubId)));

        const shouldLoadRegistrants =
          isSuperAdminView ||
          (Boolean(currentUser?.role === 'ADMIN') &&
            (navState?.from === 'admin' || isUserAdminOfClub(currentUser, hostClub || { id: eventData.clubId })));
        const actingUserId = isSuperAdminView ? superAdmin?.id : currentUser?.id;

        if (shouldLoadRegistrants) {
          setLoadingRegistrants(true);
          try {
            const regs = await api.getEventRegistrations(eventData.id, actingUserId);
            setRegistrants(regs);
          } catch (regErr) {
            console.error('Failed to load event registrants:', regErr);
          } finally {
            setLoadingRegistrants(false);
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load event details';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    loadEventDetails();
  }, [eventId, currentUser, superAdmin, isAuthChecking]);

  const handleSuperAdminStatusChange = async (newStatus: EventStatus) => {
    if (!event) return;
    setGovUpdating(true);
    try {
      const updated = await api.updateEvent(event.id, { status: newStatus });
      setEvent(updated);
      setGovNotice(`Event status updated to ${newStatus}.`);
      setTimeout(() => setGovNotice(null), 3500);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update event status');
    } finally {
      setGovUpdating(false);
    }
  };

  const handleSuperAdminDeleteEvent = async () => {
    if (!event) return;
    if (!window.confirm(`Are you sure you want to delete "${event.title}"? This action cannot be undone.`)) {
      return;
    }
    setGovUpdating(true);
    try {
      await api.deleteEvent(event.id);
      navigate(backTarget, { replace: true });
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to delete event');
      setGovUpdating(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleInitiateRegister = async () => {
    if (!event) return;

    if (!currentUser) {
      alert('Please sign in or create an account to register for events.');
      navigate('/');
      return;
    }

    setIsRegistering(true);
    try {
      const regResult = await api.eventRegister(event.id, currentUser.id);
      const fee = Number(event.registrationFee);

      // Check if event is free or already confirmed
      if (regResult.registrationStatus === 'CONFIRMED' || isNaN(fee) || fee === 0) {
        const ticketId = regResult.ticketId || `TICKET_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        const checkInUrl = `${window.location.origin}/check-in?ticketId=${encodeURIComponent(ticketId)}&eventId=${encodeURIComponent(event.id)}`;

        const ticketData: TicketInfo = {
          ticketId,
          eventId: event.id,
          eventTitle: event.title,
          clubName: club?.name || 'University Club',
          attendeeName: currentUser.name,
          studentId: currentUser.studentId || undefined,
          email: currentUser.email,
          department: currentUser.department || undefined,
          venue: event.venue,
          date: new Date(event.date).toLocaleDateString(),
          time: event.time,
          registrationStatus: 'CONFIRMED',
          transactionId: regResult.transactionId || `FREE_ENTRY_${Date.now().toString(36).toUpperCase()}`,
          amountPaid: 0,
          generatedAt: new Date().toISOString(),
          qrPayload: checkInUrl
        };

        setGeneratedTicket(ticketData);
        setIsTicketModalOpen(true);
        return;
      }

      // Paid event: launch mock bKash modal with backend-calculated fee (includes 10% member discount if joined)
      if (regResult.paymentId) {
        const payableAmount =
          typeof regResult.amount === 'number' && !Number.isNaN(regResult.amount)
            ? regResult.amount
            : Number(regResult.amount) || finalFee;
        setBkashPaymentSession({
          paymentId: regResult.paymentId,
          amount: payableAmount
        });
        setIsBkashOpen(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      alert(msg);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleBkashSuccess = async (result: { paymentId: string; transactionId: string }) => {
    setIsBkashOpen(false);
    if (!event || !currentUser || !bkashPaymentSession) return;

    try {
      const verifyRes = await api.verifyPayment(result.paymentId, result.transactionId);
      const ticketId = verifyRes.ticketId || `TICKET_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const checkInUrl = `${window.location.origin}/check-in?ticketId=${encodeURIComponent(ticketId)}&eventId=${encodeURIComponent(event.id)}`;

      const ticketData: TicketInfo = {
        ticketId,
        eventId: event.id,
        eventTitle: event.title,
        clubName: club?.name || 'University Club',
        attendeeName: currentUser.name,
        studentId: currentUser.studentId || undefined,
        email: currentUser.email,
        department: currentUser.department || undefined,
        venue: event.venue,
        date: new Date(event.date).toLocaleDateString(),
        time: event.time,
        registrationStatus: 'CONFIRMED',
        transactionId: verifyRes.transactionId || result.transactionId,
        amountPaid: bkashPaymentSession.amount,
        generatedAt: new Date().toISOString(),
        qrPayload: checkInUrl
      };

      setGeneratedTicket(ticketData);
      setIsTicketModalOpen(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Payment confirmation failed';
      alert(msg);
    } finally {
      setBkashPaymentSession(null);
    }
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] flex items-center justify-center p-6">
        <LoadingSpinner message="Checking session..." />
      </div>
    );
  }

  if (!currentUser && !superAdmin) {
    const redirectTarget = `/events/${eventId || ''}`;
    return <Navigate to={`/signin?redirect=${encodeURIComponent(redirectTarget)}`} replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] flex items-center justify-center p-6">
        <LoadingSpinner message="Loading event details..." />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 mb-4 border border-rose-200 dark:border-rose-900">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold mb-2">Event Not Available</h2>
        <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
          {error || 'The requested event could not be found or has been removed.'}
        </p>
        <button
          onClick={() => navigate(backTarget)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            {isSuperAdminView
              ? 'Return to Super Admin Dashboard'
              : isAdminView || navState?.from === 'admin'
                ? 'Return to Admin Dashboard'
                : 'Return to Student Portal'}
          </span>
        </button>
      </div>
    );
  }

  const isOwnClubAdmin = isUserAdminOfClub(currentUser, club || (event.clubId ? { id: event.clubId } : null));
  const isClubMember = !isSuperAdminView && !isOwnClubAdmin && joinedClubIds.has(event.clubId);
  const {
    originalFee: fee,
    finalFee,
    discountAmount,
    isFree,
    hasDiscount,
  } = computeMemberFee(event.registrationFee, isClubMember);
  const isCompleted = event.status === 'COMPLETED';

  const handleJoinHostingClub = async () => {
    if (!currentUser || !event.clubId || isClubMember || isOwnClubAdmin) return;
    setJoiningClub(true);
    try {
      await api.joinClub(event.clubId, currentUser.id);
      setJoinedClubIds((prev) => new Set(prev).add(event.clubId));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to join club');
    } finally {
      setJoiningClub(false);
    }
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
              onClick={() => navigate(backTarget)}
              className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 transition-colors py-2 px-3 rounded-xl hover:bg-orange-50/70 dark:hover:bg-orange-950/30"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Events</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {!isSuperAdminView && currentUser && (
              <button
                onClick={handleShare}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-orange-500/50 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-medium flex items-center gap-1.5 transition-colors text-slate-700 dark:text-zinc-300"
                title="Share event link"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
              </button>
            )}

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {isSuperAdminView ? (
              <div className="text-right hidden sm:block pl-2 border-l border-slate-200 dark:border-zinc-800">
                <span className="text-xs font-bold text-orange-600 dark:text-orange-400 block">
                  {superAdmin?.name || 'Super Admin'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono block">
                  {superAdmin?.email || 'Registrar Console'}
                </span>
              </div>
            ) : currentUser ? (
              <div className="text-right hidden sm:block pl-2 border-l border-slate-200 dark:border-zinc-800">
                <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-slate-400 font-mono block">
                  {currentUser.email}
                </span>
              </div>
            ) : (
              <Link
                to="/signin"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 text-white text-xs font-bold hover:from-orange-500 hover:to-indigo-500 shadow-md shadow-orange-600/20 transition-all"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 relative z-10 animate-fade-up">
        {/* Hero Section */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121217] shadow-sm">
          {/* Banner Image */}
          <div className="relative h-64 sm:h-96 w-full overflow-hidden bg-slate-900">
            {event.bannerImage ? (
              <img
                src={event.bannerImage}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-900 flex items-center justify-center p-6 text-center">
                <div className="space-y-3">
                  <img
                    src="/logo.png"
                    alt="EventFlow"
                    className="h-14 w-auto mx-auto object-contain rounded-2xl bg-white/95 px-3 py-1.5 shadow-lg"
                  />
                  <h3 className="text-xl font-bold text-white max-w-lg">{event.title}</h3>
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            {/* Badges Overlay */}
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase backdrop-blur-md ${
                  event.status === 'COMPLETED'
                    ? 'bg-blue-600/90 text-white border border-blue-400/40'
                    : event.status === 'DRAFT'
                      ? 'bg-amber-500/90 text-slate-950 border border-amber-300/40'
                      : event.status === 'CANCELLED'
                        ? 'bg-rose-600/90 text-white border border-rose-400/40'
                        : 'bg-emerald-600/90 text-white border border-emerald-400/40'
                }`}
              >
                {event.status}
              </span>

              {event.category && (
                <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-white/20 text-white backdrop-blur-md border border-white/20">
                  {event.category}
                </span>
              )}
            </div>

            {/* Price Pill Overlay */}
            <div className="absolute top-4 right-4">
              {hasDiscount ? (
                <div className="px-3.5 py-1.5 rounded-2xl font-mono bg-white text-slate-900 shadow-lg flex items-center gap-2">
                  <span className="text-xs line-through text-slate-400">৳{formatFeeAmount(fee)}</span>
                  <span className="text-sm font-black text-emerald-600">৳{formatFeeAmount(finalFee)}</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 text-[10px] font-bold">
                    -10%
                  </span>
                </div>
              ) : (
                <span className="px-3.5 py-1.5 rounded-2xl font-mono text-sm font-bold bg-white text-slate-900 shadow-lg flex items-center gap-1">
                  {isFree ? 'FREE ENTRY' : `৳${formatFeeAmount(fee)}`}
                </span>
              )}
            </div>

            {/* Title Overlay in Banner */}
            <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
              <div className="flex items-center gap-2 text-indigo-300 text-xs font-mono font-semibold">
                <Building className="w-4 h-4" />
                <span>{club?.name || 'University Club Organization'}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-sm">
                {event.title}
              </h1>
            </div>
          </div>
        </div>

        {/* 2-Column Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Full Description & Logistics (Span 2) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description Section */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-sm space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>About this Event</span>
              </h2>

              <div className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300 whitespace-pre-line">
                {event.description ||
                  'No detailed description provided for this campus event. Please check with the hosting club moderator for further schedules and guidelines.'}
              </div>

              {/* Tags Section */}
              {event.tags && event.tags.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 space-y-2">
                  <span className="text-xs font-mono font-semibold uppercase text-slate-400 block">
                    Event Topics & Tags
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {event.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-xl text-xs font-mono bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 flex items-center gap-1.5"
                      >
                        <Tag className="w-3 h-3 text-indigo-500" />
                        <span>#{tag}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Event Logistics Grid */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-sm space-y-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Logistics & Schedule
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                {/* Date */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block font-semibold">Event Date</span>
                    <strong className="text-slate-800 dark:text-zinc-200 text-sm">
                      {new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </strong>
                  </div>
                </div>

                {/* Time */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block font-semibold">Event Time</span>
                    <strong className="text-slate-800 dark:text-zinc-200 text-sm">
                      {event.time || '10:00 AM'}
                    </strong>
                  </div>
                </div>

                {/* Venue */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block font-semibold">Venue / Location</span>
                    <strong className="text-slate-800 dark:text-zinc-200 text-sm">
                      {event.venue || 'Campus Auditorium'}
                    </strong>
                  </div>
                </div>

                {/* Capacity */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block font-semibold">Capacity</span>
                    <strong className="text-slate-800 dark:text-zinc-200 text-sm">
                      {event.capacity || 100} Participants Limit
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Hosting Club Profile Card */}
            {club && (
              <div className="p-6 rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {club.profileImage ? (
                    <img
                      src={club.profileImage}
                      alt={club.name}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/20 shadow-md shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white font-bold text-xl flex items-center justify-center shrink-0">
                      {club.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-base text-slate-900 dark:text-zinc-100 truncate">
                        {club.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold uppercase">
                        Organizer
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">
                      {club.description || 'Official student organization.'}
                    </p>
                    {club.admin && (
                      <p className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 pt-1">
                        <Shield className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Moderator: <strong>{club.admin}</strong></span>
                      </p>
                    )}
                  </div>
                </div>

                {!isSuperAdminView && currentUser && (
                  isOwnClubAdmin ? (
                    <span
                      title="You are the admin of this club, so you cannot join it as a member"
                      className="px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 border bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 inline-flex items-center gap-1.5 cursor-default"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>Club Admin (Your Club)</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isClubMember || joiningClub}
                      onClick={handleJoinHostingClub}
                      title={
                        isClubMember
                          ? 'Joined Member — Only the Club Admin can remove members'
                          : 'Join hosting club to unlock 10% off paid events'
                      }
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all border ${
                        isClubMember
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 cursor-default'
                          : 'bg-gradient-to-r from-orange-600 to-indigo-600 text-white border-transparent shadow-md hover:opacity-95 disabled:opacity-50'
                      }`}
                    >
                      {isClubMember
                        ? 'Club Member ✓ (10% Off)'
                        : joiningClub
                          ? 'Joining...'
                          : 'Join Club (Get 10% Off)'}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Action & Ticket Registration Card */}
          <div className="space-y-6">
            <div className="sticky top-24 p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-xl space-y-6">
              {/* Pricing & Status */}
              <div className="space-y-2">
                <span className="text-xs font-mono uppercase text-slate-400 block font-semibold">
                  REGISTRATION ADMISSION
                </span>
                {hasDiscount ? (
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="text-lg font-mono line-through text-slate-400">
                        ৳{formatFeeAmount(fee)}
                      </span>
                      <strong className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                        ৳{formatFeeAmount(finalFee)}
                      </strong>
                      <span className="text-xs text-slate-400 font-mono">/ ticket</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[11px] font-mono text-emerald-700 dark:text-emerald-300 space-y-0.5">
                      <div className="flex justify-between">
                        <span>Main Fee:</span>
                        <span>৳{formatFeeAmount(fee)}</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>Member Discount (10%):</span>
                        <span>-৳{formatFeeAmount(discountAmount)}</span>
                      </div>
                      <div className="flex justify-between font-bold pt-1 border-t border-emerald-200/70 dark:border-emerald-800/60">
                        <span>After Discount:</span>
                        <span>৳{formatFeeAmount(finalFee)}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <strong className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
                      {isFree ? 'FREE' : `৳${formatFeeAmount(fee)}`}
                    </strong>
                    <span className="text-xs text-slate-400 font-mono">/ ticket</span>
                  </div>
                )}
              </div>

              {/* Deadline Box */}
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-mono space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Registration Deadline</span>
                </div>
                <p className="font-bold">
                  {event.registrationDeadline
                    ? new Date(event.registrationDeadline).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })
                    : 'Open until capacity reached'}
                </p>
              </div>

              {/* Action Button / Super Admin & Club Admin Governance Controls */}
              {(() => {
                const registrantsSummary = (
                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
                    <div className="grid grid-cols-2 gap-2.5 text-center font-mono">
                      <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/50">
                        <span className="text-[10px] uppercase text-indigo-600 dark:text-indigo-400 block font-semibold">
                          Registered
                        </span>
                        <span className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
                          {registrants.length}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/50">
                        <span className="text-[10px] uppercase text-emerald-600 dark:text-emerald-400 block font-semibold">
                          Present
                        </span>
                        <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                          {registrants.filter((r) => r.isAttended).length}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsRegistrantsModalOpen(true)}
                      className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-all"
                    >
                      <Users className="w-4 h-4" />
                      <span>Registered Students ({registrants.length})</span>
                    </button>
                  </div>
                );

                if (isSuperAdminView) {
                  return (
                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
                      <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold block">
                        Super Admin Governance
                      </span>

                      {govNotice && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{govNotice}</span>
                        </div>
                      )}

                      {event.status === 'DRAFT' && (
                        <button
                          type="button"
                          disabled={govUpdating}
                          onClick={() => handleSuperAdminStatusChange('PUBLISHED')}
                          className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approve &amp; Publish Event</span>
                        </button>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 block">
                          Event Status
                        </label>
                        <select
                          value={event.status}
                          disabled={govUpdating}
                          onChange={(e) => handleSuperAdminStatusChange(e.target.value as EventStatus)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs font-mono font-semibold text-slate-800 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-orange-500/40"
                        >
                          <option value="DRAFT">DRAFT</option>
                          <option value="PUBLISHED">PUBLISHED</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={govUpdating}
                        onClick={handleSuperAdminDeleteEvent}
                        className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Event</span>
                      </button>

                      {registrantsSummary}
                    </div>
                  );
                }

                if (isAdminView) {
                  return (
                    <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
                      <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold block">
                        Club Moderator Overview
                      </span>

                      <button
                        type="button"
                        onClick={() => navigate(backTarget)}
                        className="w-full py-3 px-4 rounded-2xl bg-slate-900 dark:bg-zinc-800 hover:bg-slate-800 dark:hover:bg-zinc-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Admin Dashboard</span>
                      </button>

                      {registrantsSummary}
                    </div>
                  );
                }

                return (
                  <>
                    {isCompleted ? (
                      <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-zinc-800 text-center text-xs font-mono text-slate-400 font-semibold">
                        This Event has Concluded
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleInitiateRegister}
                        disabled={isRegistering}
                        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-orange-600/25 hover:shadow-orange-600/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 hover:scale-[1.01]"
                      >
                        <Ticket className="w-4 h-4" />
                        <span>
                          {isRegistering ? 'Processing...' : 'Register Event'}
                        </span>
                      </button>
                    )}

                    {/* Security note */}
                    <div className="text-[11px] font-mono text-slate-400 space-y-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                      <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Instant verified Ticket with QR Code</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Shield className="w-3.5 h-3.5 shrink-0" />
                        <span>Automatic attendance check-in enabled</span>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </main>

      {/* Mock bKash Payment Modal */}
      {bkashPaymentSession && event && (
        <BkashPaymentModal
          isOpen={isBkashOpen}
          onClose={() => {
            setIsBkashOpen(false);
            setBkashPaymentSession(null);
          }}
          amount={bkashPaymentSession.amount}
          paymentId={bkashPaymentSession.paymentId}
          eventTitle={event.title}
          onPaymentSuccess={handleBkashSuccess}
        />
      )}

      {/* Event Ticket Modal with Auto-download & QR Code */}
      <EventTicketModal
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        ticket={generatedTicket}
      />

      {/* Admin / Super Admin Event Registrations Modal */}
      {canViewRegistrants && (
        <Modal
          isOpen={isRegistrantsModalOpen}
          onClose={() => setIsRegistrantsModalOpen(false)}
          title={`Registered Students — ${event.title}`}
          subtitle="Students who registered for this event"
          maxWidth="5xl"
        >
          <EventRegistrationsList
            registrants={registrants}
            loading={loadingRegistrants}
          />
        </Modal>
      )}
    </div>
  );
};

export default EventDetailsPage;
