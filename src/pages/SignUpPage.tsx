import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  ArrowLeft,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  GraduationCap,
  Sparkles,
  Ticket,
  CheckCircle,
  ArrowRight,
  Sun,
  Moon,
  Building,
  CheckSquare,
  Square,
  AlertCircle,
  Heart,
  Tag,
  Shield,
  Compass
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import {
  AVAILABLE_HOBBIES,
  AVAILABLE_INTERESTS,
  AVAILABLE_TAGS
} from '../types';
import signupImg from '../assets/signup_image.png';

export const SignUpPage: React.FC = () => {
  const { loginUser } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Registration Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [graduationYear, setGraduationYear] = useState('2026');
  const [bio, setBio] = useState('');

  // Pill Checkbox Selections
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>(['Gaming & Esports', 'Photography & Cinematography']);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Web & Software Development', 'Artificial Intelligence & Data Science']);
  const [selectedPreferredTags, setSelectedPreferredTags] = useState<string[]>(['Workshop & Training', 'Hackathon']);

  // Feedback States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Event Flow | Student Sign Up';
  }, []);

  // Toggle helpers
  const toggleHobby = (hobby: string) => {
    setSelectedHobbies((prev) =>
      prev.includes(hobby) ? prev.filter((h) => h !== hobby) : [...prev, hobby]
    );
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const togglePreferredTag = (tag: string) => {
    setSelectedPreferredTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setError('Full Name, Email Address, and Password are required.');
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await api.studentSignup({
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

      // Auto login user into the portal
      setTimeout(async () => {
        const loginRes = await loginUser(email, password);
        if (loginRes.success) {
          navigate('/portal');
        } else {
          navigate('/signin');
        }
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200 relative overflow-hidden">
      {/* Ambient Tech Glows */}
      <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-orange-500/15 via-indigo-500/10 to-purple-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute top-[600px] right-10 w-[500px] h-[400px] bg-gradient-to-br from-indigo-500/10 via-orange-500/10 to-pink-500/5 blur-[150px] rounded-full pointer-events-none" />

      {/* 1. TOP NAVBAR */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/85 dark:bg-[#09090b]/85 border-b border-slate-200/80 dark:border-zinc-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="EventFlow"
              className="h-10 sm:h-11 w-auto object-contain rounded-xl bg-white/95 px-2 py-0.5 shadow-sm group-hover:scale-105 transition-transform"
            />
            <span className="text-[11px] text-slate-400 font-mono hidden sm:inline pl-2.5 border-l border-slate-200 dark:border-zinc-800">
              Student Registration Portal
            </span>
          </Link>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 sm:p-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <Link
              to="/signin"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5"
            >
              <span>Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. HERO BANNER: Heading + Beautiful Large Widescreen Signup Image */}
      <section className="relative pt-8 sm:pt-12 pb-10 border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Heading & Intro Text */}
            <div className="lg:col-span-7 space-y-4 text-center lg:text-left animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/80 text-xs text-orange-700 dark:text-orange-400 font-mono font-semibold animate-soft-pulse">
                <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                <span>Northern University Bangladesh</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Create your student profile with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 dark:from-orange-400 dark:via-orange-300 dark:to-indigo-400 animate-gradient-x">
                  EventFlow
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Join campus clubs, register for hackathons and seminars, generate instant QR tickets, and enjoy seamless door check-in at the NUB permanent campus.
              </p>

              {/* Quick Trust Pillars */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300 shadow-sm">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  100% Free Student Access
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300 shadow-sm">
                  <Ticket className="w-3.5 h-3.5 text-orange-500" />
                  Instant QR Passes
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-[#121217] border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300 shadow-sm">
                  <Building className="w-3.5 h-3.5 text-indigo-500" />
                  Permanent Campus, Ashkona
                </span>
              </div>
            </div>

            {/* Right: The High-Resolution Signup Image (Widescreen Glory) */}
            <div className="lg:col-span-5 animate-fade-up">
              <div className="relative group rounded-3xl overflow-hidden border border-slate-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-[#121217]/95 shadow-xl p-4 sm:p-6 transition-all duration-300 hover:shadow-2xl animate-float-slow">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-orange-500 to-indigo-600 opacity-20 blur-xl pointer-events-none" />
                <img
                  src={signupImg}
                  alt="Student Registration - EventFlow"
                  className="w-full max-h-[300px] sm:max-h-[340px] object-contain object-center drop-shadow-md group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FULL-PAGE OPEN FORM FLOW (No cramped single box, flows naturally across page) */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full relative z-10">
        {/* Form Notifications */}
        {error && (
          <div className="mb-8 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs sm:text-sm text-rose-600 flex items-center gap-2.5 animate-in fade-in shadow-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-8 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5 animate-in fade-in shadow-sm">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-500" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* SECTION 1: Account Credentials */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white/90 dark:bg-[#121217]/90 backdrop-blur-xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold text-xs">
                01
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Account Credentials & Contact
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Your primary login identity and communication details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  FULL NAME *
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nusrat Jahan"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  EMAIL ADDRESS *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@gmail.com"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  PASSWORD *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  PHONE NUMBER
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017xxxxxxxx"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Academic Profile */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white/90 dark:bg-[#121217]/90 backdrop-blur-xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                02
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Academic Information
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Your university student credentials and department enrollment.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Student ID */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  STUDENT ID
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. 2026-042"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all"
                />
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  DEPARTMENT
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all font-medium"
                >
                  <option value="CSE">CSE (Computer Science)</option>
                  <option value="EEE">EEE (Electrical)</option>
                  <option value="Textile">Textile Engineering</option>
                  <option value="BBA">BBA (Business)</option>
                  <option value="Law">Faculty of Law</option>
                  <option value="Pharmacy">Pharmacy</option>
                  <option value="English">English</option>
                  <option value="Economics">Economics</option>
                  <option value="Public Health">Public Health</option>
                </select>
              </div>

              {/* Graduation Year */}
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                  GRADUATION YEAR
                </label>
                <select
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all font-medium"
                >
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                  <option value="2029">2029</option>
                  <option value="2030">2030</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 3: Co-Curricular & Interests (Full-Width Colorful Pills) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white/90 dark:bg-[#121217]/90 backdrop-blur-xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-xl bg-pink-50 dark:bg-pink-950/60 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-xs">
                03
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Personal Interests & Co-Curricular Activities
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Select your hobbies and interests so EventFlow can recommend campus events tailored to you.
                </p>
              </div>
            </div>

            {/* Hobbies */}
            <div className="space-y-2.5">
              <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300">
                YOUR HOBBIES (SELECT ANY)
              </label>
              <div className="flex flex-wrap gap-2.5">
                {AVAILABLE_HOBBIES.map((h) => {
                  const isSelected = selectedHobbies.includes(h);
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => toggleHobby(h)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25 scale-[1.02]'
                          : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {isSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5 text-slate-400" />}
                      <span>{h}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Technical & Academic Interests */}
            <div className="space-y-2.5">
              <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300">
                TECHNICAL & ACADEMIC INTERESTS
              </label>
              <div className="flex flex-wrap gap-2.5">
                {AVAILABLE_INTERESTS.map((i) => {
                  const isSelected = selectedInterests.includes(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleInterest(i)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 scale-[1.02]'
                          : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {isSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5 text-slate-400" />}
                      <span>{i}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preferred Event Categories */}
            <div className="space-y-2.5">
              <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300">
                PREFERRED EVENT CATEGORIES
              </label>
              <div className="flex flex-wrap gap-2.5">
                {AVAILABLE_TAGS.map((t) => {
                  const isSelected = selectedPreferredTags.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => togglePreferredTag(t)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 scale-[1.02]'
                          : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {isSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5 text-slate-400" />}
                      <span>{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SECTION 4: Short Bio & Submit Actions */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white/90 dark:bg-[#121217]/90 backdrop-blur-xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div className="w-8 h-8 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold text-xs">
                04
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Short Bio & Finalization
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Optional personal summary to appear on your event profile.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
                SHORT BIO (OPTIONAL)
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about your campus goals, personal interests, and what events inspire you..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-orange-500/40 outline-none transition-all leading-relaxed"
              />
            </div>

            {/* Inline Feedback above Submit so users never miss it */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs sm:text-sm text-rose-600 flex items-center gap-2.5 animate-in fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5 animate-in fade-in">
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                <span>{success}</span>
              </div>
            )}

            {/* Glowing Big Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading || Boolean(success)}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-indigo-600 hover:from-orange-500 hover:to-indigo-500 text-white font-black text-sm sm:text-base shadow-xl shadow-orange-600/25 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 hover:scale-[1.01]"
              >
                <span>{loading ? 'Submitting to Student Registration...' : success ? 'Redirecting to Portal...' : 'Complete Student Registration'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Bottom Sign In Link */}
            <div className="pt-2 text-center text-xs text-slate-500 dark:text-zinc-400">
              Already have an account?{' '}
              <Link
                to="/signin"
                className="font-bold text-orange-600 dark:text-orange-400 hover:underline"
              >
                Sign In to Portal &rarr;
              </Link>
            </div>
          </div>
        </form>
      </main>

      {/* 4. FOOTER */}
      <footer className="py-8 border-t border-slate-200/80 dark:border-zinc-800/80 text-center text-xs text-slate-400 font-mono">
        <span>© {new Date().getFullYear()} Northern University Bangladesh • EventFlow Platform</span>
      </footer>
    </div>
  );
};

export default SignUpPage;
