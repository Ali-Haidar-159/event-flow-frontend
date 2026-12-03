import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Building,
  Calendar,
  GraduationCap,
  PieChart as PieIcon,
  BarChart3,
  Wallet,
  Users,
  Sparkles,
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Activity,
} from 'lucide-react';
import {
  BackendEvent,
  Club,
  EventStatus,
  SuperAdminAnalyticsData,
  UserWithDetails,
} from '../../types';
import {
  CHART_COLORS,
  STATUS_COLORS,
  ChartCard,
  ChartTooltip,
  useCountUp,
} from './ChartPrimitives';

interface ExecutiveKpiStripProps {
  clubs: Club[];
  events: BackendEvent[];
  students: UserWithDetails[];
  admins: UserWithDetails[];
  onJumpToDrafts?: () => void;
  onJumpToClubs?: () => void;
  onJumpToStudents?: () => void;
}

export const ExecutiveKpiStrip: React.FC<ExecutiveKpiStripProps> = ({
  clubs,
  events,
  students,
  admins,
  onJumpToDrafts,
  onJumpToClubs,
  onJumpToStudents,
}) => {
  const publishedCount = useMemo(
    () => events.filter((e) => e.status === 'PUBLISHED').length,
    [events]
  );
  const draftCount = useMemo(
    () => events.filter((e) => e.status === 'DRAFT').length,
    [events]
  );
  const departmentCount = useMemo(() => {
    const set = new Set<string>();
    for (const u of [...students, ...admins]) {
      const dept = u.department || u.preference?.department;
      if (dept) set.add(dept);
    }
    return set.size;
  }, [students, admins]);

  const animClubs = useCountUp(clubs.length, 650);
  const animEvents = useCountUp(events.length, 750);
  const animUsers = useCountUp(students.length + admins.length, 850);

  return (
    <div className="max-w-7xl mx-auto relative z-10 mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5 animate-fade-up">
      {/* KPI 1: Clubs & Admins */}
      <button
        type="button"
        onClick={onJumpToClubs}
        className="text-left p-4 rounded-2xl bg-white/95 dark:bg-[#121217]/95 border border-slate-200/90 dark:border-zinc-800/90 hover:border-orange-500/40 shadow-sm hover:shadow-md transition-all group"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">
            Active Clubs
          </span>
          <span className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Building className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {animClubs}
          </span>
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
            {admins.length} Moderators
          </span>
        </div>
        <p className="text-[11px] text-slate-400 font-mono mt-1 flex items-center gap-1">
          <span>Click to inspect clubs directory</span>
          <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </p>
      </button>

      {/* KPI 2: Campus Events */}
      <button
        type="button"
        onClick={onJumpToDrafts}
        className="text-left p-4 rounded-2xl bg-white/95 dark:bg-[#121217]/95 border border-slate-200/90 dark:border-zinc-800/90 hover:border-indigo-500/40 shadow-sm hover:shadow-md transition-all group"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">
            Campus Events
          </span>
          <span className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Calendar className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {animEvents}
          </span>
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
            {publishedCount} Live
          </span>
          {draftCount > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">
              {draftCount} Drafts
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-400 font-mono mt-1 flex items-center gap-1">
          <span>{draftCount > 0 ? 'Review pending draft approvals' : 'All events reviewed'}</span>
          <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </p>
      </button>

      {/* KPI 3: Student & Admin Community */}
      <button
        type="button"
        onClick={onJumpToStudents}
        className="text-left p-4 rounded-2xl bg-white/95 dark:bg-[#121217]/95 border border-slate-200/90 dark:border-zinc-800/90 hover:border-emerald-500/40 shadow-sm hover:shadow-md transition-all group"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-semibold">
            Total Accounts
          </span>
          <span className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <GraduationCap className="w-4 h-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {animUsers}
          </span>
          <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
            {students.length} Students • {departmentCount} Depts
          </span>
        </div>
        <p className="text-[11px] text-slate-400 font-mono mt-1 flex items-center gap-1">
          <span>View registered students directory</span>
          <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </p>
      </button>
    </div>
  );
};

interface SuperAdminAnalyticsProps {
  clubs: Club[];
  events: BackendEvent[];
  students: UserWithDetails[];
  admins: UserWithDetails[];
  analytics: SuperAdminAnalyticsData | null;
  isDarkMode: boolean;
  onNavigateEventsByStatus: (status: 'ALL' | EventStatus) => void;
  onSelectClub: (club: Club) => void;
}

export const SuperAdminAnalytics: React.FC<SuperAdminAnalyticsProps> = ({
  clubs,
  events,
  students,
  admins,
  analytics,
  isDarkMode,
  onNavigateEventsByStatus,
  onSelectClub,
}) => {
  // Replay key smoothly remounts charts to re-run entrance animations on demand
  const [animKey, setAnimKey] = useState(0);

  const axisTickColor = isDarkMode ? '#a1a1aa' : '#64748b';
  const gridColor = isDarkMode ? '#27272a' : '#e2e8f0';

  // 1. Event Status Distribution (Donut Chart)
  const statusData = useMemo(() => {
    const counts: Record<EventStatus, number> = {
      PUBLISHED: 0,
      DRAFT: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };
    for (const evt of events) {
      counts[evt.status] = (counts[evt.status] || 0) + 1;
    }
    return (Object.keys(counts) as EventStatus[]).map((status) => ({
      name: status,
      value: counts[status],
      color: STATUS_COLORS[status],
    }));
  }, [events]);

  const livePercentage = useMemo(() => {
    if (events.length === 0) return 0;
    const pub = events.filter((e) => e.status === 'PUBLISHED').length;
    return Math.round((pub / events.length) * 100);
  }, [events]);

  // 2. Club Activity Comparison (Events by Status Stacked Bar across all clubs)
  const clubPerformanceData = useMemo(() => {
    return clubs
      .map((club) => {
        const clubEvents = events.filter((e) => e.clubId === club.id);
        const published = clubEvents.filter((e) => e.status === 'PUBLISHED').length;
        const draft = clubEvents.filter((e) => e.status === 'DRAFT').length;
        const completed = clubEvents.filter((e) => e.status === 'COMPLETED').length;
        const cancelled = clubEvents.filter((e) => e.status === 'CANCELLED').length;
        const shortName = club.name
          .replace(/Club|Society|Forum|Arena/gi, '')
          .trim()
          .slice(0, 14);

        return {
          clubId: club.id,
          clubObj: club,
          shortName: shortName || club.name.slice(0, 14),
          fullName: club.name,
          Published: published,
          Draft: draft,
          Completed: completed,
          Cancelled: cancelled,
          TotalEvents: clubEvents.length,
        };
      })
      .sort((a, b) => b.TotalEvents - a.TotalEvents || b.Published - a.Published);
  }, [clubs, events]);

  // 3. Pricing Mix & Fee Tiers (Pie + Tier Bars)
  const pricingAnalytics = useMemo(() => {
    let free = 0;
    let paid = 0;
    let paidSum = 0;
    const tiers = {
      free: 0,
      budget: 0,    // 1 - 100
      standard: 0,  // 101 - 200
      premium: 0,   // 201+
    };

    for (const evt of events) {
      const fee = Number(evt.registrationFee) || 0;
      if (fee === 0) {
        free++;
        tiers.free++;
      } else {
        paid++;
        paidSum += fee;
        if (fee <= 100) tiers.budget++;
        else if (fee <= 200) tiers.standard++;
        else tiers.premium++;
      }
    }

    const total = events.length || 1;
    return {
      pie: [
        { name: 'Free Entry (৳0)', value: free, color: CHART_COLORS.emerald },
        { name: 'Paid Ticket', value: paid, color: CHART_COLORS.orange },
      ],
      avgPaidFee: paid > 0 ? Math.round(paidSum / paid) : 0,
      tiers: [
        { label: 'Free Entry (৳0)', count: tiers.free, pct: Math.round((tiers.free / total) * 100), color: CHART_COLORS.emerald },
        { label: 'Budget (৳1 – ৳100)', count: tiers.budget, pct: Math.round((tiers.budget / total) * 100), color: CHART_COLORS.cyan },
        { label: 'Standard (৳101 – ৳200)', count: tiers.standard, pct: Math.round((tiers.standard / total) * 100), color: CHART_COLORS.indigo },
        { label: 'Premium (৳201+)', count: tiers.premium, pct: Math.round((tiers.premium / total) * 100), color: CHART_COLORS.orange },
      ],
    };
  }, [events]);

  // 4. Department Demographics (Students vs Club Admins per department)
  const departmentData = useMemo(() => {
    const map = new Map<string, { department: string; Students: number; Admins: number; Total: number }>();

    const ensure = (dept: string) => {
      if (!map.has(dept)) {
        map.set(dept, { department: dept, Students: 0, Admins: 0, Total: 0 });
      }
      return map.get(dept)!;
    };

    for (const s of students) {
      const dept = s.department || s.preference?.department || 'Other';
      const row = ensure(dept);
      row.Students += 1;
      row.Total += 1;
    }
    for (const a of admins) {
      const dept = a.department || a.preference?.department || 'Other';
      const row = ensure(dept);
      row.Admins += 1;
      row.Total += 1;
    }

    return Array.from(map.values()).sort((a, b) => b.Total - a.Total);
  }, [students, admins]);

  // 5. Telemetry summary metrics
  const totalSeats = useMemo(
    () => events.reduce((s, e) => s + (Number(e.capacity) || 0), 0),
    [events]
  );
  const avgCapacity = events.length > 0 ? Math.round(totalSeats / events.length) : 0;

  return (
    <div className="max-w-7xl mx-auto relative z-10 mt-6 space-y-6">
      {/* Top Banner Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-orange-500/10 via-indigo-500/10 to-emerald-500/10 border border-orange-500/20 dark:border-zinc-800 animate-fade-up">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Executive Telemetry & Visual Analytics</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Data
              </span>
            </h2>
            <p className="text-[11px] font-mono text-slate-600 dark:text-zinc-400">
              Interactive breakdown across {clubs.length} clubs, {events.length} events, and {students.length + admins.length} campus accounts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAnimKey((k) => k + 1)}
          className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-slate-200 dark:border-zinc-700 hover:border-orange-500/50 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 shadow-sm hover:shadow transition-all self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-orange-500" />
          <span>Replay Animations</span>
        </button>
      </div>

      {/* ROW 1: Club Activity Comparison (8 cols) + Event Status Governance Donut (4 cols) */}
      <div key={`row1-${animKey}`} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-8"
          title="Club Activity Comparison"
          subtitle={`All ${clubs.length} clubs by event status • Click any bar to inspect club details & events`}
          icon={<BarChart3 className="w-4 h-4 text-indigo-500" />}
          delayMs={40}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={clubPerformanceData}
                margin={{ top: 10, right: 12, left: -12, bottom: 48 }}
                onClick={(state) => {
                  const idx = Number(state?.activeTooltipIndex);
                  if (!Number.isNaN(idx) && clubPerformanceData[idx]) {
                    onSelectClub(clubPerformanceData[idx].clubObj);
                  }
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="shortName"
                  interval={0}
                  angle={-32}
                  textAnchor="end"
                  height={62}
                  tick={{ fill: axisTickColor, fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisTickColor, fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)' }}
                  content={
                    <ChartTooltip
                      isDarkMode={isDarkMode}
                      labelFormatter={(_, payload) =>
                        (payload?.[0]?.payload?.fullName as string) || ''
                      }
                    />
                  }
                />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                <Bar
                  dataKey="Published"
                  stackId="clubEvents"
                  fill={STATUS_COLORS.PUBLISHED}
                  isAnimationActive={true}
                  animationDuration={850}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="Draft"
                  stackId="clubEvents"
                  fill={STATUS_COLORS.DRAFT}
                  isAnimationActive={true}
                  animationBegin={100}
                  animationDuration={850}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="Completed"
                  stackId="clubEvents"
                  fill={STATUS_COLORS.COMPLETED}
                  isAnimationActive={true}
                  animationBegin={200}
                  animationDuration={850}
                  className="cursor-pointer"
                />
                <Bar
                  dataKey="Cancelled"
                  stackId="clubEvents"
                  fill={STATUS_COLORS.CANCELLED}
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={true}
                  animationBegin={250}
                  animationDuration={850}
                  className="cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Event Status Governance Donut */}
        <ChartCard
          className="lg:col-span-4"
          title="Event Governance Status"
          subtitle="Click a status pill below to filter events"
          icon={<PieIcon className="w-4 h-4 text-emerald-500" />}
          delayMs={100}
        >
          <div className="flex flex-col items-center justify-between h-full gap-3">
            <div className="relative w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={4}
                    stroke="none"
                    isAnimationActive={true}
                    animationDuration={950}
                    animationEasing="ease-out"
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} className="cursor-pointer" />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <ChartTooltip
                        isDarkMode={isDarkMode}
                        valueFormatter={(val) => {
                          const num = Number(val);
                          const pct = events.length ? Math.round((num / events.length) * 100) : 0;
                          return `${num} (${pct}%)`;
                        }}
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {livePercentage}%
                </span>
                <span className="text-[10px] font-mono text-slate-400 mt-1 uppercase">
                  Published
                </span>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-2">
              {statusData.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => onNavigateEventsByStatus(s.name as EventStatus)}
                  className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/70 dark:border-zinc-800 hover:border-orange-500/40 text-[11px] font-mono transition-all group"
                >
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-300 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="truncate">{s.name}</span>
                  </span>
                  <strong className="text-slate-900 dark:text-white group-hover:text-orange-500">
                    {s.value}
                  </strong>
                </button>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* ROW 2: University Users by Department (7 cols) + Pricing & Fee Tiers (5 cols) */}
      <div key={`row2-${animKey}`} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <ChartCard
          className="lg:col-span-7"
          title="University Users by Department"
          subtitle="Students & Club Administrators distribution across departments"
          icon={<Users className="w-4 h-4 text-violet-500" />}
          delayMs={150}
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departmentData}
                margin={{ top: 8, right: 12, left: -12, bottom: 28 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="department"
                  interval={0}
                  angle={-24}
                  textAnchor="end"
                  height={50}
                  tick={{ fill: axisTickColor, fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisTickColor, fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<ChartTooltip isDarkMode={isDarkMode} />} />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                <Bar
                  dataKey="Students"
                  stackId="dept"
                  fill={CHART_COLORS.indigo}
                  maxBarSize={36}
                  isAnimationActive={true}
                  animationDuration={900}
                />
                <Bar
                  dataKey="Admins"
                  name="Club Admins"
                  stackId="dept"
                  fill={CHART_COLORS.amber}
                  maxBarSize={36}
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={true}
                  animationBegin={150}
                  animationDuration={900}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Pricing Mix & Fee Tiers */}
        <ChartCard
          className="lg:col-span-5"
          title="Ticket Pricing & Fee Tiers"
          subtitle={`Avg Paid Ticket: ৳${pricingAnalytics.avgPaidFee}`}
          icon={<Wallet className="w-4 h-4 text-orange-500" />}
          delayMs={200}
        >
          <div className="flex flex-col justify-between h-full gap-4">
            <div className="relative h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pricingAnalytics.pie}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={46}
                    outerRadius={72}
                    paddingAngle={4}
                    stroke="none"
                    isAnimationActive={true}
                    animationDuration={900}
                    animationEasing="ease-out"
                  >
                    {pricingAnalytics.pie.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip isDarkMode={isDarkMode} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-lg font-black text-slate-900 dark:text-white leading-none">
                  {pricingAnalytics.pie[0].value}/{pricingAnalytics.pie[1].value}
                </span>
                <span className="text-[9px] font-mono text-slate-400 mt-1 uppercase">
                  Free / Paid
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {pricingAnalytics.tiers.map((tier) => (
                <div key={tier.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-600 dark:text-zinc-300">{tier.label}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {tier.count} <span className="text-slate-400 font-normal">({tier.pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${tier.pct}%`,
                        backgroundColor: tier.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* ROW 3: Live Registration & Attendance Funnel Strip */}
      <ChartCard
        title="Registrations & Attendance Telemetry"
        subtitle="Real-time ticket issuance and gate check-in summary"
        icon={<Activity className="w-4 h-4 text-cyan-500" />}
        delayMs={240}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/70 dark:border-zinc-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">
              Total Registrations
            </span>
            <strong className="text-xl font-black text-slate-900 dark:text-white mt-1 block">
              {analytics?.registrations?.total ?? 0}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50">
            <span className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Confirmed Tickets
            </span>
            <strong className="text-xl font-black text-emerald-700 dark:text-emerald-300 mt-1 block">
              {analytics?.registrations?.confirmed ?? 0}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50">
            <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Pending Checkouts
            </span>
            <strong className="text-xl font-black text-amber-700 dark:text-amber-300 mt-1 block">
              {analytics?.registrations?.pending ?? 0}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200/70 dark:border-indigo-900/50">
            <span className="text-[10px] font-mono uppercase text-indigo-700 dark:text-indigo-400 block">
              QR Check-ins
            </span>
            <strong className="text-xl font-black text-indigo-700 dark:text-indigo-300 mt-1 block">
              {analytics?.attendanceCount ?? 0}
            </strong>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200/70 dark:border-zinc-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">
              Avg Seats / Event
            </span>
            <strong className="text-xl font-black text-slate-900 dark:text-white mt-1 block">
              {avgCapacity}
            </strong>
          </div>
        </div>
      </ChartCard>
    </div>
  );
};
