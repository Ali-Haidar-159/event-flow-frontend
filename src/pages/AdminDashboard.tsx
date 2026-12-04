import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  Plus,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Users,
  Edit2,
  Trash2,
  LogOut,
  Upload,
  AlertCircle,
  Building,
  ArrowLeft,
  Filter,
  CheckCircle2,
  Tag,
  Search,
  GraduationCap,
  Sparkles,
  Info,
  Ticket,
  CheckSquare,
  Square,
  QrCode,
  Sun,
  Moon,
  Menu,
  ChevronDown,
  Mail,
  Phone,
  UserMinus,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { BackendEvent, Club, EventStatus, AVAILABLE_CATEGORIES, AVAILABLE_TAGS, ClubMembershipRecord, EventRegistrantRecord } from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { AttendanceCheckInModal } from '../components/attendance/AttendanceCheckInModal';
import { EventRegistrationsList } from '../components/events/EventRegistrationsList';
import { formatFeeAmount } from '../utils/feeDiscount';

export const AdminDashboard: React.FC = () => {
  const { currentUser, logoutUser } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [clubMembers, setClubMembers] = useState<ClubMembershipRecord[]>([]);
  const [loadingMembers, setLoadingMembers] = useState<boolean>(false);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const [registrantsModalEvent, setRegistrantsModalEvent] = useState<BackendEvent | null>(null);
  const [eventRegistrants, setEventRegistrants] = useState<EventRegistrantRecord[]>([]);
  const [loadingRegistrants, setLoadingRegistrants] = useState<boolean>(false);
  const [adminSectionTab, setAdminSectionTab] = useState<'events' | 'members'>('events');
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    document.title = 'Event Flow | Club Moderator Dashboard';
  }, []);

  // Status Filter: 'ALL' | EventStatus
  const [statusFilter, setStatusFilter] = useState<'ALL' | EventStatus>('ALL');

  // Requirement 4: Search option in Admin Dashboard
  const [searchQuery, setSearchQuery] = useState('');

  // Create Event Form state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(AVAILABLE_CATEGORIES[0]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00 AM');
  const [venue, setVenue] = useState('');
  const [registrationFee, setRegistrationFee] = useState('0');
  const [registrationDeadline, setRegistrationDeadline] = useState('');
  const [capacity, setCapacity] = useState('100');
  const [bannerFile, setBannerFile] = useState<File | null>(null);

  // Edit Event Form state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<BackendEvent | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState<string>(AVAILABLE_CATEGORIES[0]);
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editVenue, setEditVenue] = useState('');
  const [editRegistrationFee, setEditRegistrationFee] = useState('0');
  const [editRegistrationDeadline, setEditRegistrationDeadline] = useState('');
  const [editCapacity, setEditCapacity] = useState('100');
  // Requirement 2: Status cannot be set to PUBLISHED by club admin
  const [editStatus, setEditStatus] = useState<EventStatus>('DRAFT');

  // Registration feedback modal / state (Requirement 4)
  const [registrationNotice, setRegistrationNotice] = useState<string | null>(null);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);

  const [formLoading, setFormLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Header Menu dropdown state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allEvents, allClubs] = await Promise.all([
        api.getAllEvents(),
        api.getAllClubs()
      ]);
      setClubs(allClubs);

      // Find the club this user is an admin of
      const userClub = allClubs.find(
        (c) =>
          (c.admin && currentUser?.email && c.admin.toLowerCase() === currentUser.email.toLowerCase()) ||
          (currentUser?.clubId && c.id === currentUser.clubId)
      );

      const resolvedClubId = userClub?.id || currentUser?.clubId || '';

      if (userClub) {
        const clubEvents = allEvents.filter((e) => e.clubId === userClub.id);
        setEvents(clubEvents.length > 0 ? clubEvents : allEvents.filter((e) => e.clubId === userClub.id));
      } else if (currentUser?.clubId) {
        const clubEvents = allEvents.filter((e) => e.clubId === currentUser.clubId);
        setEvents(clubEvents);
      } else {
        setEvents(allEvents);
      }

      if (resolvedClubId) {
        setLoadingMembers(true);
        try {
          const members = await api.getClubMembers(resolvedClubId);
          setClubMembers(members);
        } catch (err) {
          console.error('Failed to load club members:', err);
        } finally {
          setLoadingMembers(false);
        }
      } else {
        setClubMembers([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'ADMIN') {
      loadData();
    }
  }, [currentUser]);

  // Route Guard check
  if (!currentUser || currentUser.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 mb-4 border border-rose-200 dark:border-rose-900">
          <Shield className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold mb-2">Club Moderator Access Restricted</h2>
        <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
          You must be logged in as an authorized Club Administrator to access this dashboard.
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Login Portal</span>
        </Link>
      </div>
    );
  }

  // Requirement 1: Resolve which club this student/admin manages
  const myClub = clubs.find(
    (c) =>
      (c.admin && currentUser.email && c.admin.toLowerCase() === currentUser.email.toLowerCase()) ||
      (currentUser.clubId && c.id === currentUser.clubId)
  ) || (clubs.length > 0 ? clubs[0] : null);

  // Helper to format ISO date to YYYY-MM-DD for date inputs
  const toDateInputValue = (isoStr?: string | null) => {
    if (!isoStr) return '';
    try {
      return new Date(isoStr).toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  // Helper to toggle tags with checkboxes (Requirement 1)
  const toggleCreateTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const toggleEditTag = (tag: string) => {
    if (editTags.includes(tag)) {
      setEditTags(editTags.filter((t) => t !== tag));
    } else {
      setEditTags([...editTags, tag]);
    }
  };

  // Requirement 3: When creating event, hosting club is locked to myClub (No dropdown)
  const handleOpenCreate = () => {
    setTitle('');
    setDescription('');
    setCategory(AVAILABLE_CATEGORIES[0]);
    setSelectedTags([]);
    setDate('');
    setTime('10:00 AM');
    setVenue('');
    setRegistrationFee('0');
    setRegistrationDeadline('');
    setCapacity('100');
    setBannerFile(null);
    setErrorMsg(null);
    setIsCreateOpen(true);
  };

  const handleSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Event Title is required.');
      return;
    }
    const targetClubId = myClub?.id || currentUser.clubId;
    if (!targetClubId) {
      setErrorMsg('No associated club found for this administrator account.');
      return;
    }
    setFormLoading(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      // Requirement 1: Category & Tags
      formData.append('category', category);
      selectedTags.forEach((t) => formData.append('tags', t));
      formData.append('tags', JSON.stringify(selectedTags));

      formData.append('date', date || new Date().toISOString().split('T')[0]);
      formData.append('time', time);
      formData.append('venue', venue);
      formData.append('registrationFee', registrationFee);
      formData.append('registrationDeadline', registrationDeadline || new Date(Date.now() + 7 * 86400000).toISOString());
      formData.append('capacity', capacity);
      // Requirement 3: Hosting club locked to myClub
      formData.append('clubId', targetClubId);
      if (bannerFile) {
        formData.append('bannerImage', bannerFile);
      }

      const newEvent = await api.createEvent(formData);
      setEvents([newEvent, ...events]);
      setIsCreateOpen(false);
      setSuccessMsg(`Event "${newEvent.title}" submitted as Draft for Super Admin approval!`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create event';
      setErrorMsg(msg);
    } finally {
      setFormLoading(false);
    }
  };

  // Requirement 2 & 3: Open Edit Event (no club dropdown, and status PUBLISH restricted)
  const handleOpenEdit = (evt: BackendEvent) => {
    setSelectedEvent(evt);
    setEditTitle(evt.title || '');
    setEditDescription(evt.description || '');
    setEditCategory(evt.category || AVAILABLE_CATEGORIES[0]);
    setEditTags(Array.isArray(evt.tags) ? evt.tags : []);
    setEditDate(toDateInputValue(evt.date));
    setEditTime(evt.time || '10:00 AM');
    setEditVenue(evt.venue || '');
    setEditRegistrationFee(String(evt.registrationFee ?? '0'));
    setEditRegistrationDeadline(toDateInputValue(evt.registrationDeadline));
    setEditCapacity(String(evt.capacity ?? '100'));
    setEditStatus(evt.status || 'DRAFT');
    setErrorMsg(null);
    setIsEditOpen(true);
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    if (!editTitle.trim()) {
      setErrorMsg('Event Title cannot be empty.');
      return;
    }

    // Requirement 2: Admin cannot set status to PUBLISHED!
    let finalStatus = editStatus;
    if (finalStatus === 'PUBLISHED' && selectedEvent.status !== 'PUBLISHED') {
      setErrorMsg('Club Admins cannot publish events. Only the Super Admin can approve and publish.');
      return;
    }

    setFormLoading(true);
    setErrorMsg(null);

    try {
      const updated = await api.updateEvent(selectedEvent.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        category: editCategory,
        tags: editTags,
        date: editDate ? new Date(editDate).toISOString() : undefined,
        time: editTime.trim(),
        venue: editVenue.trim(),
        registrationFee: parseFloat(editRegistrationFee) || 0,
        registrationDeadline: editRegistrationDeadline ? new Date(editRegistrationDeadline).toISOString() : undefined,
        capacity: parseInt(editCapacity) || 0,
        status: finalStatus,
        // Requirement 3: hosting club remains locked to the club
        clubId: selectedEvent.clubId || myClub?.id,
      });

      setEvents(events.map((e) => (e.id === updated.id ? updated : e)));
      setIsEditOpen(false);
      setSuccessMsg(`Event "${updated.title}" updated successfully!`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update event';
      setErrorMsg(msg);
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Event
  const handleDeleteEvent = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await api.deleteEvent(id);
      setEvents(events.filter((e) => e.id !== id));
      setSuccessMsg('Event deleted successfully.');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Remove Member from Club (Admin only)
  const handleRemoveMember = async (member: ClubMembershipRecord) => {
    if (!currentUser?.id) return;
    const targetClubId = member.clubId || myClub?.id || currentUser.clubId;
    if (!targetClubId) return;

    const studentLabel = member.user?.name || member.user?.email || 'this student';
    if (!window.confirm(`Remove ${studentLabel} from your club? They will no longer receive the 10% member discount.`)) {
      return;
    }

    setRemovingMemberId(member.id);
    setErrorMsg(null);
    try {
      await api.removeClubMember(targetClubId, member.userId, currentUser.id);
      setClubMembers((prev) => prev.filter((m) => m.id !== member.id));
      setSuccessMsg(`${studentLabel} has been removed from your club.`);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to remove club member';
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 4000);
    } finally {
      setRemovingMemberId(null);
    }
  };

  // Open Event Registrants Modal
  const handleOpenRegistrants = async (evt: BackendEvent) => {
    setRegistrantsModalEvent(evt);
    setEventRegistrants([]);
    setLoadingRegistrants(true);
    try {
      const data = await api.getEventRegistrations(evt.id, currentUser?.id);
      setEventRegistrants(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load event registrations';
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 4000);
    } finally {
      setLoadingRegistrants(false);
    }
  };

  // Requirement 4: Registration button click handler
  const handleRegistrationClick = (evt: BackendEvent) => {
    setRegistrationNotice(`Registration requested for "${evt.title}". Registration workflow is ready for configuration.`);
    setTimeout(() => setRegistrationNotice(null), 4000);
  };

  // Requirement 4: Filter events by Status & Search Query (including category & tags)
  const filteredEvents = events.filter((evt) => {
    const matchesStatus = statusFilter === 'ALL' || evt.status === statusFilter;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      evt.title.toLowerCase().includes(query) ||
      (evt.venue && evt.venue.toLowerCase().includes(query)) ||
      (evt.description && evt.description.toLowerCase().includes(query)) ||
      (evt.category && evt.category.toLowerCase().includes(query)) ||
      (evt.tags && evt.tags.some((t) => t.toLowerCase().includes(query)));
    return matchesStatus && matchesSearch;
  });

  // Calculate status counts for filter badges
  const draftCount = events.filter((e) => e.status === 'DRAFT').length;
  const publishedCount = events.filter((e) => e.status === 'PUBLISHED').length;
  const completedCount = events.filter((e) => e.status === 'COMPLETED').length;
  const cancelledCount = events.filter((e) => e.status === 'CANCELLED').length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 p-4 sm:p-8 relative overflow-x-hidden transition-colors duration-200">
      {/* Ambient HomePage Colorful Glows */}
      <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[340px] bg-gradient-to-tr from-orange-500/15 via-indigo-500/10 to-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[320px] bg-gradient-to-br from-indigo-500/10 via-pink-500/5 to-orange-500/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Top Header */}
      <div className="max-w-6xl mx-auto relative z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-zinc-800/80 animate-fade-up">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex-shrink-0 hidden sm:block group">
            <img
              src="/logo.png"
              alt="EventFlow"
              className="h-11 w-auto object-contain rounded-xl bg-white/95 px-2.5 py-1 shadow-sm border border-slate-200/80 dark:border-zinc-800 group-hover:scale-105 transition-transform"
            />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200/80 dark:border-orange-800/80 uppercase animate-soft-pulse">
                Club Moderator Dashboard
              </span>
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Welcome,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-indigo-600 dark:from-orange-400 dark:to-indigo-400">
                {currentUser.name}
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
              Moderator Account: {currentUser.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          <Link
            to="/portal"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 hover:border-orange-500/50 hover:bg-orange-50/70 dark:hover:bg-orange-950/30 text-xs transition-all font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <GraduationCap className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
            <span>Student Portal</span>
          </Link>

          {/* Menu Dropdown: Create Event, Scan Attendance, Log Out */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
                isMenuOpen
                  ? 'border-orange-500/60 bg-orange-50/80 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400'
                  : 'border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 text-slate-700 dark:text-zinc-200 hover:border-orange-500/50 hover:bg-orange-50/70 dark:hover:bg-orange-950/30'
              }`}
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-2xl bg-white/95 dark:bg-[#121217]/95 backdrop-blur-xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-1.5 z-50 animate-fade-up"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleOpenCreate();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Event</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsAttendanceModalOpen(true);
                  }}
                  className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-colors"
                >
                  <QrCode className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  <span>Scan Attendance</span>
                </button>

                <div className="my-1.5 border-t border-slate-100 dark:border-zinc-800" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    logoutUser();
                    navigate('/');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="max-w-6xl mx-auto mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && !isCreateOpen && !isEditOpen && (
        <div className="max-w-6xl mx-auto mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {registrationNotice && (
        <div className="max-w-6xl mx-auto mt-4 p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-300 flex items-center gap-2 animate-in fade-in">
          <Ticket className="w-4 h-4 flex-shrink-0 text-indigo-600" />
          <span>{registrationNotice}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* REQUIREMENT 1: CLUB AFFILIATION & DETAILS CARD                  */}
      {/* ============================================================== */}
      <div className="max-w-6xl mx-auto mt-6">
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Club Logo & Basic Details */}
            <div className="flex items-start sm:items-center gap-4">
              {myClub?.profileImage ? (
                <img
                  src={myClub.profileImage}
                  alt={myClub.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-indigo-500/20 shadow-md flex-shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xl sm:text-2xl shadow-md flex-shrink-0">
                  {myClub ? myClub.name.slice(0, 2).toUpperCase() : 'EF'}
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 uppercase">
                    Admin Affiliation
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Moderator: <strong className="text-slate-800 dark:text-zinc-200">{currentUser.name}</strong>
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100">
                  {myClub ? myClub.name : 'University Club Organization'}
                </h2>

                <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
                  {myClub?.description || 'Official student organization authorized for event planning and campus activities.'}
                </p>
              </div>
            </div>

            {/* Right: Club Metrics */}
            <div className="flex flex-wrap items-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-zinc-800 text-xs font-mono">
              <div className="p-3 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-center min-w-[90px]">
                <span className="text-[10px] uppercase text-indigo-600 dark:text-indigo-400 font-semibold block">
                  EVENTS
                </span>
                <span className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
                  {events.length}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 text-center min-w-[90px]">
                <span className="text-[10px] uppercase text-amber-600 dark:text-amber-400 font-semibold block">
                  PENDING
                </span>
                <span className="text-lg font-bold text-amber-700 dark:text-amber-300">
                  {draftCount}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setAdminSectionTab('members')}
                className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-center min-w-[90px] hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors cursor-pointer"
                title="View Club Members"
              >
                <span className="text-[10px] uppercase text-emerald-600 dark:text-emerald-400 font-semibold block">
                  MEMBERS
                </span>
                <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                  {clubMembers.length}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Events / Members Area */}
      <div className="max-w-6xl mx-auto mt-8 space-y-6">
        {/* Top Section Switcher: Club Events vs Club Members */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white/90 dark:bg-[#121217]/90 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 w-fit shadow-sm">
          <button
            type="button"
            onClick={() => setAdminSectionTab('events')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
              adminSectionTab === 'events'
                ? 'bg-gradient-to-r from-orange-600 to-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Club Events</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${adminSectionTab === 'events' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-zinc-800'}`}>
              {events.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAdminSectionTab('members')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
              adminSectionTab === 'members'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Club Members</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${adminSectionTab === 'members' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-zinc-800'}`}>
              {clubMembers.length}
            </span>
          </button>
        </div>

        {adminSectionTab === 'members' ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>Club Members</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Students enrolled as official members of your club receive an automatic 10% discount on paid events.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search members by name, email, ID..."
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
            </div>

            {loadingMembers ? (
              <LoadingSpinner message="Loading club members..." />
            ) : (() => {
              const filteredMembers = clubMembers.filter((m) => {
                const q = memberSearchQuery.toLowerCase();
                if (!q) return true;
                return (
                  m.user?.name?.toLowerCase().includes(q) ||
                  m.user?.email?.toLowerCase().includes(q) ||
                  m.user?.studentId?.toLowerCase().includes(q) ||
                  m.user?.department?.toLowerCase().includes(q)
                );
              });

              if (filteredMembers.length === 0) {
                return (
                  <div className="p-12 text-center bg-white/90 dark:bg-[#121217]/90 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
                    {clubMembers.length === 0
                      ? 'No students have joined your club as members yet.'
                      : 'No members match your search query.'}
                  </div>
                );
              }

              return (
                <div className="bg-white/90 dark:bg-[#121217]/90 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/60 text-[11px] uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">
                          <th className="py-3 px-4">Student</th>
                          <th className="py-3 px-4">Student ID</th>
                          <th className="py-3 px-4">Department</th>
                          <th className="py-3 px-4">Contact</th>
                          <th className="py-3 px-4">Joined On</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/70 text-xs">
                        {filteredMembers.map((member) => (
                          <tr key={member.id} className="hover:bg-slate-50/70 dark:hover:bg-zinc-900/40 transition-colors">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900 dark:text-zinc-100">
                                {member.user?.name || 'Unknown Student'}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <Mail className="w-3 h-3" />
                                <span>{member.user?.email || '—'}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-700 dark:text-zinc-300">
                              {member.user?.studentId || '—'}
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-zinc-300">
                              <div>{member.user?.department || '—'}</div>
                              {member.user?.preference?.graduationYear && (
                                <div className="text-[10px] text-slate-400 font-mono">Batch {member.user.preference.graduationYear}</div>
                              )}
                            </td>
                            <td className="py-3 px-4 text-slate-600 dark:text-zinc-400 font-mono">
                              {member.user?.phone ? (
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="w-3 h-3" />
                                  {member.user.phone}
                                </span>
                              ) : (
                                '—'
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-500 dark:text-zinc-400">
                              {new Date(member.joinedAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                disabled={removingMemberId === member.id}
                                onClick={() => handleRemoveMember(member)}
                                title="Remove student from this club"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 transition-colors disabled:opacity-50"
                              >
                                <UserMinus className="w-3.5 h-3.5" />
                                <span>{removingMemberId === member.id ? 'Removing...' : 'Remove'}</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        ) : (
          <>
        {/* Controls: Search and Status Filters (Requirement 4: Event Search) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/60 dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                statusFilter === 'ALL'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              <span>All Events</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-zinc-700 font-mono">
                {events.length}
              </span>
            </button>

            <button
              onClick={() => setStatusFilter('DRAFT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                statusFilter === 'DRAFT'
                  ? 'bg-white dark:bg-zinc-800 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              <span>Draft</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-mono">
                {draftCount}
              </span>
            </button>

            <button
              onClick={() => setStatusFilter('PUBLISHED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                statusFilter === 'PUBLISHED'
                  ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              <span>Published</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-mono">
                {publishedCount}
              </span>
            </button>

            <button
              onClick={() => setStatusFilter('COMPLETED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                statusFilter === 'COMPLETED'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              <span>Completed</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-mono">
                {completedCount}
              </span>
            </button>

            <button
              onClick={() => setStatusFilter('CANCELLED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                statusFilter === 'CANCELLED'
                  ? 'bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
              }`}
            >
              <span>Cancelled</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-mono">
                {cancelledCount}
              </span>
            </button>
          </div>

          {/* Requirement 4: Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, venue, tag, category..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <LoadingSpinner message="Loading events..." />
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 rounded-2xl p-12 text-center text-xs text-slate-400">
            {events.length === 0
              ? 'No events created yet. Click "Create Event" to post your first club event.'
              : 'No events match your current filter or search criteria.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEvents.map((evt) => (
              <div
                key={evt.id}
                role="button"
                tabIndex={0}
                onClick={() =>
                  navigate(`/events/${evt.id}`, {
                    state: { from: 'admin', backTo: '/admin' },
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/events/${evt.id}`, {
                      state: { from: 'admin', backTo: '/admin' },
                    });
                  }
                }}
                className="cursor-pointer group bg-white dark:bg-[#121217] border border-slate-200/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-orange-500/50 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-28 w-full overflow-hidden bg-slate-100 dark:bg-zinc-800">
                    {evt.bannerImage ? (
                      <img
                        src={evt.bannerImage}
                        alt={evt.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-slate-400 text-xs">
                        No Banner
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5 rounded-full bg-white/95 dark:bg-zinc-900/95 shadow-sm border border-slate-200/70 dark:border-zinc-700/70">
                      <Badge status={evt.status} size="sm" />
                    </div>
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-white/95 dark:bg-zinc-900/95 text-slate-800 dark:text-zinc-100 shadow-sm border border-slate-200/60 dark:border-zinc-700/60">
                      {Number(evt.registrationFee) === 0
                        ? 'FREE'
                        : `৳${formatFeeAmount(Number(evt.registrationFee))}`}
                    </span>
                  </div>

                  <div className="p-3.5 space-y-2">
                    {evt.category && (
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
                        {evt.category}
                      </span>
                    )}

                    <h3 className="font-bold text-sm text-slate-900 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-1">
                      {evt.title}
                    </h3>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-orange-500" />
                        <span>{new Date(evt.date).toLocaleDateString()}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 font-semibold opacity-80 group-hover:opacity-100">
                        <span>Details</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Compact Card Actions (Edit, Delete & Registrants — click stops propagation) */}
                <div
                  className="px-3.5 py-2.5 border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-900/30 flex items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenRegistrants(evt)}
                    className="px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/60 hover:bg-indigo-600 hover:text-white transition-colors text-[11px] flex items-center gap-1 font-semibold"
                    title="View Registered Students"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Registrants</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(evt)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-indigo-600 hover:bg-white dark:hover:bg-zinc-800 transition-colors text-[11px] flex items-center gap-1 font-medium"
                      title="Edit Event Details"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(evt.id)}
                      className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/50 transition-colors text-[11px] flex items-center"
                      title="Delete Event"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
          </>
        )}
      </div>

      {/* ============================================================== */}
      {/* CREATE EVENT MODAL                                             */}
      {/* (Requirement 1: Category + Tags checkboxes)                    */}
      {/* (Requirement 3: hosting club locked, no dropdown)              */}
      {/* ============================================================== */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create New Club Event"
        subtitle="Fill in the event details to announce a new activity"
        maxWidth="xl"
      >
        <form onSubmit={handleSubmitCreate} className="space-y-3.5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-600">
              {errorMsg}
            </div>
          )}

          {/* Requirement 1 & 3: HOSTING CLUB IS FIXED (NO DROPDOWN BOX) */}
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/60 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500 dark:text-zinc-400 font-semibold uppercase">HOSTING ORGANIZATION</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Verified Club Admin
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              <Building className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>{myClub ? myClub.name : 'Your Assigned Club'}</span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono">
              Appointed Moderator Account: {currentUser.name} ({currentUser.email}). Events will be created under this club.
            </p>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              EVENT TITLE *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual Intra-University Coding Fest"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          {/* Requirement 1: Category */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              CATEGORY
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            >
              {AVAILABLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Requirement 1: Tags with Checkboxes */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              EVENT TAGS (CHECKBOX SELECTION)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 max-h-36 overflow-y-auto">
              {AVAILABLE_TAGS.map((tag) => {
                const checked = selectedTags.includes(tag);
                return (
                  <label
                    key={tag}
                    onClick={() => toggleCreateTag(tag)}
                    className={`flex items-center gap-2 p-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors ${
                      checked
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    )}
                    <span className="truncate">{tag}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              DESCRIPTION
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of the event..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                DATE
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                TIME
              </label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:00 AM"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              VENUE / LOCATION
            </label>
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Auditorium Hall B"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                FEE ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={registrationFee}
                onChange={(e) => setRegistrationFee(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                CAPACITY
              </label>
              <input
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              REGISTRATION DEADLINE
            </label>
            <input
              type="date"
              value={registrationDeadline}
              onChange={(e) => setRegistrationDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              EVENT BANNER IMAGE
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
              className="w-full text-xs font-mono text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:bg-indigo-50 file:text-indigo-600 dark:file:bg-indigo-950 dark:file:text-indigo-400"
            />
          </div>

          {/* Requirement 2: Publication approval note */}
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
            <Info className="w-4 h-4 flex-shrink-0" />
            <span>Submitted events are saved as <strong>DRAFT</strong>. Publication requires approval from the Super Admin.</span>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-5 py-2 text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50"
            >
              {formLoading ? 'Submitting...' : 'Submit Event for Review'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ============================================================== */}
      {/* EDIT EVENT MODAL                                               */}
      {/* (Requirement 1: Category + Tags checkboxes)                    */}
      {/* (Requirement 2: Status cannot be set to PUBLISHED by admin)    */}
      {/* (Requirement 3: Hosting club has NO dropdown box)              */}
      {/* ============================================================== */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Update Event Details"
        subtitle={`Modify information for "${selectedEvent?.title}"`}
        maxWidth="xl"
      >
        <form onSubmit={handleSubmitEdit} className="space-y-3.5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-600">
              {errorMsg}
            </div>
          )}

          {/* Requirement 3: HOSTING CLUB FIXED (NO DROPDOWN BOX) */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              HOSTING CLUB
            </label>
            <div className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-800/80 text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
              <Building className="w-4 h-4 text-indigo-500" />
              <span>{myClub ? myClub.name : 'Your Moderated Club'}</span>
            </div>
          </div>

          {/* 1. Title */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              EVENT TITLE *
            </label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          {/* Requirement 1: Category */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              CATEGORY
            </label>
            <select
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            >
              {AVAILABLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Requirement 1: Tags with Checkboxes */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              EVENT TAGS (CHECKBOX SELECTION)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 max-h-36 overflow-y-auto">
              {AVAILABLE_TAGS.map((tag) => {
                const checked = editTags.includes(tag);
                return (
                  <label
                    key={tag}
                    onClick={() => toggleEditTag(tag)}
                    className={`flex items-center gap-2 p-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors ${
                      checked
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                    ) : (
                      <Square className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    )}
                    <span className="truncate">{tag}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 2. Description */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              EVENT DESCRIPTION
            </label>
            <textarea
              rows={3}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          {/* 3. Date & Time */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                EVENT DATE
              </label>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                EVENT TIME
              </label>
              <input
                type="text"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                placeholder="10:00 AM"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          {/* 4. Venue */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              VENUE / LOCATION
            </label>
            <input
              type="text"
              value={editVenue}
              onChange={(e) => setEditVenue(e.target.value)}
              placeholder="e.g. Auditorium Hall B"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          {/* 5. Fee & Capacity */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                REGISTRATION FEE ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={editRegistrationFee}
                onChange={(e) => setEditRegistrationFee(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                CAPACITY (STUDENTS)
              </label>
              <input
                type="number"
                min="1"
                value={editCapacity}
                onChange={(e) => setEditCapacity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          {/* 6. Registration Deadline */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              REGISTRATION DEADLINE
            </label>
            <input
              type="date"
              value={editRegistrationDeadline}
              onChange={(e) => setEditRegistrationDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          {/* 7. Requirement 2: EVENT STATUS DROPDOWN (NO PUBLISHED OPTION) */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              EVENT STATUS
            </label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as EventStatus)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none font-medium"
            >
              <option value="DRAFT">DRAFT (Under Review / Draft)</option>
              {selectedEvent?.status === 'PUBLISHED' && (
                <option value="PUBLISHED" disabled>
                  PUBLISHED (Currently Live — Only Super Admin can publish)
                </option>
              )}
              <option value="COMPLETED">COMPLETED (Event Concluded)</option>
              <option value="CANCELLED">CANCELLED (Event Called Off)</option>
            </select>
            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-mono mt-1">
              Only the Super Admin has authority to set status to PUBLISHED.
            </p>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="px-5 py-2 text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50"
            >
              {formLoading ? 'Saving...' : 'Save All Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Attendance Check-in Scanner Modal */}
      <AttendanceCheckInModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
      />

      {/* Event Registrations Modal */}
      <Modal
        isOpen={Boolean(registrantsModalEvent)}
        onClose={() => setRegistrantsModalEvent(null)}
        title={registrantsModalEvent ? `Registrations: ${registrantsModalEvent.title}` : 'Event Registrations'}
        subtitle="Students who registered for this event"
        maxWidth="5xl"
      >
        <EventRegistrationsList
          registrants={eventRegistrants}
          loading={loadingRegistrants}
        />
      </Modal>
    </div>
  );
};

export default AdminDashboard;
