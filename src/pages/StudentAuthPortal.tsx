import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  Flame,
  Mail,
  Lock,
  User as UserIcon,
  GraduationCap,
  Building,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Shield,
  LogOut,
  CheckCircle,
  Tag,
  Search,
  Ticket,
  Sparkles,
  CheckSquare,
  Square,
  BookOpen,
  Heart,
  Bookmark,
  Edit2,
  Phone,
  AlertCircle,
  CheckCircle2,
  QrCode,
  RefreshCw,
  Layers,
  ExternalLink,
  Home,
  Sun,
  Moon,
  Menu,
  ChevronDown,
  UserPlus,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { isUserAdminOfClub } from '../utils/feeDiscount';
import {
  Club,
  BackendEvent,
  User,
  AVAILABLE_CATEGORIES,
  AVAILABLE_TAGS,
  AVAILABLE_HOBBIES,
  AVAILABLE_INTERESTS,
  TicketInfo,
  StudentRegistrationRecord,
  ClubMembershipRecord
} from '../types';
import { SimplifiedEventCard } from '../components/events/SimplifiedEventCard';
import { CategoryEventSections } from '../components/events/CategoryEventSections';
import { EventDetailsModal } from '../components/events/EventDetailsModal';
import { BkashPaymentModal } from '../components/payment/BkashPaymentModal';
import { EventTicketModal } from '../components/ticket/EventTicketModal';
import { getRecommendedEvents } from '../utils/eventRecommendations';

interface StudentAuthPortalProps {
  defaultTab?: 'signin' | 'signup';
}

export const StudentAuthPortal: React.FC<StudentAuthPortalProps> = ({ defaultTab = 'signin' }) => {
  const { currentUser, setCurrentUser, loginUser, logoutUser } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mode: 'signin' | 'signup'
  const paramTab = searchParams.get('tab');
  const [tab, setTab] = useState<'signin' | 'signup'>(
    paramTab === 'signup' ? 'signup' : paramTab === 'signin' ? 'signin' : defaultTab
  );

  useEffect(() => {
    if (paramTab === 'signin' || paramTab === 'signup') {
      setTab(paramTab);
    } else if (defaultTab) {
      setTab(defaultTab);
    }
  }, [paramTab, defaultTab]);

  useEffect(() => {
    document.title = currentUser
      ? 'Event Flow | Student Portal'
      : tab === 'signup'
      ? 'Event Flow | Student Sign Up'
      : 'Event Flow | Sign In';
  }, [currentUser, tab]);

  // Sign In inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Requirement 2: Sign Up inputs based on POST /students/signup controller
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [phone, setPhone] = useState('');
  const [graduationYear, setGraduationYear] = useState('2026');
  const [bio, setBio] = useState('');
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>(['Gaming & Esports', 'Photography & Cinematography']);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Web & Software Development', 'Artificial Intelligence & Data Science']);
  const [selectedPreferredTags, setSelectedPreferredTags] = useState<string[]>(['Workshop & Training', 'Hackathon']);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Student view data
  const [clubs, setClubs] = useState<Club[]>([]);
  const [events, setEvents] = useState<BackendEvent[]>([]);
  // Requirement 4 & New Goal: Event search and category filter for students
  const [eventSearchQuery, setEventSearchQuery] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState<'all' | 'free'>('all');

  // Requirement 4: Registration feedback modal
  const [selectedEventForReg, setSelectedEventForReg] = useState<BackendEvent | null>(null);
  const [regNotice, setRegNotice] = useState<string | null>(null);

  // Student Portal Navigation Tab: 'events' | 'recommended' | 'clubs' | 'registrations' | 'profile'
  const [studentPortalTab, setStudentPortalTab] = useState<'events' | 'recommended' | 'clubs' | 'registrations' | 'profile'>(() => {
    if (
      paramTab === 'recommended' ||
      paramTab === 'clubs' ||
      paramTab === 'registrations' ||
      paramTab === 'profile' ||
      paramTab === 'events'
    ) {
      return paramTab;
    }
    return 'events';
  });

  useEffect(() => {
    if (
      paramTab === 'recommended' ||
      paramTab === 'clubs' ||
      paramTab === 'registrations' ||
      paramTab === 'profile' ||
      paramTab === 'events'
    ) {
      setStudentPortalTab(paramTab);
    }
  }, [paramTab]);

  const [myRegistrations, setMyRegistrations] = useState<StudentRegistrationRecord[]>([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [registrationSearchQuery, setRegistrationSearchQuery] = useState('');
  const [registrationAttendanceFilter, setRegistrationAttendanceFilter] = useState<'all' | 'attended' | 'upcoming'>('all');

  const [clubSearchQuery, setClubSearchQuery] = useState('');
  const [clubDirectoryTab, setClubDirectoryTab] = useState<'all' | 'joined'>('all');
  const [myMemberships, setMyMemberships] = useState<ClubMembershipRecord[]>([]);
  const [joiningClubId, setJoiningClubId] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editGraduationYear, setEditGraduationYear] = useState('2026');
  const [editBio, setEditBio] = useState('');
  const [editHobbies, setEditHobbies] = useState<string[]>([]);
  const [editInterests, setEditInterests] = useState<string[]>([]);
  const [editPreferredTags, setEditPreferredTags] = useState<string[]>([]);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Requirement 1 & 3: Event Details, bKash Payment & Ticket modals state
  const [selectedEventForDetails, setSelectedEventForDetails] = useState<BackendEvent | null>(null);
  const [isEventDetailsOpen, setIsEventDetailsOpen] = useState(false);
  const [isBkashOpen, setIsBkashOpen] = useState(false);
  const [bkashPaymentSession, setBkashPaymentSession] = useState<{
    paymentId: string;
    amount: number;
    event: BackendEvent;
  } | null>(null);
  const [generatedTicket, setGeneratedTicket] = useState<TicketInfo | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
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

  const loadMyRegistrations = async () => {
    if (!currentUser?.id) return;
    setLoadingRegistrations(true);
    try {
      const records = await api.getMyRegistrations(currentUser.id);
      setMyRegistrations(records || []);
    } catch (err) {
      console.error('Failed to load registrations:', err);
    } finally {
      setLoadingRegistrations(false);
    }
  };

  const loadMyClubs = async () => {
    if (!currentUser?.id) return;
    try {
      const memberships = await api.getMyClubs(currentUser.id);
      setMyMemberships(memberships || []);
    } catch (err) {
      console.error('Failed to load joined clubs:', err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadMyRegistrations();
      loadMyClubs();

      api.getAllClubs()
        .then((fetchedClubs) => {
          setClubs(fetchedClubs);
        })
        .catch(() => {});

      api.getAllEvents()
        .then(setEvents)
        .catch(() => {
          api.getPublishedEvents().then(setEvents).catch(() => {});
        });

      // Fetch fresh profile with preferences from backend PostgreSQL
      api.getStudentProfile({ userId: currentUser.id, email: currentUser.email })
        .then((fresh) => {
          if (fresh) {
            setCurrentUser(fresh);
            sessionStorage.setItem('eventflow_current_user', JSON.stringify(fresh));
          }
        })
        .catch(() => {});
    }
  }, [currentUser?.id, currentUser?.email]);

  const handleOpenEditProfile = () => {
    setEditName(currentUser?.name || '');
    setEditPhone(currentUser?.phone || '');
    setEditDepartment(currentUser?.department || currentUser?.preference?.department || 'CSE');
    setEditGraduationYear(
      currentUser?.preference?.graduationYear ? String(currentUser.preference.graduationYear) : '2026'
    );
    setEditBio(currentUser?.preference?.bio || '');
    setEditHobbies(currentUser?.preference?.hobbies || []);
    setEditInterests(currentUser?.preference?.interests || []);
    setEditPreferredTags(currentUser?.preference?.preferredTags || []);
    setProfileMessage(null);
    setProfileError(null);
    setIsEditingProfile(true);
  };

  const toggleEditHobby = (h: string) => {
    setEditHobbies((prev) =>
      prev.includes(h) ? prev.filter((item) => item !== h) : [...prev, h]
    );
  };

  const toggleEditInterest = (i: string) => {
    setEditInterests((prev) =>
      prev.includes(i) ? prev.filter((item) => item !== i) : [...prev, i]
    );
  };

  const toggleEditPreferredTag = (t: string) => {
    setEditPreferredTags((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  // Requirement 3: Update profile via PUT /students/update-profile?userId=...
  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setProfileSaving(true);
    setProfileMessage(null);
    setProfileError(null);

    try {
      const res = await api.updateStudentProfile(currentUser.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        department: editDepartment.trim(),
        graduationYear: editGraduationYear ? Number(editGraduationYear) : undefined,
        bio: editBio.trim(),
        hobbies: editHobbies,
        interests: editInterests,
        preferredTags: editPreferredTags,
      });

      const updatedUser: User = {
        ...currentUser,
        name: res.user?.name || editName.trim(),
        phone: res.user?.phone || editPhone.trim(),
        department: res.user?.department || editDepartment.trim(),
        preference: res.preference,
      };

      setCurrentUser(updatedUser);
      sessionStorage.setItem('eventflow_current_user', JSON.stringify(updatedUser));
      setProfileMessage('Student profile updated successfully!');
      setIsEditingProfile(false);
      setTimeout(() => setProfileMessage(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update profile';
      setProfileError(msg);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      setError('Please provide your email address.');
      return;
    }
    setLoading(true);
    setError(null);

    const res = await loginUser(loginEmail, loginPassword);
    setLoading(false);

    if (res.success && res.user) {
      const redirectParam = searchParams.get('redirect');
      if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
        navigate(redirectParam, { replace: true });
      } else if (res.user.role === 'ADMIN') {
        navigate('/admin');
      }
    } else {
      setError(res.message || 'Login failed.');
    }
  };

  // Requirement 2: Sign up using backend POST /students/signup endpoint
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim() || !password) {
      setError('Full Name, Email Address, and Password are required.');
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await api.studentSignup({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        studentId: studentId.trim() || undefined,
        department: department.trim() || undefined,
        phone: phone.trim() || undefined,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
        hobbies: selectedHobbies,
        interests: selectedInterests,
        preferredTags: selectedPreferredTags,
        bio: bio.trim() || undefined,
      });

      setLoading(false);
      setSuccess('Account created successfully! Logging you in...');

      // Directly log user in with their new credentials
      setTimeout(async () => {
        await loginUser(email, password);
      }, 1000);
    } catch (err: unknown) {
      setLoading(false);
      const msg = err instanceof Error ? err.message : 'Sign up failed';
      setError(msg);
    }
  };

  const toggleHobby = (h: string) => {
    setSelectedHobbies((prev) =>
      prev.includes(h) ? prev.filter((item) => item !== h) : [...prev, h]
    );
  };

  const toggleInterest = (i: string) => {
    setSelectedInterests((prev) =>
      prev.includes(i) ? prev.filter((item) => item !== i) : [...prev, i]
    );
  };

  const togglePreferredTag = (t: string) => {
    setSelectedPreferredTags((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  // Requirement 1: Navigate to dedicated event details page on card click
  const handleCardClick = (evt: BackendEvent) => {
    navigate(`/events/${evt.id}`);
  };

  // Requirement 3: Register for event & trigger free or paid bKash flow
  const handleInitiateRegister = async (evt: BackendEvent) => {
    if (!currentUser) {
      setError('Please sign in or create a student account to register for events.');
      return;
    }

    setIsRegistering(true);
    try {
      const regResult = await api.eventRegister(evt.id, currentUser.id);
      const hostingClub = clubs.find((c) => c.id === evt.clubId);
      const fee = Number(evt.registrationFee);

      // Free event or immediately confirmed
      if (regResult.registrationStatus === 'CONFIRMED' || isNaN(fee) || fee === 0) {
        setIsEventDetailsOpen(false);
        const ticketId = regResult.ticketId || `TICKET_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        const checkInUrl = `${window.location.origin}/check-in?ticketId=${encodeURIComponent(ticketId)}&eventId=${encodeURIComponent(evt.id)}`;

        const ticketData: TicketInfo = {
          ticketId,
          eventId: evt.id,
          eventTitle: evt.title,
          clubName: hostingClub?.name || 'University Club',
          attendeeName: currentUser.name,
          studentId: currentUser.studentId || undefined,
          email: currentUser.email,
          department: currentUser.department || undefined,
          venue: evt.venue,
          date: new Date(evt.date).toLocaleDateString(),
          time: evt.time,
          registrationStatus: 'CONFIRMED',
          transactionId: regResult.transactionId || `FREE_ENTRY_${Date.now().toString(36).toUpperCase()}`,
          amountPaid: 0,
          generatedAt: new Date().toISOString(),
          qrPayload: checkInUrl
        };
        setGeneratedTicket(ticketData);
        setIsTicketModalOpen(true);
        loadMyRegistrations();
        return;
      }

      // Paid event: Launch authentic mock bKash payment modal with backend-calculated discounted amount
      if (regResult.paymentId) {
        setIsEventDetailsOpen(false);
        const payableAmount =
          typeof regResult.amount === 'number' && !Number.isNaN(regResult.amount)
            ? regResult.amount
            : Number(regResult.amount) || fee;
        setBkashPaymentSession({
          paymentId: regResult.paymentId,
          amount: payableAmount,
          event: evt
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

  // Requirement 3 & 4: On bKash payment verification success, generate ticket
  const handleBkashSuccess = async (result: { paymentId: string; transactionId: string }) => {
    setIsBkashOpen(false);
    if (!bkashPaymentSession || !currentUser) return;

    try {
      const verifyRes = await api.verifyPayment(result.paymentId, result.transactionId);
      const evt = bkashPaymentSession.event;
      const hostingClub = clubs.find((c) => c.id === evt.clubId);
      const ticketId = verifyRes.ticketId || `TICKET_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const checkInUrl = `${window.location.origin}/check-in?ticketId=${encodeURIComponent(ticketId)}&eventId=${encodeURIComponent(evt.id)}`;

      const ticketData: TicketInfo = {
        ticketId,
        eventId: evt.id,
        eventTitle: evt.title,
        clubName: hostingClub?.name || 'University Club',
        attendeeName: currentUser.name,
        studentId: currentUser.studentId || undefined,
        email: currentUser.email,
        department: currentUser.department || undefined,
        venue: evt.venue,
        date: new Date(evt.date).toLocaleDateString(),
        time: evt.time,
        registrationStatus: 'CONFIRMED',
        transactionId: verifyRes.transactionId,
        amountPaid: bkashPaymentSession.amount,
        generatedAt: new Date().toISOString(),
        qrPayload: checkInUrl
      };

      setGeneratedTicket(ticketData);
      setIsTicketModalOpen(true);
      loadMyRegistrations();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Payment verification failed';
      alert(msg);
    } finally {
      setBkashPaymentSession(null);
    }
  };

  // Requirement 1: Filter published events by category (All Events vs Free Events) and search query
  const publishedEvents = events.filter((evt) => evt.status === 'PUBLISHED');
  const allPublishedCount = publishedEvents.length;
  const freePublishedCount = publishedEvents.filter((evt) => {
    const fee = Number(evt.registrationFee);
    return isNaN(fee) || fee === 0;
  }).length;

  const filteredPublishedEvents = publishedEvents.filter((evt) => {
    if (eventCategoryFilter === 'free') {
      const fee = Number(evt.registrationFee);
      if (!isNaN(fee) && fee > 0) return false;
    }

    const query = eventSearchQuery.toLowerCase();
    if (!query) return true;

    const club = clubs.find((c) => c.id === evt.clubId);
    const clubName = club ? club.name.toLowerCase() : '';
    return (
      evt.title.toLowerCase().includes(query) ||
      (evt.venue && evt.venue.toLowerCase().includes(query)) ||
      (evt.description && evt.description.toLowerCase().includes(query)) ||
      (evt.category && evt.category.toLowerCase().includes(query)) ||
      (evt.tags && evt.tags.some((t) => t.toLowerCase().includes(query))) ||
      clubName.includes(query)
    );
  });

  // Requirement 2: Filter registrations by attendance and search query
  const attendedRegistrationsCount = myRegistrations.filter((r) => r.isAttended).length;
  const upcomingRegistrationsCount = myRegistrations.filter((r) => !r.isAttended).length;

  const filteredRegistrations = myRegistrations.filter((reg) => {
    if (registrationAttendanceFilter === 'attended' && !reg.isAttended) return false;
    if (registrationAttendanceFilter === 'upcoming' && reg.isAttended) return false;

    const query = registrationSearchQuery.toLowerCase();
    if (!query) return true;

    const title = reg.event?.title?.toLowerCase() || '';
    const clubName = reg.event?.club?.name?.toLowerCase() || '';
    const venue = reg.event?.venue?.toLowerCase() || '';
    const ticketId = reg.ticketId?.toLowerCase() || '';

    return title.includes(query) || clubName.includes(query) || venue.includes(query) || ticketId.includes(query);
  });

  // Action to view and download ticket anytime from registration history
  const handleViewTicketFromRecord = (reg: StudentRegistrationRecord) => {
    const checkInUrl = `${window.location.origin}/check-in?ticketId=${encodeURIComponent(reg.ticketId)}&eventId=${encodeURIComponent(reg.eventId)}`;
    const ticketData: TicketInfo = {
      ticketId: reg.ticketId,
      eventId: reg.eventId,
      eventTitle: reg.event?.title || 'Campus Event',
      clubName: reg.event?.club?.name || 'University Club',
      attendeeName: currentUser?.name || 'Student Attendee',
      studentId: currentUser?.studentId || undefined,
      email: currentUser?.email || '',
      department: currentUser?.department || undefined,
      venue: reg.event?.venue || 'Campus Venue',
      date: reg.event?.date ? new Date(reg.event.date).toLocaleDateString() : 'TBA',
      time: reg.event?.time || 'TBA',
      registrationStatus: reg.status,
      transactionId: reg.payment?.transactionId || undefined,
      amountPaid: reg.payment?.amount ?? (Number(reg.event?.registrationFee) || 0),
      generatedAt: reg.createdAt || new Date().toISOString(),
      qrPayload: checkInUrl
    };
    setGeneratedTicket(ticketData);
    setIsTicketModalOpen(true);
  };

  // Personalized Event Recommendations from Student Profile (hobbies, interests, preferredTags, bio, department)
  const recommendedEvents = useMemo(() => {
    const confirmedEventIds = new Set(
      myRegistrations
        .filter((r) => r.status === 'CONFIRMED')
        .map((r) => r.eventId)
    );
    return getRecommendedEvents(currentUser, events, clubs, confirmedEventIds, 12);
  }, [currentUser, events, clubs, myRegistrations]);

  const joinedClubIds = useMemo(
    () => new Set(myMemberships.map((m) => m.clubId)),
    [myMemberships]
  );

  const handleJoinClub = async (e: React.MouseEvent, clubId: string) => {
    e.stopPropagation();
    const targetClub = clubs.find((c) => c.id === clubId);
    if (!currentUser?.id || joinedClubIds.has(clubId) || isUserAdminOfClub(currentUser, targetClub)) {
      return;
    }
    setJoiningClubId(clubId);
    try {
      const created = await api.joinClub(clubId, currentUser.id);
      setMyMemberships((prev) => [created, ...prev.filter((m) => m.clubId !== clubId)]);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to join club');
    } finally {
      setJoiningClubId(null);
    }
  };

  // Requirement 4: Filter clubs for the "Clubs" tab directory (All Clubs vs Joined Clubs)
  const joinedClubsCount = clubs.filter((c) => joinedClubIds.has(c.id)).length;
  const filteredClubs = clubs.filter((c) => {
    if (clubDirectoryTab === 'joined' && !joinedClubIds.has(c.id)) {
      return false;
    }
    const q = clubSearchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.description && c.description.toLowerCase().includes(q)) ||
      (c.admin && c.admin.toLowerCase().includes(q))
    );
  });

  // If user is already logged in, show student dashboard or admin redirect
  if (currentUser) {
    const isAdmin = currentUser.role === 'ADMIN';

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 p-4 sm:p-8 relative overflow-x-hidden transition-colors duration-200">
        {/* Ambient HomePage Colorful Glows */}
        <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[340px] bg-gradient-to-tr from-orange-500/15 via-indigo-500/10 to-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[320px] bg-gradient-to-br from-indigo-500/10 via-pink-500/5 to-orange-500/10 blur-[140px] rounded-full pointer-events-none" />

        {/* Top Navbar */}
        <div className="max-w-6xl mx-auto relative z-30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-zinc-800/80 animate-fade-up">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex-shrink-0 group">
              <img
                src="/logo.png"
                alt="EventFlow"
                className="h-10 sm:h-11 w-auto object-contain rounded-xl bg-white/95 px-2 py-0.5 shadow-sm group-hover:scale-105 transition-transform"
              />
            </Link>
            <div className="pl-2.5 border-l border-slate-200 dark:border-zinc-800">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
                Event Flow{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-indigo-600 dark:from-orange-400 dark:to-indigo-400">
                  • Student Portal
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                Logged in as: <strong className="text-orange-600 dark:text-orange-400">{currentUser.name}</strong> ({currentUser.email})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {isAdmin && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all flex items-center gap-1.5 shadow-md shadow-orange-600/20"
              >
                <Shield className="w-4 h-4" />
                <span>Admin Dashboard</span>
              </Link>
            )}

            {/* Menu Dropdown: My Student Profile, Clubs, Log Out */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
                  isMenuOpen || studentPortalTab === 'profile' || studentPortalTab === 'clubs'
                    ? 'border-orange-500/60 bg-orange-50/80 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400'
                    : 'border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 text-slate-700 dark:text-zinc-200 hover:border-orange-500/50 hover:bg-orange-50/70 dark:hover:bg-orange-950/30'
                }`}
              >
                <Menu className="w-3.5 h-3.5" />
                <span>Menu</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white/95 dark:bg-[#121217]/95 backdrop-blur-xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-1.5 z-50 animate-fade-up"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setStudentPortalTab('profile');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      studentPortalTab === 'profile'
                        ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/80'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <UserIcon className="w-4 h-4" />
                      <span>My Student Profile</span>
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                        studentPortalTab === 'profile'
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      Active
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setStudentPortalTab('clubs');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      studentPortalTab === 'clubs'
                        ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/80'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      <span>Clubs</span>
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                        studentPortalTab === 'clubs'
                          ? 'bg-white/20 text-white'
                          : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                      }`}
                    >
                      {clubs.length}
                    </span>
                  </button>

                  <div className="my-1.5 border-t border-slate-100 dark:border-zinc-800" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMenuOpen(false);
                      logoutUser();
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

        {regNotice && (
          <div className="max-w-6xl mx-auto relative z-10 mt-4 p-3.5 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-xs text-orange-800 dark:text-orange-300 flex items-center gap-2 animate-fade-up">
            <Ticket className="w-4 h-4 flex-shrink-0 text-orange-600" />
            <span>{regNotice}</span>
          </div>
        )}



        {/* Navigation Tabs for Logged-In Student */}
        <div className="max-w-6xl mx-auto relative z-10 mt-6 flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-zinc-800/80 pb-3">
          <button
            onClick={() => setStudentPortalTab('events')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              studentPortalTab === 'events'
                ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-lg shadow-orange-600/25'
                : 'text-slate-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800/70 hover:text-orange-600 dark:hover:text-orange-400'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Campus Events</span>
          </button>

          <button
            onClick={() => setStudentPortalTab('recommended')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              studentPortalTab === 'recommended'
                ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-lg shadow-orange-600/25'
                : 'text-slate-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800/70 hover:text-orange-600 dark:hover:text-orange-400'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Recommended Events</span>
            {recommendedEvents.length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  studentPortalTab === 'recommended'
                    ? 'bg-white/20 text-white'
                    : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                }`}
              >
                {recommendedEvents.length}
              </span>
            )}
          </button>

          {/* Requirement 2: My Events & Attendance Tab */}
          <button
            onClick={() => {
              setStudentPortalTab('registrations');
              loadMyRegistrations();
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              studentPortalTab === 'registrations'
                ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-lg shadow-orange-600/25'
                : 'text-slate-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800/70 hover:text-orange-600 dark:hover:text-orange-400'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>My Events & Attendance</span>
            {myRegistrations.length > 0 && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  studentPortalTab === 'registrations'
                    ? 'bg-white/20 text-white'
                    : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                }`}
              >
                {myRegistrations.length}
              </span>
            )}
          </button>
        </div>

        {profileMessage && (
          <div className="max-w-6xl mx-auto mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            <span>{profileMessage}</span>
          </div>
        )}

        {profileError && (
          <div className="max-w-6xl mx-auto mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{profileError}</span>
          </div>
        )}

        {/* Public Catalog for Students (TAB 1: Events & Clubs) */}
        {studentPortalTab === 'events' && (
          <div className="max-w-6xl mx-auto mt-8 space-y-10">
          {/* Published Events Section */}
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-bold">Upcoming University Events</h2>
                  <span className="text-xs font-mono text-slate-500">
                    ({filteredPublishedEvents.length} Events)
                  </span>
                </div>

                {/* Requirement 1: Category Filter Tabs: (i) All Events (ii) Free Events */}
                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-zinc-800/80 p-1 rounded-2xl border border-slate-200/80 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setEventCategoryFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      eventCategoryFilter === 'all'
                        ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>All Events</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                      {allPublishedCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEventCategoryFilter('free')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      eventCategoryFilter === 'free'
                        ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Free Events</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                      {freePublishedCount}
                    </span>
                  </button>
                </div>
              </div>

              {/* Requirement 4: Search option in Student Portal */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={eventSearchQuery}
                  onChange={(e) => setEventSearchQuery(e.target.value)}
                  placeholder="Search events by title, venue, tag..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                />
              </div>
            </div>

            {filteredPublishedEvents.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-[#121217] rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
                {events.length === 0
                  ? 'No events currently published. Check back soon!'
                  : 'No events found matching your search criteria.'}
              </div>
            ) : (
              <CategoryEventSections
                events={filteredPublishedEvents}
                clubs={clubs}
                joinedClubIds={joinedClubIds}
                onSelectEvent={handleCardClick}
              />
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PERSONALIZED RECOMMENDED EVENTS TAB                            */}
      {/* ============================================================== */}
      {studentPortalTab === 'recommended' && (
        <div className="max-w-6xl mx-auto relative z-10 mt-8 space-y-6 animate-fade-up">
          {recommendedEvents.length === 0 ? (
            <div className="p-10 text-center bg-white/95 dark:bg-[#121217]/95 rounded-3xl border border-slate-200 dark:border-zinc-800 space-y-3">
              <Sparkles className="w-8 h-8 text-orange-500 mx-auto opacity-80" />
              <p className="text-sm font-bold text-slate-800 dark:text-zinc-200">
                No matching recommendations found yet.
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono max-w-md mx-auto">
                Update your hobbies, technical interests, preferred event categories, or bio in your profile to get sharper personalized picks.
              </p>
              <button
                type="button"
                onClick={() => setStudentPortalTab('profile')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 text-white text-xs font-bold shadow-md hover:opacity-95 transition-opacity"
              >
                Update Profile Preferences
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {recommendedEvents.map((rec) => {
                const hostingClub = clubs.find((c) => c.id === rec.event.clubId);
                return (
                  <SimplifiedEventCard
                    key={rec.event.id}
                    event={rec.event}
                    club={hostingClub}
                    matchPercent={rec.matchPercent}
                    isClubMember={joinedClubIds.has(rec.event.clubId)}
                    onClick={() => handleCardClick(rec.event)}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* REQUIREMENT 3: CLUBS DIRECTORY (ALL CLUBS vs JOINED CLUBS)     */}
      {/* ============================================================== */}
      {studentPortalTab === 'clubs' && (
        <div className="max-w-6xl mx-auto relative z-10 mt-8 space-y-6 animate-fade-up">
          {/* Header with Sub-tabs (All Clubs | Joined Clubs) & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-3">
              <div>
                <h2 className="text-xl font-extrabold flex items-center gap-2">
                  <Building className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  <span>University Clubs Directory</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono mt-1">
                  Join any club as a member to unlock an automatic 10% discount on its paid events.
                </p>
              </div>

              {/* 2 Sub-tabs inside Menu -> Clubs: All Clubs | Joined Clubs */}
              <div className="inline-flex items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setClubDirectoryTab('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    clubDirectoryTab === 'all'
                      ? 'bg-gradient-to-r from-orange-600 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>All Clubs</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 rounded-full ${
                      clubDirectoryTab === 'all'
                        ? 'bg-white/20 text-white'
                        : 'bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    {clubs.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setClubDirectoryTab('joined')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                    clubDirectoryTab === 'joined'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Joined Clubs</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 rounded-full ${
                      clubDirectoryTab === 'joined'
                        ? 'bg-white/20 text-white'
                        : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {joinedClubsCount}
                  </span>
                </button>
              </div>
            </div>

            <div className="w-full lg:w-80 relative self-start lg:self-end">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-500/80" />
              <input
                type="text"
                value={clubSearchQuery}
                onChange={(e) => setClubSearchQuery(e.target.value)}
                placeholder="Search clubs by name or moderator..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none shadow-sm transition-all"
              />
            </div>
          </div>

          {/* Clubs Directory Grid */}
          <div>
            {filteredClubs.length === 0 ? (
              <div className="p-10 text-center bg-white/90 dark:bg-[#121217]/90 rounded-3xl border border-slate-200 dark:border-zinc-800 space-y-3">
                <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                  {clubDirectoryTab === 'joined' && !clubSearchQuery.trim()
                    ? 'You have not joined any clubs yet. Switch to All Clubs to become a member!'
                    : 'No clubs found matching your search.'}
                </p>
                {clubDirectoryTab === 'joined' && (
                  <button
                    type="button"
                    onClick={() => setClubDirectoryTab('all')}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 text-white text-xs font-bold shadow-sm"
                  >
                    Browse All Clubs
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredClubs.map((club) => {
                  const clubEventsCount = events.filter(
                    (e) => e.clubId === club.id && (e.status === 'PUBLISHED' || e.status === 'COMPLETED')
                  ).length;
                  const isOwnAdminClub = isUserAdminOfClub(currentUser, club);
                  const isJoined = !isOwnAdminClub && joinedClubIds.has(club.id);
                  const isUpdating = joiningClubId === club.id;

                  return (
                    <div
                      key={club.id}
                      onClick={() => navigate(`/clubs/${club.id}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(`/clubs/${club.id}`);
                        }
                      }}
                      className="cursor-pointer p-5 rounded-3xl text-left bg-white/95 dark:bg-[#121217]/95 backdrop-blur-sm border border-slate-200/80 dark:border-zinc-800/80 hover:border-orange-500/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 w-full group relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-orange-500/10 to-indigo-500/10 rounded-full blur-2xl pointer-events-none group-hover:from-orange-500/20 group-hover:to-indigo-500/20 transition-all" />

                      <div className="space-y-3 relative z-10">
                        <div className="flex items-start gap-3.5">
                          {club.profileImage ? (
                            <img
                              src={club.profileImage}
                              alt={club.name}
                              className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-200 dark:border-zinc-700 ring-2 ring-orange-500/20 shadow-sm"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-indigo-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-md shadow-orange-500/20">
                              {club.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-1">
                            <h4 className="font-bold text-base text-slate-900 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors truncate">
                              {club.name}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                              {club.description || 'Official university club organizing campus workshops, seminars & competitions.'}
                            </p>
                          </div>
                        </div>

                        {isJoined && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 text-[10px] font-mono font-bold">
                            <UserCheck className="w-3 h-3" />
                            <span>Member • 10% Event Discount Active</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 relative z-10">
                        <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200/50 dark:border-orange-800/40">
                          {clubEventsCount} {clubEventsCount === 1 ? 'Event' : 'Events'}
                        </span>

                        <div className="flex items-center gap-2">
                          {isOwnAdminClub ? (
                            <span
                              title="You are the admin of this club, so you cannot join it as a member"
                              className="px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 border bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 cursor-default"
                            >
                              <Shield className="w-3 h-3" />
                              <span>Club Admin</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={isJoined || isUpdating}
                              onClick={(e) => handleJoinClub(e, club.id)}
                              title={
                                isJoined
                                  ? 'Joined Member — Only the Club Admin can remove members'
                                  : 'Join this club to unlock 10% off paid events'
                              }
                              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 transition-all border ${
                                isJoined
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 cursor-default'
                                  : 'bg-gradient-to-r from-orange-600 to-indigo-600 text-white border-transparent shadow-sm hover:opacity-95 disabled:opacity-50'
                              }`}
                            >
                              {isJoined ? (
                                <>
                                  <UserCheck className="w-3 h-3" />
                                  <span>Joined</span>
                                </>
                              ) : (
                                <>
                                  <UserPlus className="w-3 h-3" />
                                  <span>{isUpdating ? 'Joining...' : 'Join Club'}</span>
                                </>
                              )}
                            </button>
                          )}

                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                            <span>View</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: MY REGISTERED EVENTS & ATTENDANCE RECORD */}
      {/* ============================================================== */}
      {studentPortalTab === 'registrations' && (
        <div className="max-w-6xl mx-auto mt-8 space-y-8 animate-in fade-in duration-200">
          {/* Header with Title & Refresh button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Ticket className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>My Event Registrations & Attendance</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50">
                  {myRegistrations.length} Total
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono mt-1">
                Track all events you have registered for and verify your attendance status (PRESENT / Not Attended).
              </p>
            </div>

            <button
              type="button"
              onClick={loadMyRegistrations}
              disabled={loadingRegistrations}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 transition-colors w-fit"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRegistrations ? 'animate-spin' : ''}`} />
              <span>Refresh Status</span>
            </button>
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-slate-400 uppercase block">Registered Events</span>
                <strong className="text-lg font-bold text-slate-900 dark:text-zinc-100">{myRegistrations.length}</strong>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-slate-400 uppercase block">Attended (Present)</span>
                <strong className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{attendedRegistrationsCount}</strong>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-mono text-slate-400 uppercase block">Upcoming / Not Yet Attended</span>
                <strong className="text-lg font-bold text-blue-600 dark:text-blue-400">{upcomingRegistrationsCount}</strong>
              </div>
            </div>
          </div>

          {/* Filter Pills & Search row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setRegistrationAttendanceFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  registrationAttendanceFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                }`}
              >
                All ({myRegistrations.length})
              </button>

              <button
                type="button"
                onClick={() => setRegistrationAttendanceFilter('attended')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  registrationAttendanceFilter === 'attended'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Attended ({attendedRegistrationsCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setRegistrationAttendanceFilter('upcoming')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  registrationAttendanceFilter === 'upcoming'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Upcoming ({upcomingRegistrationsCount})</span>
              </button>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={registrationSearchQuery}
                onChange={(e) => setRegistrationSearchQuery(e.target.value)}
                placeholder="Search by event, club, venue..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          {/* List of Registrations */}
          {loadingRegistrations ? (
            <div className="p-12 text-center bg-white dark:bg-[#121217] rounded-3xl border border-slate-200 dark:border-zinc-800">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-600 mb-2" />
              <p className="text-xs font-mono text-slate-500">Loading your registrations & attendance records...</p>
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="p-10 text-center bg-white dark:bg-[#121217] rounded-3xl border border-slate-200 dark:border-zinc-800 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                  {myRegistrations.length === 0
                    ? "You haven't registered for any events yet"
                    : 'No registrations match your search/filter criteria'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto mt-1">
                  {myRegistrations.length === 0
                    ? 'Browse upcoming campus events, sign up, and your digital passes with attendance QR codes will appear right here!'
                    : 'Try adjusting your search query or switching filters to view all your registered events.'}
                </p>
              </div>
              {myRegistrations.length === 0 && (
                <button
                  type="button"
                  onClick={() => setStudentPortalTab('events')}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all inline-flex items-center gap-2"
                >
                  <span>Browse Campus Events</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRegistrations.map((reg) => {
                const evt = reg.event;
                const isAttended = reg.isAttended;
                const feeNum = Number(evt?.registrationFee);
                const isFree = isNaN(feeNum) || feeNum === 0;

                return (
                  <div
                    key={reg.id}
                    className="bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden relative"
                  >
                    {/* Attendance Banner at Top of Card */}
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        {isAttended ? (
                          <span className="px-2.5 py-1 rounded-xl text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>ATTENDED (PRESENT)</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-xl text-[11px] font-mono font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 shrink-0 text-blue-500" />
                            <span>NOT ATTENDED YET</span>
                          </span>
                        )}

                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                          {reg.status || 'CONFIRMED'}
                        </span>
                      </div>

                      {/* Title */}
                      <div>
                        <h3
                          onClick={() => evt && navigate(`/events/${evt.id}`)}
                          className="font-bold text-base text-slate-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer line-clamp-2"
                        >
                          {evt?.title || 'Campus Event'}
                        </h3>

                        {/* Club */}
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 mt-1">
                          <Building className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="font-medium truncate">{evt?.club?.name || 'University Club'}</span>
                        </div>
                      </div>

                      {/* Date, Time & Venue */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-zinc-800/80 text-xs font-mono text-slate-600 dark:text-zinc-400">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span>
                            {evt?.date ? new Date(evt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBA'}
                          </span>
                          <span>•</span>
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{evt?.time || 'TBA'}</span>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] truncate">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span className="truncate">{evt?.venue || 'Campus Venue'}</span>
                        </div>
                      </div>

                      {/* Attendance Scanned Timestamp if Attended */}
                      {isAttended && reg.attendedAt && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-900/60 text-[11px] font-mono text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">
                            Checked in: {new Date(reg.attendedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on {new Date(reg.attendedAt).toLocaleDateString()}
                          </span>
                        </div>
                      )}

                      {/* Ticket ID & Payment summary */}
                      <div className="flex items-center justify-between text-[11px] font-mono pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase">TICKET ID</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">{reg.ticketId}</span>
                        </div>

                        <div className="text-right">
                          <span className="text-slate-400 block text-[9px] uppercase">PAYMENT</span>
                          <span className="font-semibold text-slate-700 dark:text-zinc-300">
                            {isFree ? 'FREE ENTRY' : `PAID ৳${reg.payment?.amount || evt?.registrationFee}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card Action Buttons */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleViewTicketFromRecord(reg)}
                        className="flex-1 py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>View Ticket / QR</span>
                      </button>

                      {evt && (
                        <button
                          type="button"
                          onClick={() => navigate(`/events/${evt.id}`)}
                          className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
                          title="View Event Details"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Requirement 3: Student Profile View & Edit */}
      {studentPortalTab === 'profile' && (
        <div className="max-w-4xl mx-auto mt-8 space-y-6">
          <div className="bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-bold text-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                      {currentUser.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 uppercase">
                      {currentUser.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono mt-0.5">
                    Student Account • {currentUser.email}
                  </p>
                </div>
              </div>

              {!isEditingProfile && (
                <button
                  onClick={handleOpenEditProfile}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Profile Data</span>
                </button>
              )}
            </div>

            {!isEditingProfile ? (
              /* 1. READ-ONLY PROFILE VIEW (All Signup Data Display) */
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-mono uppercase font-semibold text-slate-400 mb-3">
                    ACADEMIC & CONTACT INFORMATION
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800">
                      <span className="text-[10px] font-mono text-slate-400 block mb-0.5">STUDENT ID</span>
                      <strong className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {currentUser.studentId || 'Not specified'}
                      </strong>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800">
                      <span className="text-[10px] font-mono text-slate-400 block mb-0.5">DEPARTMENT</span>
                      <strong className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {currentUser.department || currentUser.preference?.department || 'General'}
                      </strong>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800">
                      <span className="text-[10px] font-mono text-slate-400 block mb-0.5">GRADUATION YEAR</span>
                      <strong className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {currentUser.preference?.graduationYear || '2026'}
                      </strong>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800">
                      <span className="text-[10px] font-mono text-slate-400 block mb-0.5">EMAIL ADDRESS</span>
                      <strong className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate block">
                        {currentUser.email}
                      </strong>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800">
                      <span className="text-[10px] font-mono text-slate-400 block mb-0.5">PHONE NUMBER</span>
                      <strong className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {currentUser.phone || 'Not provided'}
                      </strong>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800">
                      <span className="text-[10px] font-mono text-slate-400 block mb-0.5">CAMPUS ROLE</span>
                      <strong className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {currentUser.role}
                      </strong>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-mono uppercase font-semibold text-slate-400 mb-2">
                    PERSONAL BIO / ABOUT
                  </h3>
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {currentUser.preference?.bio || 'No bio provided. Click "Edit Profile Data" to tell clubs about yourself.'}
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-zinc-800">
                  <div>
                    <h3 className="text-xs font-mono uppercase font-semibold text-slate-400 mb-2">
                      HOBBIES
                    </h3>
                    {currentUser.preference?.hobbies && currentUser.preference.hobbies.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {currentUser.preference.hobbies.map((h) => (
                          <span
                            key={h}
                            className="px-2.5 py-1 rounded-xl text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 font-medium"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No hobbies selected yet.</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-mono uppercase font-semibold text-slate-400 mb-2">
                      AREAS OF INTEREST
                    </h3>
                    {currentUser.preference?.interests && currentUser.preference.interests.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {currentUser.preference.interests.map((item) => (
                          <span
                            key={item}
                            className="px-2.5 py-1 rounded-xl text-xs bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-200/50 font-medium"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No interests selected yet.</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-mono uppercase font-semibold text-slate-400 mb-2">
                      PREFERRED EVENT TAGS
                    </h3>
                    {currentUser.preference?.preferredTags && currentUser.preference.preferredTags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {currentUser.preference.preferredTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-xl text-xs bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No preferred event tags selected.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* 2. EDIT PROFILE FORM (PUT /students/update-profile?userId=...) */
              <form onSubmit={handleUpdateProfileSubmit} className="space-y-5">
                <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-300">
                  Update your profile and event preferences. Changes will be saved directly to your university record via the student profile endpoint.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                      PHONE NUMBER
                    </label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="017xxxxxxxx"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                      DEPARTMENT
                    </label>
                    <input
                      type="text"
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      placeholder="e.g. CSE / EEE / BBA"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                      GRADUATION YEAR
                    </label>
                    <input
                      type="number"
                      value={editGraduationYear}
                      onChange={(e) => setEditGraduationYear(e.target.value)}
                      placeholder="2026"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                    ABOUT / BIO
                  </label>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Share a short bio or your tech interests..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>

                {/* Checkbox Groups */}
                <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-zinc-800">
                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                      HOBBIES (CHECKBOXES)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {AVAILABLE_HOBBIES.map((h) => {
                        const checked = editHobbies.includes(h);
                        return (
                          <button
                            type="button"
                            key={h}
                            onClick={() => toggleEditHobby(h)}
                            className={`p-2 rounded-xl border text-left text-xs flex items-center gap-2 transition-all ${
                              checked
                                ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                                : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">{h}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                      AREAS OF INTEREST (CHECKBOXES)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {AVAILABLE_INTERESTS.map((item) => {
                        const checked = editInterests.includes(item);
                        return (
                          <button
                            type="button"
                            key={item}
                            onClick={() => toggleEditInterest(item)}
                            className={`p-2 rounded-xl border text-left text-xs flex items-center gap-2 transition-all ${
                              checked
                                ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-700 dark:text-purple-300'
                                : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-purple-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                      PREFERRED EVENT TAGS (CHECKBOXES)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {AVAILABLE_TAGS.map((tag) => {
                        const checked = editPreferredTags.includes(tag);
                        return (
                          <button
                            type="button"
                            key={tag}
                            onClick={() => toggleEditPreferredTag(tag)}
                            className={`p-2 rounded-xl border text-left text-xs flex items-center gap-2 transition-all ${
                              checked
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                                : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="truncate">#{tag}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{profileSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 1. Rich Event Details Modal */}
      <EventDetailsModal
        event={selectedEventForDetails}
        club={clubs.find((c) => c.id === selectedEventForDetails?.clubId)}
        isOpen={isEventDetailsOpen}
        onClose={() => {
          setIsEventDetailsOpen(false);
          setSelectedEventForDetails(null);
        }}
        onRegister={handleInitiateRegister}
        isRegistering={isRegistering}
        isClubMember={Boolean(selectedEventForDetails && joinedClubIds.has(selectedEventForDetails.clubId))}
      />

      {/* 2. Mock bKash Payment Modal */}
      {bkashPaymentSession && (
        <BkashPaymentModal
          isOpen={isBkashOpen}
          onClose={() => {
            setIsBkashOpen(false);
            setBkashPaymentSession(null);
          }}
          amount={bkashPaymentSession.amount}
          paymentId={bkashPaymentSession.paymentId}
          eventTitle={bkashPaymentSession.event.title}
          onPaymentSuccess={handleBkashSuccess}
        />
      )}

      {/* 3. Automatic Event Ticket Modal with QR Code and Auto-download */}
      <EventTicketModal
        isOpen={isTicketModalOpen}
        onClose={() => {
          setIsTicketModalOpen(false);
          setGeneratedTicket(null);
        }}
        ticket={generatedTicket}
      />


      </div>
    );
  }

  // Not logged in: Show the colorful HomePage-themed Login & Sign Up page
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200 relative overflow-hidden">
      {/* Ambient Home-Style Colorful Glows */}
      <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[360px] bg-gradient-to-tr from-orange-500/20 via-indigo-500/15 to-purple-500/15 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[550px] h-[340px] bg-gradient-to-br from-indigo-500/15 via-pink-500/10 to-orange-500/15 blur-[140px] rounded-full pointer-events-none" />

      {/* Top Navbar matching HomePage */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/85 dark:bg-[#09090b]/85 border-b border-slate-200/80 dark:border-zinc-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="EventFlow"
              className="h-10 w-auto object-contain rounded-xl bg-white/95 px-2 py-0.5 shadow-sm group-hover:scale-105 transition-transform"
            />
            <span className="text-[11px] text-slate-400 font-mono hidden sm:inline pl-2.5 border-l border-slate-200 dark:border-zinc-800">
              Student & Club Portal
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/60"
            >
              <Home className="w-3.5 h-3.5 text-orange-500" />
              <span>Home</span>
            </Link>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <Link
              to="/signup"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-orange-600/20 transition-all"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 py-8 relative z-10">
      <div className={`w-full ${tab === 'signup' ? 'max-w-2xl' : 'max-w-md'} transition-all animate-fade-up`}>
        {/* Header Branding */}
        <div className="text-center mb-6 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/80 text-[11px] text-orange-700 dark:text-orange-400 font-mono font-semibold shadow-sm animate-soft-pulse">
            <Sparkles className="w-3 h-3 text-orange-500" />
            <span>Northern University Bangladesh</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Welcome to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 dark:from-orange-400 dark:via-orange-300 dark:to-indigo-400 animate-gradient-x">
              EventFlow
            </span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
            Student & Club Moderator Portal Sign In
          </p>
        </div>

        {/* Card with gradient glow */}
        <div className="relative group">
          <div className="absolute -inset-0.5 rounded-[26px] bg-gradient-to-r from-orange-500 via-pink-500 to-indigo-600 opacity-25 blur-md group-hover:opacity-40 transition-opacity pointer-events-none" />
          <div className="relative bg-white/95 dark:bg-[#121217]/95 backdrop-blur-xl border border-slate-200/90 dark:border-zinc-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {/* Header Title & Sign Up Link */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3 mb-6">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-orange-600 dark:text-orange-400">
              Sign In
            </span>
            <Link
              to="/signup"
              className="text-xs font-semibold text-slate-500 hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400 transition-colors"
            >
              Need an account? Sign Up &rarr;
            </Link>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {tab === 'signin' ? (
            /* Sign In Form */
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                  EMAIL ADDRESS
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-orange-500/80" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@gmail.com or moderator@gmail.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                  PASSWORD
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500/80" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-orange-600/25 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 hover:scale-[1.01]"
              >
                <span>{loading ? 'Logging in...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* Requirement 2: Full Student Sign Up Form based on POST /students/signup endpoint */
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="text-xs text-slate-500 font-mono pb-2 border-b border-slate-100 dark:border-zinc-800">
                Create a student profile to register for university events, join clubs, and receive personalized event suggestions.
              </div>

              {/* 1. Account Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                    FULL NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nusrat Jahan"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                    PASSWORD *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                    PHONE NUMBER
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>
              </div>

              {/* 2. Academic Information */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                    STUDENT ID
                  </label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. 2026-042"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                    DEPARTMENT
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="CSE / EEE / BBA"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                    GRADUATION YEAR
                  </label>
                  <input
                    type="number"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                  />
                </div>
              </div>

              {/* 3. Hobbies (Checkboxes) */}
              <div>
                <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                  YOUR HOBBIES (CHECKBOXES)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 max-h-32 overflow-y-auto">
                  {AVAILABLE_HOBBIES.map((h) => {
                    const checked = selectedHobbies.includes(h);
                    return (
                      <label
                        key={h}
                        onClick={() => toggleHobby(h)}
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
                        <span className="truncate">{h}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 4. Interests (Checkboxes) */}
              <div>
                <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                  ACADEMIC / TECH INTERESTS (CHECKBOXES)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 max-h-32 overflow-y-auto">
                  {AVAILABLE_INTERESTS.map((i) => {
                    const checked = selectedInterests.includes(i);
                    return (
                      <label
                        key={i}
                        onClick={() => toggleInterest(i)}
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
                        <span className="truncate">{i}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 5. Preferred Tags (Checkboxes) */}
              <div>
                <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                  PREFERRED EVENT TYPES / TAGS (CHECKBOXES)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 max-h-32 overflow-y-auto">
                  {AVAILABLE_TAGS.map((t) => {
                    const checked = selectedPreferredTags.includes(t);
                    return (
                      <label
                        key={t}
                        onClick={() => togglePreferredTag(t)}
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
                        <span className="truncate">{t}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 6. Short Bio */}
              <div>
                <label className="block text-[11px] font-mono text-slate-700 dark:text-zinc-300 mb-1">
                  SHORT BIO (ABOUT YOURSELF)
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself, your goals, and what events inspire you..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-orange-600/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <span>{loading ? 'Submitting to Registration...' : 'Complete Student Sign Up'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
          </div>
        </div>
      </div>
      </main>

      {/* Footer */}
      <footer className="py-5 border-t border-slate-200/80 dark:border-zinc-800/80 text-center text-[11px] text-slate-400 font-mono relative z-10">
        <span>© {new Date().getFullYear()} Northern University Bangladesh • EventFlow Platform</span>
      </footer>
    </div>
  );
};

export default StudentAuthPortal;
