import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Shield,
  Flame,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  Clock,
  Trash2,
  Edit2,
  UserCheck,
  Building,
  LogOut,
  Upload,
  AlertCircle,
  Eye,
  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  Sparkles,
  ChevronRight,
  Filter,
  DollarSign,
  Users,
  Ticket,
  GraduationCap,
  Phone,
  Sun,
  Moon,
  BarChart3,
  Menu,
  ChevronDown,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { Club, BackendEvent, EventStatus, UserWithDetails, SuperAdminAnalyticsData, ClubMembershipRecord } from '../types';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ExecutiveKpiStrip, SuperAdminAnalytics } from '../components/analytics/SuperAdminAnalytics';
import { ClubMiniAnalytics } from '../components/analytics/ClubMiniAnalytics';
import { CategoryEventSections } from '../components/events/CategoryEventSections';

export const SuperAdminPortal: React.FC = () => {
  const { superAdmin, loginSuperAdmin, logoutSuperAdmin } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Login form state (shown when superAdmin === null)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Active View Tab: 'analytics' | 'clubs' | 'events' | 'students' | 'admins'
  const paramTab = searchParams.get('tab');
  const paramClubId = searchParams.get('clubId');
  const [activeTab, setActiveTab] = useState<'analytics' | 'clubs' | 'events' | 'students' | 'admins'>(() => {
    if (paramTab === 'clubs' || paramTab === 'events' || paramTab === 'students' || paramTab === 'admins' || paramTab === 'analytics') {
      return paramTab;
    }
    return 'analytics';
  });

  useEffect(() => {
    if (paramTab === 'clubs' || paramTab === 'events' || paramTab === 'students' || paramTab === 'admins' || paramTab === 'analytics') {
      setActiveTab(paramTab);
    }
  }, [paramTab]);

  // Dashboard Data state
  const [clubs, setClubs] = useState<Club[]>([]);
  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [studentsList, setStudentsList] = useState<UserWithDetails[]>([]);
  const [adminsList, setAdminsList] = useState<UserWithDetails[]>([]);
  const [analyticsData, setAnalyticsData] = useState<SuperAdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);

  // Search & Filter state
  const [clubSearchQuery, setClubSearchQuery] = useState('');
  const [eventSearchQuery, setEventSearchQuery] = useState('');
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [eventStatusFilter, setEventStatusFilter] = useState<'ALL' | EventStatus>('ALL');

  // Selected Club Details View & Club Events Status Filter / Members Option
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  const [clubEventsFilter, setClubEventsFilter] = useState<'ALL' | EventStatus>('ALL');
  const [selectedClubViewTab, setSelectedClubViewTab] = useState<'events' | 'members'>('events');
  const [selectedClubMembers, setSelectedClubMembers] = useState<ClubMembershipRecord[]>([]);
  const [loadingClubMembers, setLoadingClubMembers] = useState(false);
  const [clubMemberSearchQuery, setClubMemberSearchQuery] = useState('');

  // Create Club Modal state (Requirement 1: Admin assign field during create)
  const [isCreateClubOpen, setIsCreateClubOpen] = useState(false);
  const [newClubName, setNewClubName] = useState('');
  const [newClubDescription, setNewClubDescription] = useState('');
  const [newClubAdminEmail, setNewClubAdminEmail] = useState('');
  const [newClubImageFile, setNewClubImageFile] = useState<File | null>(null);
  const [createClubError, setCreateClubError] = useState<string | null>(null);

  // Edit Club Modal state (Requirement 1: Admin assign & profile picture update)
  const [isEditClubOpen, setIsEditClubOpen] = useState(false);
  const [editClubName, setEditClubName] = useState('');
  const [editClubDescription, setEditClubDescription] = useState('');
  const [editClubAdmin, setEditClubAdmin] = useState('');
  const [editClubImageFile, setEditClubImageFile] = useState<File | null>(null);
  const [editClubImagePreview, setEditClubImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (!editClubImageFile) {
      setEditClubImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(editClubImageFile);
    setEditClubImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [editClubImageFile]);

  // Quick Assign Admin Modal state
  const [isAssignAdminOpen, setIsAssignAdminOpen] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [assignSuccess, setAssignSuccess] = useState<string | null>(null);

  // Send Mail to Club Admin Modal state
  const [isMailAdminOpen, setIsMailAdminOpen] = useState(false);
  const [mailTarget, setMailTarget] = useState<{
    email: string;
    adminName?: string;
    clubName?: string;
  } | null>(null);
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [mailSending, setMailSending] = useState(false);
  const [mailError, setMailError] = useState<string | null>(null);

  // Student details modal state (Requirement 1: Click student name to view modal)
  const [selectedStudentForModal, setSelectedStudentForModal] = useState<UserWithDetails | null>(null);

  // Notification feedback
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);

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

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [allClubs, allEvents, allStudents, allAdmins, analytics] = await Promise.all([
        api.getAllClubs(),
        api.getAllEvents(),
        api.getAllStudents().catch(() => []),
        api.getAllAdmins().catch(() => []),
        api.getSuperAdminAnalytics().catch(() => null)
      ]);
      setClubs(allClubs);
      setEvents(allEvents);
      setStudentsList(allStudents);
      setAdminsList(allAdmins);
      setAnalyticsData(analytics);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramClubId && clubs.length > 0) {
      const matched = clubs.find((c) => c.id === paramClubId);
      if (matched) {
        setSelectedClub(matched);
      }
    }
  }, [paramClubId, clubs]);

  useEffect(() => {
    if (!selectedClub) {
      setSelectedClubMembers([]);
      return;
    }
    setSelectedClubViewTab('events');
    setClubMemberSearchQuery('');
    let cancelled = false;
    setLoadingClubMembers(true);
    api
      .getClubMembers(selectedClub.id)
      .then((data) => {
        if (!cancelled) setSelectedClubMembers(data);
      })
      .catch((err) => {
        console.error('Failed to load club members:', err);
        if (!cancelled) setSelectedClubMembers([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingClubMembers(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedClub?.id]);

  useEffect(() => {
    document.title = superAdmin
      ? 'Event Flow | Super Admin Dashboard'
      : 'Event Flow | Super Admin Login';
    if (superAdmin) {
      loadDashboardData();
    }
  }, [superAdmin]);

  // Handle Super Admin Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Username and Password are required.');
      return;
    }
    setLoginLoading(true);
    setLoginError(null);

    const res = await loginSuperAdmin(loginEmail, loginPassword);
    setLoginLoading(false);

    if (!res.success) {
      setLoginError(res.message || 'Login failed.');
    }
  };

  // Handle Super Admin Logout (clears localStorage & returns cleanly to login page)
  const handleLogout = () => {
    logoutSuperAdmin();
    setLoginEmail('');
    setLoginPassword('');
    setLoginError(null);
    navigate('/super-admin', { replace: true });
  };

  // 1. IF NOT LOGGED IN AS SUPER ADMIN: SHOW COLORFUL HOME-THEMED LOGIN PAGE (100vh, no scroll)
  if (!superAdmin) {
    return (
      <div className="h-screen overflow-hidden bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200 relative">
        {/* Ambient Home-Style Colorful Glows */}
        <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[340px] bg-gradient-to-tr from-orange-500/20 via-indigo-500/15 to-purple-500/15 blur-[140px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[550px] h-[340px] bg-gradient-to-br from-indigo-500/15 via-pink-500/10 to-orange-500/15 blur-[140px] rounded-full pointer-events-none" />

        {/* Top Navbar matching HomePage */}
        <header className="flex-shrink-0 z-40 w-full backdrop-blur-md bg-white/85 dark:bg-[#09090b]/85 border-b border-slate-200/80 dark:border-zinc-800/80 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src="/logo.png"
                alt="EventFlow"
                className="h-9 sm:h-10 w-auto object-contain rounded-xl bg-white/95 px-2 py-0.5 shadow-sm group-hover:scale-105 transition-transform"
              />
              <div className="hidden sm:block pl-2.5 border-l border-slate-200 dark:border-zinc-800">
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-semibold leading-tight">
                  Northern University Bangladesh
                </p>
                <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                  Super Admin Portal
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2.5">
              <Link
                to="/"
                className="text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/60"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </Link>

              <button
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>
            </div>
          </div>
        </header>

        {/* Centered Hero + Glassmorphic Login Card */}
        <main className="flex-1 min-h-0 flex flex-col items-center justify-center px-4 py-3 relative z-10">
          <div className="w-full max-w-md space-y-3 sm:space-y-4">
            {/* Colorful Title & Badge */}
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/80 text-[11px] text-orange-700 dark:text-orange-400 font-mono font-semibold shadow-sm">
                <Sparkles className="w-3 h-3 text-orange-500" />
                <span>Registrar Governance Console</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                Super Admin{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 dark:from-orange-400 dark:via-orange-300 dark:to-indigo-400">
                  Access
                </span>
              </h1>
              <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-sm mx-auto">
                Manage university clubs, appoint moderators, and publish campus events.
              </p>
            </div>

            {/* Colorful Gradient Border Glow Card */}
            <div className="relative group">
              <div className="absolute -inset-0.5 rounded-[26px] bg-gradient-to-r from-orange-500 via-pink-500 to-indigo-600 opacity-30 blur-md group-hover:opacity-45 transition-opacity pointer-events-none" />

              <div className="relative bg-white/95 dark:bg-[#121217]/95 backdrop-blur-xl border border-slate-200/90 dark:border-zinc-800/90 rounded-3xl p-5 sm:p-6 shadow-2xl">
                {/* Card Header */}
                <div className="flex items-center gap-3 pb-3.5 mb-3.5 border-b border-slate-100 dark:border-zinc-800">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 via-orange-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-orange-500/25 flex-shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      Registrar Sign In
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Enter your Super Admin credentials to continue.
                    </p>
                  </div>
                </div>

                {loginError && (
                  <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      USERNAME / EMAIL
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-500/80" />
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="Enter super admin email"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      PASSWORD
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500/80" />
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full mt-1 py-3 rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-orange-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 hover:scale-[1.01]"
                  >
                    <span>{loginLoading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Status Footnote */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Protected Session
                  </span>
                  <span>NUB • EventFlow</span>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="flex-shrink-0 py-3 border-t border-slate-200/80 dark:border-zinc-800/80 text-center text-[11px] text-slate-400 font-mono relative z-10">
          <span>© {new Date().getFullYear()} Northern University Bangladesh • EventFlow Platform</span>
        </footer>
      </div>
    );
  }

  // 2. LOGGED IN AS SUPER ADMIN: SHOW SUPER ADMIN DASHBOARD
  const trimmedClubQuery = clubSearchQuery.trim().toLowerCase();
  const filteredClubs = clubs.filter((c) =>
    !trimmedClubQuery ||
    c.name.toLowerCase().includes(trimmedClubQuery) ||
    (c.description && c.description.toLowerCase().includes(trimmedClubQuery)) ||
    (c.admin && c.admin.toLowerCase().includes(trimmedClubQuery))
  );

  // Events filtered for selected club
  const clubSpecificEvents = selectedClub
    ? events.filter((e) => e.clubId === selectedClub.id)
    : [];

  // Filtered Events for the "Events" Tab (Requirement 3 & 4)
  const filteredEventsList = events.filter((evt) => {
    const matchesStatus = eventStatusFilter === 'ALL' || evt.status === eventStatusFilter;
    const query = eventSearchQuery.toLowerCase();
    const club = clubs.find((c) => c.id === evt.clubId);
    const clubName = club ? club.name.toLowerCase() : '';
    const matchesSearch =
      evt.title.toLowerCase().includes(query) ||
      (evt.venue && evt.venue.toLowerCase().includes(query)) ||
      (evt.description && evt.description.toLowerCase().includes(query)) ||
      clubName.includes(query);
    return matchesStatus && matchesSearch;
  });

  // Event counts for filter badges
  const draftEventsCount = events.filter((e) => e.status === 'DRAFT').length;
  const publishedEventsCount = events.filter((e) => e.status === 'PUBLISHED').length;
  const completedEventsCount = events.filter((e) => e.status === 'COMPLETED').length;
  const cancelledEventsCount = events.filter((e) => e.status === 'CANCELLED').length;

  // Helper to find club name by clubId
  const getClubName = (clubId: string) => {
    const found = clubs.find((c) => c.id === clubId);
    return found ? found.name : 'Unknown Club';
  };

  // Filtered Students List (Requirement 2: Normal users only)
  const filteredStudents = studentsList.filter((s) => {
    const q = studentSearchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.studentId && s.studentId.toLowerCase().includes(q)) ||
      (s.department && s.department.toLowerCase().includes(q)) ||
      (s.preference?.department && s.preference.department.toLowerCase().includes(q))
    );
  });

  // Filtered Admins List (Requirement 2: Admin list with assigned club)
  const filteredAdmins = adminsList.filter((a) => {
    const q = adminSearchQuery.toLowerCase();
    const clubName = (a.club?.name || getClubName(a.clubId || '')).toLowerCase();
    return (
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      (a.department && a.department.toLowerCase().includes(q)) ||
      clubName.includes(q)
    );
  });

  // Handle Search Clubs (filter locally via filteredClubs so total clubs & KPI stats remain unchanged)
  const handleSearchClubs = (query: string) => {
    setClubSearchQuery(query);
  };

  // 1. Create Club with Admin Assign Field (Requirement 1: Email must be signed up, appointment email sent)
  const handleCreateClubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClubName.trim()) {
      setCreateClubError('Club name is required.');
      return;
    }
    if (!newClubAdminEmail.trim()) {
      setCreateClubError('Administrator email is required. The moderator must be already signed up in Event Flow.');
      return;
    }

    setFormSubmitting(true);
    setCreateClubError(null);

    try {
      const formData = new FormData();
      formData.append('name', newClubName.trim());
      if (newClubDescription.trim()) {
        formData.append('description', newClubDescription.trim());
      }
      formData.append('admin', newClubAdminEmail.trim().toLowerCase());
      if (newClubImageFile) {
        formData.append('profileImage', newClubImageFile);
      }

      const created = await api.createClub(formData);

      await loadDashboardData();
      setIsCreateClubOpen(false);
      setNewClubName('');
      setNewClubDescription('');
      setNewClubAdminEmail('');
      setNewClubImageFile(null);
      setCreateClubError(null);
      setActionMessage(`Club "${created.name}" created successfully and appointment notification dispatched!`);
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error creating club';
      setCreateClubError(msg);
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Edit Club Modal with Admin field & clean image state
  const handleOpenEditClub = (club: Club) => {
    setEditClubName(club.name);
    setEditClubDescription(club.description || '');
    setEditClubAdmin(club.admin || '');
    setEditClubImageFile(null);
    setIsEditClubOpen(true);
  };

  // 2. Edit Club with Admin Assign & Profile Image Upload
  const handleEditClubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClub || !editClubName.trim()) return;
    setFormSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', editClubName.trim());
      formData.append('description', editClubDescription.trim());
      if (editClubAdmin.trim()) {
        formData.append('admin', editClubAdmin.trim().toLowerCase());
      }
      if (editClubImageFile) {
        formData.append('profileImage', editClubImageFile);
      }

      const updated = await api.updateClub(selectedClub.id, formData);
      setClubs(clubs.map((c) => (c.id === updated.id ? updated : c)));
      setSelectedClub(updated);
      setEditClubImageFile(null);
      setIsEditClubOpen(false);
      await loadDashboardData();
      setActionMessage(`Club "${updated.name}" updated successfully!`);
      setTimeout(() => setActionMessage(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating club';
      alert(msg);
    } finally {
      setFormSubmitting(false);
    }
  };

  // Quick Assign Admin Modal
  const handleOpenAssignAdmin = (club: Club) => {
    setAdminEmailInput(club.admin || '');
    setAssignSuccess(null);
    setIsAssignAdminOpen(true);
  };

  const handleAssignAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClub || !adminEmailInput.trim()) return;
    setFormSubmitting(true);
    try {
      const cleanEmail = adminEmailInput.trim().toLowerCase();
      const updated = await api.updateClub(selectedClub.id, {
        admin: cleanEmail,
      });
      setClubs(clubs.map((c) => (c.id === updated.id ? updated : c)));
      setSelectedClub(updated);
      setAssignSuccess(`Assigned ${cleanEmail} as Club Administrator successfully!`);
      setTimeout(() => {
        setIsAssignAdminOpen(false);
        setAssignSuccess(null);
      }, 2000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error assigning administrator';
      alert(msg);
    } finally {
      setFormSubmitting(false);
    }
  };

  // Open Mail Admin Modal
  const handleOpenMailModal = (target: { email?: string | null; adminName?: string; clubName?: string }) => {
    const cleanEmail = target.email?.trim() || '';
    if (!cleanEmail) {
      alert('No administrator email is assigned to this club yet.');
      return;
    }
    const matchedAdmin = adminsList.find((a) => a.email.toLowerCase() === cleanEmail.toLowerCase());
    setMailTarget({
      email: cleanEmail,
      adminName: target.adminName || matchedAdmin?.name,
      clubName: target.clubName,
    });
    setMailSubject('');
    setMailBody('');
    setMailError(null);
    setIsMailAdminOpen(true);
  };

  const handleSendMailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mailTarget?.email || !mailSubject.trim() || !mailBody.trim()) {
      setMailError('Subject and message body are required.');
      return;
    }

    setMailSending(true);
    setMailError(null);
    try {
      await api.sendAdminEmail({
        recipientEmail: mailTarget.email,
        subject: mailSubject.trim(),
        body: mailBody.trim(),
        clubName: mailTarget.clubName,
        adminName: mailTarget.adminName,
      });
      setIsMailAdminOpen(false);
      setActionMessage(`Email sent successfully to ${mailTarget.email}`);
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err: unknown) {
      setMailError(err instanceof Error ? err.message : 'Failed to send email');
    } finally {
      setMailSending(false);
    }
  };

  // Delete Club
  const handleDeleteClub = async (clubId: string) => {
    if (!window.confirm('Are you sure you want to delete this club organization?')) return;
    try {
      await api.deleteClub(clubId);
      setClubs(clubs.filter((c) => c.id !== clubId));
      setEvents(events.filter((e) => e.clubId !== clubId));
      if (selectedClub?.id === clubId) setSelectedClub(null);
      await loadDashboardData();
      setActionMessage('Club deleted successfully.');
      setTimeout(() => setActionMessage(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting club';
      alert(msg);
    }
  };

  // Delete User (Student or Club Admin)
  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) return;
    try {
      await api.deleteUser(userId);
      await loadDashboardData();
      if (selectedStudentForModal?.id === userId) {
        setSelectedStudentForModal(null);
      }
      setActionMessage(`User "${userName}" deleted successfully.`);
      setTimeout(() => setActionMessage(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting user';
      alert(msg);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 p-4 sm:p-8 relative overflow-x-hidden transition-colors duration-200">
      {/* Ambient HomePage Colorful Glows */}
      <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[340px] bg-gradient-to-tr from-orange-500/15 via-indigo-500/10 to-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[320px] bg-gradient-to-br from-indigo-500/10 via-pink-500/5 to-orange-500/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Top Header */}
      <div className="max-w-7xl mx-auto relative z-30 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-zinc-800/80 animate-fade-up">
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
                University Registrar Console
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Super Admin{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-indigo-600 dark:from-orange-400 dark:to-indigo-400">
                Dashboard
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
              Institution-wide governance: Clubs Directory, Administrator Assignment, and Events Management.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsCreateClubOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-orange-600/25 transition-all flex items-center gap-1.5 hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Club</span>
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Menu Dropdown: All University Events, Registered Students, Club Administrators, Sign Out */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
                isMenuOpen || activeTab === 'events' || activeTab === 'students' || activeTab === 'admins'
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
                className="absolute right-0 mt-2 w-64 rounded-2xl bg-white/95 dark:bg-[#121217]/95 backdrop-blur-xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-1.5 z-50 animate-fade-up"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setActiveTab('events');
                    setIsMenuOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    activeTab === 'events'
                      ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>All University Events</span>
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      activeTab === 'events'
                        ? 'bg-white/20 text-white'
                        : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    }`}
                  >
                    {events.length}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setActiveTab('students');
                    setIsMenuOpen(false);
                  }}
                  className={`w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    activeTab === 'students'
                      ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    <span>Registered Students</span>
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      activeTab === 'students'
                        ? 'bg-white/20 text-white'
                        : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    }`}
                  >
                    {studentsList.length}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setActiveTab('admins');
                    setIsMenuOpen(false);
                  }}
                  className={`w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    activeTab === 'admins'
                      ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/80'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    <span>Club Administrators</span>
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      activeTab === 'admins'
                        ? 'bg-white/20 text-white'
                        : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    }`}
                  >
                    {adminsList.length}
                  </span>
                </button>

                <div className="my-1.5 border-t border-slate-100 dark:border-zinc-800" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {actionMessage && (
        <div className="max-w-7xl mx-auto relative z-10 mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 animate-fade-up">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Executive KPI Summary Strip */}
      <ExecutiveKpiStrip
        clubs={clubs}
        events={events}
        students={studentsList}
        admins={adminsList}
        onJumpToClubs={() => {
          setActiveTab('clubs');
          setSelectedClub(null);
        }}
        onJumpToDrafts={() => {
          setActiveTab('events');
          setEventStatusFilter(draftEventsCount > 0 ? 'DRAFT' : 'ALL');
        }}
        onJumpToStudents={() => setActiveTab('students')}
      />

      {/* Main Navigation Tabs: Analytics Overview & Clubs Directory */}
      <div className="max-w-7xl mx-auto relative z-10 mt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-zinc-800/80 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === 'analytics'
                  ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-lg shadow-orange-600/25'
                  : 'text-slate-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800/70 hover:text-orange-600 dark:hover:text-orange-400'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Analytics Overview</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('clubs');
                setSelectedClub(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                activeTab === 'clubs'
                  ? 'bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white shadow-lg shadow-orange-600/25'
                  : 'text-slate-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800/70 hover:text-orange-600 dark:hover:text-orange-400'
              }`}
            >
              <Building className="w-4 h-4" />
              <span>Clubs Directory</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeTab === 'clubs' ? 'bg-white/20 text-white' : 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
              }`}>
                {clubs.length}
              </span>
            </button>
          </div>

          {activeTab === 'clubs' && !selectedClub && (
            <div className="relative w-full sm:w-80 lg:w-96">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-500/80" />
              <input
                type="text"
                value={clubSearchQuery}
                onChange={(e) => handleSearchClubs(e.target.value)}
                placeholder="Search clubs by name or admin email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/60 text-xs focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 outline-none shadow-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 0: EXECUTIVE ANALYTICS & INSIGHTS                          */}
      {/* ============================================================== */}
      {activeTab === 'analytics' && (
        loading && events.length === 0 ? (
          <div className="max-w-7xl mx-auto mt-8">
            <LoadingSpinner message="Loading dashboard analytics..." />
          </div>
        ) : (
          <SuperAdminAnalytics
            clubs={clubs}
            events={events}
            students={studentsList}
            admins={adminsList}
            analytics={analyticsData}
            isDarkMode={isDarkMode}
            onNavigateEventsByStatus={(status) => {
              setEventStatusFilter(status);
              setActiveTab('events');
            }}
            onSelectClub={(club) => {
              setSelectedClub(club);
              setClubEventsFilter('ALL');
              setActiveTab('clubs');
            }}
          />
        )
      )}

      {/* ============================================================== */}
      {/* TAB 1: CLUBS DIRECTORY (LIST VIEW -> CLUB DETAILS + EVENTS)    */}
      {/* ============================================================== */}
      {activeTab === 'clubs' && (
        <div className="max-w-7xl mx-auto relative z-10 mt-6 space-y-6 animate-fade-up">
          {!selectedClub ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <Building className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                    <span>Clubs List ({filteredClubs.length})</span>
                  </h2>
                  <span className="text-[11px] font-mono text-slate-400">
                    Click any club row to view details, events & governance controls
                  </span>
                </div>

                {loading ? (
                  <LoadingSpinner message="Loading clubs..." />
                ) : filteredClubs.length === 0 ? (
                  <div className="p-8 text-center bg-white dark:bg-[#121217] rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
                    No clubs found.
                  </div>
                ) : (
                  <div className="bg-white/95 dark:bg-[#121217]/95 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-zinc-900/70 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-mono uppercase text-slate-500 dark:text-zinc-400">
                          <tr>
                            <th className="py-3.5 px-4 font-semibold">Club Name</th>
                            <th className="py-3.5 px-4 font-semibold">Moderator Email</th>
                            <th className="py-3.5 px-4 font-semibold">Events</th>
                            <th className="py-3.5 px-4 font-semibold">Created</th>
                            <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                          {filteredClubs.map((club) => {
                            const clubEventsCount = events.filter((e) => e.clubId === club.id).length;
                            return (
                              <tr
                                key={club.id}
                                onClick={() => {
                                  setSelectedClub(club);
                                  setClubEventsFilter('ALL');
                                }}
                                className="hover:bg-orange-50/40 dark:hover:bg-zinc-900/60 transition-colors cursor-pointer group"
                              >
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-3">
                                    {club.profileImage ? (
                                      <img
                                        src={club.profileImage}
                                        alt={club.name}
                                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-zinc-700"
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                        {club.name.slice(0, 2).toUpperCase()}
                                      </div>
                                    )}
                                    <span className="font-bold text-sm text-slate-900 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                                      {club.name}
                                    </span>
                                  </div>
                                </td>

                                <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-zinc-300">
                                  {club.admin ? (
                                    <span>{club.admin}</span>
                                  ) : (
                                    <span className="text-amber-600 dark:text-amber-400 italic">Unassigned</span>
                                  )}
                                </td>

                                <td className="py-3.5 px-4 font-mono">
                                  <span className="px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200/50 text-[11px] font-semibold">
                                    {clubEventsCount} Events
                                  </span>
                                </td>

                                <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-zinc-400">
                                  {club.createdAt ? new Date(club.createdAt).toLocaleDateString() : 'N/A'}
                                </td>

                                <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedClub(club);
                                        setClubEventsFilter('ALL');
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 dark:bg-zinc-800 dark:hover:bg-orange-950/40 text-slate-700 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Details</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteClub(club.id)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                                      title="Delete Club"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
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
            </>
          ) : (
            /* SELECTED CLUB FULL DETAILS & CLUB-SPECIFIC EVENTS VIEW */
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedClub(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 hover:border-orange-500/50 hover:text-orange-600 dark:hover:text-orange-400 text-xs font-semibold inline-flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Clubs List</span>
                </button>
              </div>

              {/* Club Details Card */}
              <div className="p-6 rounded-3xl bg-white/95 dark:bg-[#121217]/95 border border-slate-200 dark:border-zinc-800 shadow-lg space-y-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                  <div className="flex items-start gap-4">
                    {selectedClub.profileImage ? (
                      <img
                        src={selectedClub.profileImage}
                        alt={selectedClub.name}
                        className="w-20 h-20 rounded-2xl object-cover ring-2 ring-orange-500/30 shadow-md shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-orange-500 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl font-mono shrink-0 shadow-md">
                        {selectedClub.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                          {selectedClub.name}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60">
                          Official Club
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
                        {selectedClub.description || 'No detailed description provided for this club.'}
                      </p>
                      <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-zinc-400">
                        <span className="flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-orange-500" />
                          Admin: <strong className="text-slate-800 dark:text-zinc-200">{selectedClub.admin || 'None Assigned'}</strong>
                        </span>
                        {selectedClub.createdAt && (
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                            Created: {new Date(selectedClub.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Club Governance Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenEditClub(selectedClub)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Update Club</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenAssignAdmin(selectedClub)}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Assign Admin</span>
                    </button>
                    {selectedClub.admin && (
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenMailModal({
                            email: selectedClub.admin,
                            clubName: selectedClub.name,
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                        title={`Send email to ${selectedClub.admin}`}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send Mail</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteClub(selectedClub.id)}
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Club</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Club-Specific Visual Analytics (Status Donut) */}
              <ClubMiniAnalytics
                club={selectedClub}
                clubEvents={clubSpecificEvents}
                confirmedRegistrations={analyticsData?.registrationsByClub?.[selectedClub.id] ?? 0}
                isDarkMode={isDarkMode}
              />

              {/* Option Switcher inside Selected Club: Events vs Members */}
              <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white/90 dark:bg-[#121217]/90 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 w-fit shadow-sm">
                <button
                  type="button"
                  onClick={() => setSelectedClubViewTab('events')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    selectedClubViewTab === 'events'
                      ? 'bg-gradient-to-r from-orange-600 to-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Events</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      selectedClubViewTab === 'events' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-zinc-800'
                    }`}
                  >
                    {clubSpecificEvents.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedClubViewTab('members')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                    selectedClubViewTab === 'members'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Members</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                      selectedClubViewTab === 'members' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-zinc-800'
                    }`}
                  >
                    {selectedClubMembers.length}
                  </span>
                </button>
              </div>

              {selectedClubViewTab === 'members' ? (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold flex items-center gap-2">
                        <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <span>Members of {selectedClub.name}</span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60">
                          {selectedClubMembers.length}
                        </span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                        Students joined to this club automatically receive a 10% discount on its paid events.
                      </p>
                    </div>
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search club members..."
                        value={clubMemberSearchQuery}
                        onChange={(e) => setClubMemberSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                  </div>

                  {loadingClubMembers ? (
                    <LoadingSpinner message="Loading club members..." />
                  ) : (() => {
                    const filteredMembers = selectedClubMembers.filter((m) => {
                      const q = clubMemberSearchQuery.toLowerCase();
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
                        <div className="p-10 text-center bg-white/90 dark:bg-[#121217]/90 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
                          {selectedClubMembers.length === 0
                            ? 'No students have joined this club as members yet.'
                            : 'No members match your search filter.'}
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
                /* Club Events with Status Filters (ALL, DRAFT, PUBLISHED, COMPLETED, CANCELLED) */
                (() => {
                const clubAllEvents = clubSpecificEvents;
                const cDraft = clubAllEvents.filter((e) => e.status === 'DRAFT').length;
                const cPublished = clubAllEvents.filter((e) => e.status === 'PUBLISHED').length;
                const cCompleted = clubAllEvents.filter((e) => e.status === 'COMPLETED').length;
                const cCancelled = clubAllEvents.filter((e) => e.status === 'CANCELLED').length;
                const filteredClubEvents = clubAllEvents.filter(
                  (e) => clubEventsFilter === 'ALL' || e.status === clubEventsFilter
                );

                return (
                  <div className="space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                          <span>Events under {selectedClub.name}</span>
                          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200/60">
                            {filteredClubEvents.length}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                          Click any event to inspect full details, approve drafts, change status, or delete.
                        </p>
                      </div>

                      {/* Status Filter Pills */}
                      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/60 dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800">
                        {[
                          { key: 'ALL', label: 'All', count: clubAllEvents.length },
                          { key: 'DRAFT', label: 'Draft', count: cDraft },
                          { key: 'PUBLISHED', label: 'Published', count: cPublished },
                          { key: 'COMPLETED', label: 'Completed', count: cCompleted },
                          { key: 'CANCELLED', label: 'Cancelled', count: cCancelled },
                        ].map((tab) => (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setClubEventsFilter(tab.key as 'ALL' | EventStatus)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                              clubEventsFilter === tab.key
                                ? 'bg-gradient-to-r from-orange-600 to-indigo-600 text-white shadow-sm'
                                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                            }`}
                          >
                            <span>{tab.label}</span>
                            <span
                              className={`text-[10px] px-1.5 rounded-full font-mono ${
                                clubEventsFilter === tab.key ? 'bg-white/20 text-white' : 'bg-slate-300/60 dark:bg-zinc-800'
                              }`}
                            >
                              {tab.count}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredClubEvents.length === 0 ? (
                      <div className="p-10 text-center bg-white/90 dark:bg-[#121217]/90 rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
                        No events found under this filter.
                      </div>
                    ) : (
                      <CategoryEventSections
                        events={filteredClubEvents}
                        clubs={clubs}
                        showStatusOnBadge={true}
                        onSelectEvent={(evt) =>
                          navigate(`/events/${evt.id}`, {
                            state: {
                              from: 'super-admin',
                              backTo: `/super-admin?tab=clubs&clubId=${selectedClub.id}`,
                            },
                          })
                        }
                      />
                    )}
                  </div>
                );
              })()
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: ALL UNIVERSITY EVENTS VIEW WITH STATUS FILTERS           */}
      {/* (Requirement 3: events namer akta option add koro, seikhane click korle sob events dekha jabe and DRAFT, COMPLETED etc filter kora jabe) */}
      {/* ============================================================== */}
      {activeTab === 'events' && (
        <div className="max-w-7xl mx-auto mt-6 space-y-6">
          {/* Controls: Search and Status Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Status Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/60 dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800">
              <button
                onClick={() => setEventStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  eventStatusFilter === 'ALL'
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
                onClick={() => setEventStatusFilter('DRAFT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  eventStatusFilter === 'DRAFT'
                    ? 'bg-white dark:bg-zinc-800 text-amber-600 dark:text-amber-400 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                <span>Draft</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-mono">
                  {draftEventsCount}
                </span>
              </button>

              <button
                onClick={() => setEventStatusFilter('PUBLISHED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  eventStatusFilter === 'PUBLISHED'
                    ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                <span>Published</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-mono">
                  {publishedEventsCount}
                </span>
              </button>

              <button
                onClick={() => setEventStatusFilter('COMPLETED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  eventStatusFilter === 'COMPLETED'
                    ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                <span>Completed</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-mono">
                  {completedEventsCount}
                </span>
              </button>

              <button
                onClick={() => setEventStatusFilter('CANCELLED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  eventStatusFilter === 'CANCELLED'
                    ? 'bg-white dark:bg-zinc-800 text-rose-600 dark:text-rose-400 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                <span>Cancelled</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-mono">
                  {cancelledEventsCount}
                </span>
              </button>
            </div>

            {/* Event Search Input */}
            <div className="w-full md:w-72">
              <input
                type="text"
                value={eventSearchQuery}
                onChange={(e) => setEventSearchQuery(e.target.value)}
                placeholder="Search events by title or venue..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          {/* Category-Grouped Minimal Event Showcase */}
          {filteredEventsList.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#121217] rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
              No events found matching the selected filter.
            </div>
          ) : (
            <CategoryEventSections
              events={filteredEventsList}
              clubs={clubs}
              showStatusOnBadge={true}
              onSelectEvent={(evt) =>
                navigate(`/events/${evt.id}`, {
                  state: { from: 'super-admin', backTo: '/super-admin?tab=events' },
                })
              }
            />
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: REGISTERED STUDENTS (NORMAL USERS ONLY)                 */}
      {/* ============================================================== */}
      {activeTab === 'students' && (
        <div className="max-w-7xl mx-auto mt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Registered Students Directory</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                  {filteredStudents.length} Students
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                All regular student accounts registered in Event Flow
              </p>
            </div>

            <div className="w-full sm:w-80 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={studentSearchQuery}
                onChange={(e) => setStudentSearchQuery(e.target.value)}
                placeholder="Search by name, student ID, department, email..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#121217] rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
              No registered students found matching your search.
            </div>
          ) : (
            <div className="bg-white dark:bg-[#121217] rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-zinc-900/70 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-mono uppercase text-slate-500 dark:text-zinc-400">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Student Name</th>
                      <th className="py-3.5 px-4 font-semibold">Email</th>
                      <th className="py-3.5 px-4 font-semibold">Student ID</th>
                      <th className="py-3.5 px-4 font-semibold">Department</th>
                      <th className="py-3.5 px-4 font-semibold">Grad. Year</th>
                      <th className="py-3.5 px-4 font-semibold">Phone</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                    {filteredStudents.map((stu) => (
                      <tr
                        key={stu.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-zinc-900/50 transition-colors group"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-bold flex items-center justify-center shrink-0 border border-orange-200/50">
                              {stu.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-bold text-slate-900 dark:text-zinc-100">
                              {stu.name}
                            </span>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-zinc-400">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{stu.email}</span>
                          </div>
                        </td>

                        {/* Student ID */}
                        <td className="py-3.5 px-4 font-mono font-medium text-slate-700 dark:text-zinc-300">
                          {stu.studentId || <span className="text-slate-400">N/A</span>}
                        </td>

                        {/* Department */}
                        <td className="py-3.5 px-4 text-slate-700 dark:text-zinc-300">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-[11px] font-mono">
                            {stu.department || stu.preference?.department || 'N/A'}
                          </span>
                        </td>

                        {/* Graduation Year */}
                        <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-zinc-400">
                          {stu.preference?.graduationYear || 'N/A'}
                        </td>

                        {/* Phone */}
                        <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-zinc-400">
                          {stu.phone || 'N/A'}
                        </td>

                        {/* Action: Open modal & Delete user */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedStudentForModal(stu)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 dark:bg-zinc-800 dark:hover:bg-orange-950/40 text-slate-700 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400 font-medium text-[11px] inline-flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-zinc-700"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Details</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(stu.id, stu.name)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                              title="Delete Student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: CLUB ADMINISTRATORS & MODERATORS LIST                   */}
      {/* ============================================================== */}
      {activeTab === 'admins' && (
        <div className="max-w-7xl mx-auto mt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>Club Administrators Directory</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                  {filteredAdmins.length} Admins
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Designated club moderators and their managed student organizations
              </p>
            </div>

            <div className="w-full sm:w-80 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={adminSearchQuery}
                onChange={(e) => setAdminSearchQuery(e.target.value)}
                placeholder="Search by admin name, email, club name..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
              />
            </div>
          </div>

          {filteredAdmins.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#121217] rounded-2xl border border-slate-200 dark:border-zinc-800 text-xs text-slate-400">
              No club administrators found matching your search.
            </div>
          ) : (
            <div className="bg-white/95 dark:bg-[#121217]/95 rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-zinc-900/70 border-b border-slate-200 dark:border-zinc-800 text-[11px] font-mono uppercase text-slate-500 dark:text-zinc-400">
                    <tr>
                      <th className="py-3.5 px-4 font-semibold">Name</th>
                      <th className="py-3.5 px-4 font-semibold">Email</th>
                      <th className="py-3.5 px-4 font-semibold">Mobile</th>
                      <th className="py-3.5 px-4 font-semibold">Department</th>
                      <th className="py-3.5 px-4 font-semibold">Club</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                    {filteredAdmins.map((adm) => {
                      const affiliatedClub =
                        adm.club ||
                        clubs.find(
                          (c) =>
                            c.id === adm.clubId ||
                            (c.admin && c.admin.toLowerCase() === adm.email.toLowerCase())
                        );
                      return (
                        <tr
                          key={adm.id}
                          className="hover:bg-orange-50/30 dark:hover:bg-zinc-900/50 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-zinc-100">
                            {adm.name}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-zinc-300">
                            {adm.email}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-zinc-400">
                            {adm.phone || 'N/A'}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-zinc-300">
                            {adm.department || 'N/A'}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-orange-600 dark:text-orange-400">
                            {affiliatedClub ? affiliatedClub.name : 'Unassigned'}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenMailModal({
                                    email: adm.email,
                                    adminName: adm.name,
                                    clubName: affiliatedClub?.name,
                                  })
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 dark:bg-indigo-950/40 dark:hover:bg-indigo-600 text-indigo-700 hover:text-white dark:text-indigo-300 font-medium text-[11px] inline-flex items-center gap-1.5 transition-colors border border-indigo-200 dark:border-indigo-800"
                                title={`Send email to ${adm.email}`}
                              >
                                <Mail className="w-3.5 h-3.5" />
                                <span>Mail</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedStudentForModal(adm)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 dark:bg-zinc-800 dark:hover:bg-orange-950/40 text-slate-700 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400 font-medium text-[11px] inline-flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-zinc-700"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Details</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(adm.id, adm.name)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                                title="Delete Administrator"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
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
      )}

      {/* ============================================================== */}
      {/* CREATE CLUB MODAL (Requirement 1: Admin assign korar field add koro) */}
      {/* ============================================================== */}
      <Modal
        isOpen={isCreateClubOpen}
        onClose={() => setIsCreateClubOpen(false)}
        title="Register New Club"
        subtitle="Provide information to establish a new university organization"
      >
        <form onSubmit={handleCreateClubSubmit} className="space-y-3.5">
          {createClubError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
              <div>
                <p className="font-semibold">{createClubError}</p>
                {createClubError.includes('Email is not found') && (
                  <p className="text-[11px] text-rose-500 mt-0.5">
                    The appointed person must first create a student account in Event Flow. Once registered, you can assign them here.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-300 flex items-start gap-2.5">
            <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong>Admin Prerequisite & Appointment Email:</strong> The designated moderator must be already registered in Event Flow. When the club is created, their account will be promoted to Club Admin and an official appointment email will be dispatched.
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              CLUB NAME *
            </label>
            <input
              type="text"
              required
              value={newClubName}
              onChange={(e) => {
                setNewClubName(e.target.value);
                setCreateClubError(null);
              }}
              placeholder="e.g. Artificial Intelligence Research Society"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              CLUB DESCRIPTION
            </label>
            <textarea
              rows={3}
              value={newClubDescription}
              onChange={(e) => setNewClubDescription(e.target.value)}
              placeholder="Brief description of the club's mission and activities..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          {/* Requirement 1: Admin assign field during club create */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              ASSIGN CLUB ADMINISTRATOR EMAIL * (REQUIRED)
            </label>
            <input
              type="email"
              required
              value={newClubAdminEmail}
              onChange={(e) => {
                setNewClubAdminEmail(e.target.value);
                setCreateClubError(null);
              }}
              placeholder="e.g. student@gmail.com (Must be registered in Event Flow)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
              Required. The designated moderator will receive official credentials and login access.
            </span>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              CLUB LOGO / PROFILE IMAGE
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setNewClubImageFile(e.target.files?.[0] || null)}
              className="w-full text-xs font-mono text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:bg-indigo-50 file:text-indigo-600 dark:file:bg-indigo-950 dark:file:text-indigo-400"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsCreateClubOpen(false)}
              className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="px-5 py-2 text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50"
            >
              {formSubmitting ? 'Registering...' : 'Register Club'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ============================================================== */}
      {/* EDIT CLUB DETAILS MODAL (Requirement 1: Admin assign korar field during edit) */}
      {/* ============================================================== */}
      <Modal
        isOpen={isEditClubOpen}
        onClose={() => setIsEditClubOpen(false)}
        title="Update Club Details"
        subtitle={`Modify information for "${selectedClub?.name}"`}
      >
        <form onSubmit={handleEditClubSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              CLUB NAME *
            </label>
            <input
              type="text"
              required
              value={editClubName}
              onChange={(e) => setEditClubName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              CLUB DESCRIPTION
            </label>
            <textarea
              rows={3}
              value={editClubDescription}
              onChange={(e) => setEditClubDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          {/* Requirement 1: Admin assign korar field during club edit */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              ASSIGNED CLUB ADMINISTRATOR EMAIL
            </label>
            <input
              type="email"
              value={editClubAdmin}
              onChange={(e) => setEditClubAdmin(e.target.value)}
              placeholder="e.g. moderator@gmail.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
              Updating this email assigns the user as moderator for this organization.
            </span>
          </div>

          {/* Club Profile Picture Upload / Update */}
          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
              CLUB LOGO / PROFILE PICTURE
            </label>
            <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50">
              {editClubImagePreview ? (
                <img
                  src={editClubImagePreview}
                  alt="New preview"
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-orange-500/40 shrink-0"
                />
              ) : selectedClub?.profileImage ? (
                <img
                  src={selectedClub.profileImage}
                  alt={selectedClub.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-zinc-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-orange-500 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {selectedClub?.name?.slice(0, 2).toUpperCase() || 'CL'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditClubImageFile(e.target.files?.[0] || null)}
                  className="w-full text-xs font-mono text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-orange-50 file:text-orange-600 dark:file:bg-orange-950/60 dark:file:text-orange-400 cursor-pointer"
                />
                <span className="text-[10px] text-slate-400 font-mono mt-1 block truncate">
                  {editClubImageFile
                    ? `Selected: ${editClubImageFile.name}`
                    : 'Leave empty to keep current club profile picture.'}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsEditClubOpen(false)}
              className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitting}
              className="px-5 py-2 text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50"
            >
              {formSubmitting ? 'Saving...' : 'Save Updates'}
            </button>
          </div>
        </form>
      </Modal>

      {/* QUICK ASSIGN ADMIN MODAL */}
      <Modal
        isOpen={isAssignAdminOpen}
        onClose={() => setIsAssignAdminOpen(false)}
        title="Assign Club Administrator"
        subtitle={`Designate moderator for "${selectedClub?.name}"`}
      >
        <form onSubmit={handleAssignAdminSubmit} className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
            Enter the student or moderator&apos;s email address. Once submitted, that user will be appointed as the designated administrator for this club.
          </p>

          {assignSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>{assignSuccess}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
              MODERATOR EMAIL ADDRESS *
            </label>
            <input
              type="email"
              required
              value={adminEmailInput}
              onChange={(e) => setAdminEmailInput(e.target.value)}
              placeholder="e.g. moderator@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsAssignAdminOpen(false)}
              className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formSubmitting || !adminEmailInput.trim()}
              className="px-5 py-2 text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-50"
            >
              {formSubmitting ? 'Updating...' : 'Set as Club Administrator'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Student / Administrator Details Modal */}
      <Modal
        isOpen={!!selectedStudentForModal}
        onClose={() => setSelectedStudentForModal(null)}
        title={selectedStudentForModal?.role === 'ADMIN' ? 'Administrator Details' : 'Student Details'}
        subtitle={selectedStudentForModal ? `Detailed profile for ${selectedStudentForModal.name}` : ''}
        maxWidth="2xl"
      >
        {selectedStudentForModal && (() => {
          const isAdminProfile = selectedStudentForModal.role === 'ADMIN';
          const adminClub = isAdminProfile
            ? selectedStudentForModal.club ||
              clubs.find(
                (c) =>
                  c.id === selectedStudentForModal.clubId ||
                  (c.admin && c.admin.toLowerCase() === selectedStudentForModal.email.toLowerCase())
              )
            : null;
          return (
          <div className="space-y-5">
            {/* Header info */}
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-orange-50/80 to-indigo-50/70 dark:from-orange-950/30 dark:to-indigo-950/30 border border-orange-200/60 dark:border-zinc-800">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-indigo-600 text-white font-bold text-xl flex items-center justify-center shrink-0 shadow-md shadow-orange-500/25">
                {selectedStudentForModal.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-base text-slate-900 dark:text-zinc-100 truncate">
                    {selectedStudentForModal.name}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                    isAdminProfile
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                  }`}>
                    {isAdminProfile ? 'CLUB ADMIN' : 'REGULAR STUDENT'}
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 flex items-center gap-1.5 mt-1">
                  <Mail className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span>{selectedStudentForModal.email}</span>
                </p>
                {isAdminProfile && (
                  <p className="text-xs font-mono text-orange-600 dark:text-orange-400 flex items-center gap-1.5 mt-1">
                    <Building className="w-3.5 h-3.5 shrink-0" />
                    <span>Managed Club: <strong>{adminClub ? adminClub.name : 'Unassigned'}</strong></span>
                  </p>
                )}
                {selectedStudentForModal.createdAt && (
                  <p className="text-[10px] text-slate-400 font-mono mt-1">
                    Registered On: {new Date(selectedStudentForModal.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            {/* Academic & Contact Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Student ID</span>
                <strong className="text-slate-800 dark:text-zinc-200 text-xs block mt-0.5">
                  {selectedStudentForModal.studentId || 'N/A'}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Department</span>
                <strong className="text-slate-800 dark:text-zinc-200 text-xs block mt-0.5 truncate">
                  {selectedStudentForModal.department || selectedStudentForModal.preference?.department || 'N/A'}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Grad. Year</span>
                <strong className="text-slate-800 dark:text-zinc-200 text-xs block mt-0.5">
                  {selectedStudentForModal.preference?.graduationYear || 'N/A'}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Phone</span>
                <strong className="text-slate-800 dark:text-zinc-200 text-xs block mt-0.5 truncate">
                  {selectedStudentForModal.phone || 'N/A'}
                </strong>
              </div>
            </div>

            {/* Bio Section */}
            <div>
              <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase mb-1.5">
                Biography / About
              </h4>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800/80 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                {selectedStudentForModal.preference?.bio ? (
                  <span>"{selectedStudentForModal.preference.bio}"</span>
                ) : (
                  <span className="text-slate-400 italic">No bio provided by this student yet.</span>
                )}
              </div>
            </div>

            {/* Hobbies, Interests & Preferred Tags */}
            <div className="space-y-3">
              <div>
                <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase mb-1.5">
                  Hobbies
                </h4>
                {selectedStudentForModal.preference?.hobbies && selectedStudentForModal.preference.hobbies.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStudentForModal.preference.hobbies.map((h) => (
                      <span key={h} className="px-2.5 py-1 rounded-lg text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-mono">
                        {h}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic font-mono">None specified</span>
                )}
              </div>

              <div>
                <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase mb-1.5">
                  Interests
                </h4>
                {selectedStudentForModal.preference?.interests && selectedStudentForModal.preference.interests.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStudentForModal.preference.interests.map((i) => (
                      <span key={i} className="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-mono">
                        {i}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic font-mono">None specified</span>
                )}
              </div>

              <div>
                <h4 className="text-xs font-mono font-semibold text-slate-400 uppercase mb-1.5">
                  Preferred Event Tags
                </h4>
                {selectedStudentForModal.preference?.preferredTags && selectedStudentForModal.preference.preferredTags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStudentForModal.preference.preferredTags.map((t) => (
                      <span key={t} className="px-2.5 py-1 rounded-lg text-xs bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-mono">
                        #{t}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic font-mono">None specified</span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleDeleteUser(selectedStudentForModal.id, selectedStudentForModal.name)}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAdminProfile ? 'Delete Administrator' : 'Delete Student'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedStudentForModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
          );
        })()}
      </Modal>

      {/* ============================================================== */}
      {/* SEND EMAIL TO CLUB ADMIN MODAL                                 */}
      {/* ============================================================== */}
      <Modal
        isOpen={isMailAdminOpen}
        onClose={() => setIsMailAdminOpen(false)}
        title="Send Email to Club Admin"
        subtitle={mailTarget ? `Sending official message to ${mailTarget.clubName || 'Club Administrator'}` : ''}
        maxWidth="lg"
      >
        <form onSubmit={handleSendMailSubmit} className="space-y-4">
          {mailTarget && (
            <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900/50 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-slate-500 dark:text-zinc-400">TO:</span>
                <span className="font-bold text-slate-900 dark:text-zinc-100">
                  {mailTarget.adminName ? `${mailTarget.adminName} (${mailTarget.email})` : mailTarget.email}
                </span>
              </div>
              {mailTarget.clubName && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-slate-500 dark:text-zinc-400">CLUB:</span>
                  <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                    {mailTarget.clubName}
                  </span>
                </div>
              )}
            </div>
          )}

          {mailError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{mailError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
              SUBJECT
            </label>
            <input
              type="text"
              required
              value={mailSubject}
              onChange={(e) => setMailSubject(e.target.value)}
              placeholder="e.g. Regarding Upcoming Event Approval / Club Update"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/40 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
              MESSAGE BODY
            </label>
            <textarea
              required
              rows={6}
              value={mailBody}
              onChange={(e) => setMailBody(e.target.value)}
              placeholder="Write your official message to the club administrator..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/40 outline-none resize-y"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={mailSending}
              onClick={() => setIsMailAdminOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mailSending}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5 disabled:opacity-50 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{mailSending ? 'Sending...' : 'Send Email'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SuperAdminPortal;
