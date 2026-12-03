import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Flame,
  Sparkles,
  Shield,
  Ticket,
  QrCode,
  CreditCard,
  Users,
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  LogIn,
  UserPlus,
  Building,
  GraduationCap,
  Plane,
  Award,
  BookOpen,
  Layers,
  Search,
  Compass,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  X,
  ChevronRight,
  Check,
  Smartphone,
  BarChart3,
  Bell,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { Club, BackendEvent } from '../types';
import universityImg from '../assets/university.jpg';

// Curated Demo Events for vibrant visual presentation
const DEMO_EVENTS: BackendEvent[] = [
  {
    id: 'demo-event-1',
    title: 'NUB National Hackathon & AI Symposium 2026',
    description: 'A 24-hour university-wide hackathon focusing on AI agents, cloud architectures, and civic technologies. Organized by NUB Computer Club.',
    category: 'Hackathon',
    tags: ['AI / ML', 'Competitive Programming', 'Workshop'],
    date: '2026-12-15T09:00:00.000Z',
    time: '09:00 AM - 09:00 PM',
    venue: 'NUB Permanent Campus Auditorium, Ashkona',
    registrationFee: '150.00',
    bannerImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
    registrationDeadline: '2026-12-10T23:59:59.000Z',
    capacity: 250,
    status: 'PUBLISHED',
    clubId: 'demo-club-1',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z'
  },
  {
    id: 'demo-event-2',
    title: 'RoboQuest 2026: Autonomous Line Follower Championship',
    description: 'National robotics arena challenge featuring autonomous micro-bots, maze solvers, and industrial automation prototypes.',
    category: 'Robotics',
    tags: ['Robotics', 'Hardware', 'Competition'],
    date: '2026-12-22T10:00:00.000Z',
    time: '10:00 AM - 06:00 PM',
    venue: 'Ground Floor Atrium, NUB Permanent Campus',
    registrationFee: '0.00',
    bannerImage: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
    registrationDeadline: '2026-12-18T23:59:59.000Z',
    capacity: 180,
    status: 'PUBLISHED',
    clubId: 'demo-club-2',
    createdAt: '2026-11-05T00:00:00.000Z',
    updatedAt: '2026-11-05T00:00:00.000Z'
  },
  {
    id: 'demo-event-3',
    title: 'Annual Cultural Gala & Campus Music Festival',
    description: 'A grand celebration of cultural performances, acoustic bands, traditional drama, and artistic exhibitions by talented NUBians.',
    category: 'Cultural',
    tags: ['Music', 'Drama', 'Cultural Gala'],
    date: '2027-01-08T15:00:00.000Z',
    time: '03:00 PM - 09:30 PM',
    venue: 'Permanent Campus Open Amphitheater, Ashkona',
    registrationFee: '0.00',
    bannerImage: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80',
    registrationDeadline: '2027-01-05T23:59:59.000Z',
    capacity: 600,
    status: 'PUBLISHED',
    clubId: 'demo-club-3',
    createdAt: '2026-11-10T00:00:00.000Z',
    updatedAt: '2026-11-10T00:00:00.000Z'
  },
  {
    id: 'demo-event-4',
    title: 'Executive Leadership & FinTech Career Masterclass',
    description: 'Industry insights into modern digital banking, startup incubation, and international career paths by senior corporate executives.',
    category: 'Seminar',
    tags: ['Business', 'Career', 'FinTech'],
    date: '2027-01-18T11:00:00.000Z',
    time: '11:00 AM - 02:00 PM',
    venue: 'Virtual Seminar Room & NUB Conference Hall 1',
    registrationFee: '50.00',
    bannerImage: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80',
    registrationDeadline: '2027-01-15T23:59:59.000Z',
    capacity: 150,
    status: 'PUBLISHED',
    clubId: 'demo-club-4',
    createdAt: '2026-11-12T00:00:00.000Z',
    updatedAt: '2026-11-12T00:00:00.000Z'
  }
];

export const HomePage: React.FC = () => {
  const { currentUser, superAdmin, loginUser, logoutUser } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Login Modal State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Live Data & Filters
  const [clubs, setClubs] = useState<Club[]>([]);
  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [eventCategoryFilter, setEventCategoryFilter] = useState<'all' | 'free'>('all');
  const [activeHubTab, setActiveHubTab] = useState<number>(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqItems = [
    {
      badge: 'Registration',
      question: 'How do I register for a campus event on EventFlow?',
      answer:
        'Create a student account on the Sign Up page or log in via Sign In, then open any published event from Campus Events or Recommended Events in your Student Portal and click "Register Event". Free events generate your digital ticket immediately, while paid events complete checkout through the integrated bKash modal.',
    },
    {
      badge: 'Recommendations',
      question: 'How does the Recommended Events tab select events for me?',
      answer:
        'EventFlow analyzes your Hobbies, Technical & Academic Interests, Preferred Event Categories, Academic Department, and Bio keywords against all active published events, ranking the strongest matches with a percentage match badge. Updating your Student Profile refreshes your personalized list immediately.',
    },
    {
      badge: 'Payments',
      question: 'What happens if I leave checkout before completing a paid registration?',
      answer:
        'Incomplete checkouts do not lock your registration. If you close the payment step or go back before verifying your transaction, you can restart registration cleanly whenever you are ready.',
    },
    {
      badge: 'Tickets & QR',
      question: 'How do QR Code Tickets and Attendance Check-In work?',
      answer:
        'Every confirmed registration issues a unique downloadable pass with an embedded QR code under "My Events & Attendance". On event day, club moderators scan your QR code or enter your Ticket ID in the Scan Attendance tool to mark you present in real time.',
    },
    {
      badge: 'Clubs & Governance',
      question: 'How can a university club publish an event on EventFlow?',
      answer:
        'Appointed Club Moderators access the Admin Dashboard to create and manage club events (initially created in DRAFT status). Once reviewed and approved by the University Registrar in the Super Admin Dashboard, the event is published live across the platform.',
    },
    {
      badge: 'Sharing',
      question: 'Can I share a specific event link with classmates?',
      answer:
        'Yes. Logged-in students can click the Share button on any Event Details page to copy its direct link. Signed-in classmates view the event directly, while logged-out visitors are prompted to sign in first and redirected straight to that event.',
    },
  ];

  useEffect(() => {
    document.title = 'Event Flow | Campus Event Management';
    // Fetch live clubs
    api.getAllClubs()
      .then((data) => setClubs(data || []))
      .catch(() => {});

    // Fetch live events, fallback to demo events if empty
    api.getAllEvents()
      .then((data) => {
        const published = (data || []).filter((e) => e.status === 'PUBLISHED');
        if (published.length > 0) {
          setEvents(published);
        } else {
          setEvents(DEMO_EVENTS);
        }
      })
      .catch(() => {
        setEvents(DEMO_EVENTS);
      });
  }, []);

  // Handle Login via Modal
  const handleModalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      setModalError('Please enter your email address.');
      return;
    }
    setModalLoading(true);
    setModalError(null);

    const res = await loginUser(loginEmail, loginPassword);
    setModalLoading(false);

    if (res.success && res.user) {
      setIsLoginModalOpen(false);
      if (res.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/portal');
      }
    } else {
      setModalError(res.message || 'Invalid email or password.');
    }
  };

  // NUB Institutional Details Table
  const universityDetailsTable = [
    { label: 'Full Name', value: 'Northern University Bangladesh', highlight: true },
    { label: 'Short Name', value: 'NUB', badge: true },
    { label: 'Type', value: 'Private University' },
    { label: 'Established', value: '17 October 2002', icon: 'calendar' },
    { label: 'Founder / Sponsor', value: 'NUB Trust' },
    { label: 'Motto', value: 'Knowledge for Innovation and Change', motto: true },
    { label: 'Location', value: 'Ashkona, Dakshinkhan, Dhaka' },
    { label: 'Permanent Campus', value: '111/2 Kawla Jame Mosjid Road, Ashkona, Dakshinkhan, Dhaka-1230', icon: 'map' },
    { label: 'Near', value: 'Hajj Camp / Dhaka International Airport', icon: 'plane' },
    { label: 'Status', value: 'Government and UGC approved', verified: true },
  ];

  // 6 Core EventFlow Product Solutions (HubSpot style cards)
  const productSolutions = [
    {
      title: 'Club Hub',
      subtitle: 'Moderator Event Lifecycle',
      description: 'Empowers club leaders to draft events, manage guest limits, upload Cloudinary banners, and track registered students.',
      features: [
        'Dedicated club dashboard per moderator',
        'Direct Cloudinary banner upload pipeline',
        'Real-time registrant auditing'
      ],
      icon: Users,
      badge: 'For Club Admins',
      color: 'from-orange-500/20 to-amber-500/20 text-orange-600 dark:text-orange-400',
      actionText: 'Moderator Tools',
      actionLink: '/admin'
    },
    {
      title: 'Event Hub',
      subtitle: 'Campus Discovery & Filters',
      description: 'Unified university event catalog with instant keyword search, date filtering, and category toggle (All Events vs. Free Events).',
      features: [
        'Instant All vs. Free events filtering',
        'Comprehensive event details page',
        'Registration countdowns and capacity limits'
      ],
      icon: Calendar,
      badge: 'Discovery',
      color: 'from-indigo-500/20 to-blue-500/20 text-indigo-600 dark:text-indigo-400',
      actionText: 'Browse Events',
      actionLink: '#events'
    },
    {
      title: 'Payment Hub',
      subtitle: 'bKash Mobile Simulation',
      description: 'High-fidelity 3-step mock bKash checkout simulation with mobile number entry, OTP verification, and secure PIN validation.',
      features: [
        'Realistic 3-step bKash checkout workflow',
        'Unique transaction ID tracking in PostgreSQL',
        'Zero friction for free events (0 BDT)'
      ],
      icon: CreditCard,
      badge: 'bKash Simulation',
      color: 'from-pink-500/20 to-rose-500/20 text-pink-600 dark:text-pink-400',
      actionText: 'Try Registration',
      actionLink: '#events'
    },
    {
      title: 'Ticket Hub',
      subtitle: 'ISO/IEC 18004 QR Passes',
      description: 'Generates boarding-pass style digital tickets with instant HTML5 Canvas export, high-res download, and tamper-proof ticket IDs.',
      features: [
        'Auto-downloadable PNG ticket passes',
        'Real-time ISO/IEC 18004 QR code matrix',
        'Compound constraint double-booking prevention'
      ],
      icon: Ticket,
      badge: 'Digital Pass',
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400',
      actionText: 'View Tickets in Portal',
      actionLink: '/portal'
    },
    {
      title: 'Check-In Hub',
      subtitle: 'Zero-Click Optical Scanner',
      description: 'Dedicated /check-in scanner that immediately recognizes camera ticket links, verifies authenticity, and marks presence in database.',
      features: [
        'Instant camera scan attendance verification',
        'Compound unique constraint duplicate prevention',
        'Real-time venue check-in logs'
      ],
      icon: QrCode,
      badge: 'Fast Check-In',
      color: 'from-cyan-500/20 to-blue-500/20 text-cyan-600 dark:text-cyan-400',
      actionText: 'Open Scanner',
      actionLink: '/check-in'
    },
    {
      title: 'Governance Hub',
      subtitle: 'Registrar Governance',
      description: 'Centralized university governance panel to approve drafted events, appoint club moderators, and audit all campus students.',
      features: [
        'Draft to Published event lifecycle approval',
        'Club creation with automated email notifications',
        'Full university student enrollment auditing'
      ],
      icon: Shield,
      badge: 'Registrar',
      color: 'from-purple-500/20 to-indigo-500/20 text-purple-600 dark:text-purple-400'
    }
  ];

  // Filtered Events
  const displayedEvents = events.filter((evt) => {
    if (eventCategoryFilter === 'free') {
      const fee = Number(evt.registrationFee);
      return !isNaN(fee) && fee === 0;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200">
      {/* 1. TOP NAVBAR (HubSpot Style) */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/90 dark:bg-[#09090b]/90 border-b border-slate-200/80 dark:border-zinc-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo & Platform Name */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="EventFlow"
              className="h-10 sm:h-12 w-auto object-contain rounded-xl bg-white/95 px-2 py-0.5 shadow-sm group-hover:scale-105 transition-transform"
            />
            <div className="hidden sm:block pl-2.5 border-l border-slate-200 dark:border-zinc-800">
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-semibold leading-tight">
                Northern University Bangladesh
              </p>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                Campus Event Management
              </p>
            </div>
          </Link>

          {/* Center Navigation Links (HubSpot style) */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-slate-600 dark:text-zinc-300">
            <a href="#overview" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
              Overview
            </a>
            <a href="#how-it-works" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
              Features & Hubs
            </a>
            <a href="#events" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors flex items-center gap-1">
              <span>Events</span>
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            </a>
            <a href="#university" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
              About NUB
            </a>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 sm:p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {currentUser ? (
              // Logged in user navigation
              <div className="flex items-center gap-2">
                <Link
                  to="/portal"
                  className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold shadow-md shadow-orange-600/20 transition-all flex items-center gap-1.5"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">My Student Portal</span>
                  <span className="sm:hidden">Portal</span>
                </Link>

                {currentUser.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="hidden sm:flex px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 transition-colors items-center gap-1.5"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </Link>
                )}

                <button
                  onClick={logoutUser}
                  title="Log out"
                  className="p-2 rounded-xl border border-slate-200 dark:border-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-500 hover:text-rose-600 dark:text-zinc-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              // Unauthenticated actions:
              <div className="flex items-center gap-1.5 sm:gap-2">
                {/* 1. Login button: OPENS LOGIN MODAL */}
                <button
                  onClick={() => {
                    setIsLoginModalOpen(true);
                    setModalError(null);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-orange-500 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-all flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                  <span>Login</span>
                </button>

                {/* 2. Student Sign Up button: OPENS NEW PAGE (modal na) */}
                <Link
                  to="/signup"
                  className="flex px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold shadow-md shadow-orange-600/25 transition-all items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Get Started Free</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO LANDING SECTION (HubSpot Inspired Structure) */}
      <section id="overview" className="relative overflow-hidden py-12 sm:py-20 lg:py-24 border-b border-slate-200/80 dark:border-zinc-800/80">
        {/* Ambient Tech Glows */}
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[380px] bg-gradient-to-tr from-orange-500/10 via-indigo-500/10 to-purple-500/5 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Heading, Mini Description, Action CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left animate-fade-up">
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/80 text-xs text-orange-700 dark:text-orange-400 font-mono font-semibold shadow-sm animate-soft-pulse">
                <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                <span>Next-Gen Campus Event Management Platform</span>
              </div>

              {/* Big Punchy Headline (HubSpot style) */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                With EventFlow, you{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 dark:from-orange-400 dark:via-orange-300 dark:to-indigo-300 animate-gradient-x">
                  can have it all
                </span>
              </h1>

              {/* Mini Description (User requested) */}
              <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                <strong>EventFlow</strong> is Northern University Bangladesh's all-in-one university event ecosystem. Connect student clubs, automate approvals, simulate bKash ticketing, and check in attendees instantly with optical QR passes.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                {currentUser ? (
                  <Link
                    to="/portal"
                    className="px-7 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-xl shadow-orange-600/25 transition-all flex items-center gap-2"
                  >
                    <span>Go to My Student Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <>
                    {/* Quick Login opens MODAL */}
                    <button
                      onClick={() => {
                        setIsLoginModalOpen(true);
                        setModalError(null);
                      }}
                      className="px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-xl shadow-orange-600/25 transition-all flex items-center gap-2"
                    >
                      <LogIn className="w-4 h-4 text-white" />
                      <span>Quick Login Modal</span>
                    </button>

                    {/* Student Sign Up opens NEW PAGE (Modal na) */}
                    <Link
                      to="/signup"
                      className="px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 font-bold text-sm text-slate-800 dark:text-zinc-200 transition-all flex items-center gap-2 shadow-sm"
                    >
                      <UserPlus className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                      <span>Student Sign Up</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Trust Subtext */}
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono pt-1">
                ⚡ 100% Paperless • Real-time QR Verification • Open for all NUB Students
              </p>
            </div>

            {/* Right Column: HubSpot-Style Product Dashboard Mockup Graphic */}
            <div className="lg:col-span-5 animate-fade-up">
              <div className="relative mx-auto max-w-md lg:max-w-none animate-float-slow">
                {/* Decorative Blur Background */}
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-orange-500 to-indigo-600 opacity-25 blur-2xl" />

                {/* Main Interactive Product Card */}
                <div className="relative rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 p-6 sm:p-7 shadow-2xl space-y-5">
                  {/* Top Dashboard Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-zinc-800">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/favicon.png"
                        alt="EventFlow"
                        className="w-9 h-9 rounded-xl object-contain bg-white p-0.5 shadow-sm border border-slate-100"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          EventFlow Live Engine
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono">
                          NUB Permanent Campus
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live Sync
                    </span>
                  </div>

                  {/* Floating Widget 1: Confirmed Digital Pass */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-indigo-100/60 dark:from-indigo-950/40 dark:to-zinc-900 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/30">
                        <Ticket className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-indigo-700 dark:text-indigo-400 font-bold block">
                          DIGITAL TICKET ISSUED
                        </span>
                        <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                          #TKT-NUB-8492
                        </h5>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-mono font-bold">
                      CONFIRMED
                    </span>
                  </div>

                  {/* Floating Widget 2: Optical QR Attendance Scanner Progress */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold flex items-center gap-1.5 text-slate-800 dark:text-zinc-200">
                        <QrCode className="w-4 h-4 text-orange-500" />
                        Door Check-In Scanner
                      </span>
                      <span className="font-mono text-orange-600 dark:text-orange-400 font-bold text-[11px]">
                        142 / 150 Present
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-orange-500 to-indigo-600 h-full w-[94.6%] rounded-full" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>Speed: 1.2 sec/scan</span>
                      <span className="text-emerald-500 font-bold">94.6% Checked In</span>
                    </div>
                  </div>

                  {/* Floating Widget 3: Simulated bKash Transaction */}
                  <div className="p-3.5 rounded-2xl bg-pink-50/70 dark:bg-pink-950/20 border border-pink-200/70 dark:border-pink-900/40 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-pink-600 text-white flex items-center justify-center font-bold text-[11px]">
                        bK
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 dark:text-zinc-200 block text-xs">
                          bKash Mock Gateway
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Trx: BK8392109 • ৳150 BDT
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRUST / ORGANIZATIONS STRIP (HubSpot Logo Bar) */}
      <section className="py-8 bg-white dark:bg-[#0c0c0f] border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-4">
            Powering Student Clubs & Forums across Northern University Bangladesh
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300">
              ⚡ NUB Computer Club (NCC)
            </span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300">
              🤖 Robotics & Innovation Society
            </span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300">
              🏆 NUB Sports & Athletics Forum
            </span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300">
              🎭 Cultural & Drama Society
            </span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300">
              💼 Business & Debating Forum
            </span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300">
              ⚖️ NUB Moot Court Society
            </span>
          </div>
        </div>
      </section>

      {/* 4. "HOW EVENTFLOW WORKS" SECTION (Matches HubSpot 2nd section in screenshot) */}
      <section id="how-it-works" className="py-14 sm:py-20 bg-slate-50 dark:bg-[#09090b] border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left: Interactive Workflow Graphic */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="p-6 rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
                  <span className="text-xs font-bold font-mono text-orange-600 dark:text-orange-400">
                    AUTOMATED 5-STEP LIFECYCLE
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">PostgreSQL ACID</span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      1
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">Club Drafts Event</h5>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">Moderator creates event & uploads banner via Cloudinary</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      2
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">Registrar Approval</h5>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">Super Admin validates & transitions event to PUBLISHED</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60">
                    <span className="w-6 h-6 rounded-full bg-pink-600 text-white flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      3
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">Student Registration & bKash</h5>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">Instant free registration or 3-step simulated bKash wallet checkout</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      4
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">Scannable QR Pass Issued</h5>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">Auto-downloadable PNG digital ticket with unique barcode</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60">
                    <span className="w-6 h-6 rounded-full bg-cyan-600 text-white flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                      5
                    </span>
                    <div>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white">Zero-Click Venue Check-In</h5>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">Door staff scans ticket; attendance logged instantly in database</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Narrative Description */}
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-5">
              <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">
                Seamless Campus Operations
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                How EventFlow Works
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                Traditional university events suffer from paper forms, scattered spreadsheets, duplicate registrations, and lengthy door queues. EventFlow connects all stakeholders — <strong>students</strong>, <strong>club moderators</strong>, and the <strong>Super Admin registrar</strong> — onto a single real-time platform.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800">
                  <CheckCircle className="w-5 h-5 text-emerald-500 mb-2" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Zero Duplicate Entries</h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">Compound unique database constraints eliminate double registrations and fake check-ins.</p>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800">
                  <Smartphone className="w-5 h-5 text-orange-500 mb-2" />
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Mobile-First Attendance</h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">Point any smartphone camera at the pass to instantly verify presence on the /check-in page.</p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-3">
                <Link
                  to="/signin"
                  className="px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-600/20 transition-all flex items-center gap-2"
                >
                  <span>Experience the Flow</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="#features"
                  className="px-5 py-3 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  Explore Features &darr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. EVENTFLOW FEATURES & HUBS (HubSpot 6-Card Solutions Grid) */}
      <section id="features" className="py-16 sm:py-20 bg-white dark:bg-[#0c0c0f] border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">
              EventFlow Platform Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-2">
              Everything Your University Needs
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-2">
              Explore the six interconnected modules engineered specifically for Northern University Bangladesh.
            </p>
          </div>

          {/* 6 Solution Cards Grid (Matches HubSpot) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {productSolutions.map((sol, idx) => {
              const IconComp = sol.icon;
              return (
                <div
                  key={idx}
                  className="p-6 sm:p-7 rounded-3xl bg-slate-50 dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 hover:border-orange-500/50 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${sol.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <IconComp className="w-6 h-6" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                        {sol.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {sol.title}
                    </h3>
                    <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 mb-2">
                      {sol.subtitle}
                    </p>

                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed mb-5">
                      {sol.description}
                    </p>

                    {/* Features checklist */}
                    <div className="space-y-2 pt-2 border-t border-slate-200/60 dark:border-zinc-800/60 mb-6">
                      {sol.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300">
                          <Check className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Button */}
                  {sol.actionLink && sol.actionText ? (
                    <div>
                      {sol.actionLink.startsWith('#') ? (
                        <a
                          href={sol.actionLink}
                          className="w-full py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-orange-500 text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center justify-center gap-2 transition-all group-hover:bg-orange-600 group-hover:text-white group-hover:border-transparent shadow-sm"
                        >
                          <span>{sol.actionText}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link
                          to={sol.actionLink}
                          className="w-full py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-orange-500 text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center justify-center gap-2 transition-all group-hover:bg-orange-600 group-hover:text-white group-hover:border-transparent shadow-sm"
                        >
                          <span>{sol.actionText}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CALLOUT BANNER (HubSpot Style Accent Band) */}
      <section className="py-10 bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <h3 className="text-xl sm:text-2xl font-black">
              {currentUser
                ? `Welcome back, ${currentUser.name}! Ready for your next campus event?`
                : superAdmin
                  ? 'Registrar Session Active — Super Admin Governance Console'
                  : 'Ready to automate your club or register for your next event?'}
            </h3>
            <p className="text-xs sm:text-sm text-orange-100 mt-1">
              {currentUser
                ? 'Explore upcoming events, view personalized recommendations, and access your digital QR tickets.'
                : superAdmin
                  ? 'Manage university clubs, approve event submissions, and track institution-wide analytics.'
                  : 'Join thousands of Northern University Bangladesh students and club moderators today.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {currentUser ? (
              <>
                <Link
                  to="/portal"
                  className="px-6 py-3 rounded-2xl bg-white text-orange-600 hover:bg-orange-50 font-black text-xs shadow-lg transition-transform hover:scale-105"
                >
                  Go to Student Portal &rarr;
                </Link>
                {currentUser.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-xs shadow-md transition-all"
                  >
                    Admin Dashboard &rarr;
                  </Link>
                )}
              </>
            ) : superAdmin ? (
              <Link
                to="/super-admin"
                className="px-6 py-3 rounded-2xl bg-white text-orange-600 hover:bg-orange-50 font-black text-xs shadow-lg transition-transform hover:scale-105"
              >
                Go to Super Admin Dashboard &rarr;
              </Link>
            ) : (
              <Link
                to="/signup"
                className="px-6 py-3 rounded-2xl bg-white text-orange-600 hover:bg-orange-50 font-black text-xs shadow-lg transition-transform hover:scale-105"
              >
                Sign Up for Free &rarr;
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 7. LIVE & DEMO CAMPUS EVENTS SHOWCASE ("hoito demo koyekta event deya thakbe") */}
      <section id="events" className="py-16 sm:py-20 bg-slate-50 dark:bg-[#09090b] border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">
                Campus Calendar
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
                Featured & Upcoming Events
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
                Live and simulated events showcasing ticketing, bKash checkout, and optical attendance check-in.
              </p>
            </div>

            {/* Filter Toggle: All Events vs Free Events */}
            <div className="flex items-center gap-2 p-1 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-sm">
              <button
                onClick={() => setEventCategoryFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  eventCategoryFilter === 'all'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                All Events ({events.length})
              </button>
              <button
                onClick={() => setEventCategoryFilter('free')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  eventCategoryFilter === 'free'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                }`}
              >
                Free Events
              </button>
            </div>
          </div>

          {/* Event Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedEvents.slice(0, 4).map((evt) => {
              const isFree = !evt.registrationFee || Number(evt.registrationFee) === 0;
              return (
                <div
                  key={evt.id}
                  className="rounded-3xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Event Banner */}
                    <div className="h-44 relative bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                      {evt.bannerImage ? (
                        <img
                          src={evt.bannerImage}
                          alt={evt.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-mono text-xs">
                          NUB Event Banner
                        </div>
                      )}
                      {/* Price Badge */}
                      <div className="absolute top-3 right-3">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold shadow-md ${
                          isFree
                            ? 'bg-emerald-500 text-white'
                            : 'bg-orange-600 text-white'
                        }`}>
                          {isFree ? 'FREE' : `${evt.registrationFee} BDT`}
                        </span>
                      </div>
                      {/* Category Tag */}
                      {evt.category && (
                        <div className="absolute bottom-3 left-3">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-black/60 backdrop-blur-md text-white border border-white/20">
                            {evt.category}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-orange-500" />
                        <span>{new Date(evt.date).toLocaleDateString()}</span>
                        <span>•</span>
                        <Clock className="w-3.5 h-3.5 text-orange-500" />
                        <span>{evt.time}</span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                        {evt.title}
                      </h3>

                      <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {evt.description}
                      </p>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 pt-1">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                        <span className="truncate">{evt.venue}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Link */}
                  <div className="p-5 pt-0">
                    <Link
                      to={evt.id.startsWith('demo') ? '/signin' : `/events/${evt.id}`}
                      className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-orange-600 hover:text-white text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <span>View Details & Register</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/portal"
              className="inline-flex items-center gap-2 text-xs font-mono font-bold text-orange-600 dark:text-orange-400 hover:underline"
            >
              <span>Explore All University Events & Clubs in Portal &rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. IMPACT STATS BAR (HubSpot Navy Metrics Band) */}
      <section className="py-14 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-xl sm:text-2xl font-extrabold">
              EventFlow Results & Efficiency
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Measurable improvements in campus event participation, ticketing, and administrative overhead.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
              <span className="text-3xl sm:text-4xl font-black text-orange-500 block mb-1">
                100%
              </span>
              <span className="text-xs font-bold text-white block">Paperless Ticketing</span>
              <span className="text-[11px] text-slate-400 mt-0.5 block">Zero physical tickets</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
              <span className="text-3xl sm:text-4xl font-black text-emerald-400 block mb-1">
                &lt; 2s
              </span>
              <span className="text-xs font-bold text-white block">Check-in Scan Speed</span>
              <span className="text-[11px] text-slate-400 mt-0.5 block">High-speed optical entry</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
              <span className="text-3xl sm:text-4xl font-black text-indigo-400 block mb-1">
                0
              </span>
              <span className="text-xs font-bold text-white block">Duplicate Registrations</span>
              <span className="text-[11px] text-slate-400 mt-0.5 block">PostgreSQL compound locks</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
              <span className="text-3xl sm:text-4xl font-black text-cyan-400 block mb-1">
                UGC
              </span>
              <span className="text-xs font-bold text-white block">Approved Institution</span>
              <span className="text-[11px] text-slate-400 mt-0.5 block">Northern University BD</span>
            </div>
          </div>
        </div>
      </section>

      {/* 9. UNIVERSITY DETAILS & CAMPUS IMAGE SECTION ("and last a university er kichu details and image thakbe") */}
      <section id="university" className="py-16 sm:py-24 bg-white dark:bg-[#0c0c0f] border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">
              Host Institution
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Northern University Bangladesh (NUB)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-2">
              Official institutional information, permanent campus specifications, and academic vision.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: University Image & Campus Card */}
            <div className="lg:col-span-5 space-y-6">
              <div className="relative group rounded-3xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 shadow-2xl">
                {/* University Campus Image from assets */}
                <img
                  src={universityImg}
                  alt="Northern University Bangladesh Permanent Campus"
                  className="w-full h-80 sm:h-96 object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />

                {/* Gradient Location Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-6 text-white">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-600 text-[10px] font-mono font-bold tracking-wide mb-2 w-fit">
                    <Building className="w-3.5 h-3.5" />
                    <span>Permanent Campus</span>
                  </div>
                  <h3 className="text-lg font-bold">
                    Northern University Bangladesh
                  </h3>
                  <p className="text-xs text-zinc-300 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
                    <span>111/2 Kawla Jame Mosjid Road, Ashkona, Dakshinkhan, Dhaka-1230</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1.5 font-mono">
                    <Plane className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                    <span>Near Hajj Camp & Dhaka International Airport</span>
                  </p>
                </div>
              </div>

              {/* Quick Institutional Highlights */}
              <div className="p-5 rounded-3xl bg-slate-50 dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400">UNIVERSITY MOTTO</span>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                      “Knowledge for Innovation and Change”
                    </h5>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Focusing on academic excellence, professional development, and social responsibility across Science, Engineering, Business, Law, and Health Science.
                </p>
              </div>
            </div>

            {/* Right Column: Specification Table & Detailed Narrative */}
            <div className="lg:col-span-7 space-y-6">
              {/* Specification Table */}
              <div className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#121217] overflow-hidden shadow-sm">
                <div className="p-4 border-b border-slate-200 dark:border-zinc-800 bg-slate-100/70 dark:bg-zinc-900/60 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase text-slate-700 dark:text-zinc-300">
                    Institutional Specification
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 font-bold">
                    Govt. & UGC Approved
                  </span>
                </div>

                <div className="divide-y divide-slate-200/80 dark:divide-zinc-800/80 text-xs">
                  {universityDetailsTable.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 p-3 sm:p-3.5 hover:bg-white dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <div className="sm:col-span-4 font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                        <span>{row.label}</span>
                      </div>
                      <div className="sm:col-span-8 mt-1 sm:mt-0 text-slate-800 dark:text-zinc-200">
                        {row.badge ? (
                          <span className="px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-950/80 text-orange-700 dark:text-orange-400 font-bold font-mono">
                            {row.value}
                          </span>
                        ) : row.motto ? (
                          <span className="font-bold text-orange-600 dark:text-orange-400 italic">
                            “{row.value}”
                          </span>
                        ) : row.verified ? (
                          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>{row.value}</span>
                          </span>
                        ) : (
                          <span className="font-medium">{row.value}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* The 3 Official Paragraphs requested by User */}
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800">
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                    <strong>Northern University Bangladesh (NUB)</strong> is a private university established on 17 October 2002 with the vision of making quality higher education accessible to students from diverse backgrounds.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. INTERACTIVE FAQ SECTION */}
      <section id="faq" className="py-14 sm:py-20 bg-slate-50 dark:bg-[#09090b] border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200/80 dark:border-orange-800/80 text-[11px] font-mono font-bold uppercase tracking-wider">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Frequently Asked Questions</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Got Questions? We&apos;ve Got Answers
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed">
              Everything you need to know about discovering campus clubs, event registration, QR ticketing, and club governance on EventFlow.
            </p>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'bg-white dark:bg-[#121217] border-orange-500/40 shadow-lg shadow-orange-500/5'
                      : 'bg-white/80 dark:bg-[#121217]/80 border-slate-200/80 dark:border-zinc-800/80 hover:border-orange-500/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 shrink-0">
                        {item.badge}
                      </span>
                      <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-zinc-100">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-orange-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 border-t border-slate-100 dark:border-zinc-800/80 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed animate-fade-up">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. RICH FOOTER (HubSpot Dark Multi-Column Style) */}
      <footer className="bg-slate-950 text-slate-300 py-14 text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
            {/* Col 1: Brand Info */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.png"
                  alt="EventFlow"
                  className="h-11 w-auto object-contain rounded-xl bg-white px-2.5 py-1 shadow-md"
                />
                <span className="text-orange-400 font-bold text-xs font-mono">• NUB</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                The centralized university event lifecycle, club governance, and optical QR check-in platform engineered for Northern University Bangladesh.
              </p>
              <div className="pt-1 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-mono font-bold">
                  Govt. & UGC Approved
                </span>
                <span className="px-2.5 py-1 rounded-md bg-orange-950 text-orange-400 border border-orange-800 text-[10px] font-mono font-bold">
                  PostgreSQL ACID
                </span>
              </div>
            </div>

            {/* Col 2: Platform Solutions */}
            <div>
              <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">
                Platform Hubs
              </h4>
              <ul className="space-y-2 text-slate-400 text-xs">
                <li><a href="#features" className="hover:text-white transition-colors">Club Hub</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Event Hub</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Payment Hub (bKash)</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Digital Ticket Hub</a></li>
                <li><Link to="/check-in" className="hover:text-white transition-colors">Optical Check-In</Link></li>
              </ul>
            </div>

            {/* Col 3: Portals & Access */}
            <div>
              <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">
                Portals &amp; Access
              </h4>
              <ul className="space-y-2 text-slate-400 text-xs">
                {currentUser ? (
                  <>
                    <li><Link to="/portal" className="hover:text-white transition-colors">My Student Portal</Link></li>
                    <li><Link to="/portal?tab=recommended" className="hover:text-white transition-colors">Recommended Events</Link></li>
                    <li><Link to="/portal?tab=clubs" className="hover:text-white transition-colors">University Clubs</Link></li>
                    {currentUser.role === 'ADMIN' && (
                      <li><Link to="/admin" className="hover:text-white transition-colors">Club Moderator Panel</Link></li>
                    )}
                  </>
                ) : superAdmin ? (
                  <li><Link to="/super-admin" className="hover:text-white transition-colors">Super Admin Dashboard</Link></li>
                ) : (
                  <>
                    <li><Link to="/signin" className="hover:text-white transition-colors">Student Sign In (Page)</Link></li>
                    <li><Link to="/signup" className="hover:text-white transition-colors">Student Sign Up (Page)</Link></li>
                    <li><button onClick={() => setIsLoginModalOpen(true)} className="hover:text-white transition-colors text-left">Quick Login Modal</button></li>
                    <li><Link to="/admin" className="hover:text-white transition-colors">Club Moderator Panel</Link></li>
                  </>
                )}
              </ul>
            </div>

            {/* Col 4: Permanent Campus */}
            <div>
              <h4 className="font-bold text-white mb-3 text-xs uppercase tracking-wider font-mono">
                Permanent Campus
              </h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                111/2 Kawla Jame Mosjid Road,<br />
                Ashkona, Dakshinkhan,<br />
                Dhaka-1230, Bangladesh.
              </p>
              <p className="text-slate-400 text-xs mt-2 font-mono text-[11px]">
                Near Hajj Camp & Airport
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-mono">
            <span>© {new Date().getFullYear()} Northern University Bangladesh. All rights reserved.</span>
            <span>EventFlow Platform • Knowledge for Innovation and Change</span>
          </div>
        </div>
      </footer>

      {/* 12. LOGIN MODAL ("then login er modal show korbe") */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsLoginModalOpen(false)}
          />

          {/* Modal Container */}
          <div
            className="relative w-full max-w-md bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 my-8 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsLoginModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="text-center mb-6">
              <img
                src="/logo.png"
                alt="EventFlow"
                className="h-14 w-auto mx-auto mb-3 object-contain rounded-2xl bg-white px-3 py-1.5 shadow-sm border border-slate-100"
              />
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Sign In to EventFlow
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 font-mono">
                Student & Club Moderator Login Modal
              </p>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-600">
                {modalError}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleModalLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                  EMAIL ADDRESS
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@gmail.com or moderator@gmail.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-slate-700 dark:text-zinc-300 mb-1">
                  PASSWORD
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={modalLoading}
                className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md shadow-orange-600/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <span>{modalLoading ? 'Logging in...' : 'Sign In Now'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Navigation to Sign Up */}
              <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 text-center text-xs">
                <p className="text-slate-500 dark:text-zinc-400">
                  New student?{' '}
                  <Link
                    to="/signup"
                    onClick={() => setIsLoginModalOpen(false)}
                    className="text-orange-600 dark:text-orange-400 font-bold hover:underline"
                  >
                    Student Sign Up Page &rarr;
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
