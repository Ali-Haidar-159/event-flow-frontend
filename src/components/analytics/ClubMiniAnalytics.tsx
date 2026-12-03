import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon, Users, Ticket } from 'lucide-react';
import { BackendEvent, Club } from '../../types';
import { ChartCard, ChartTooltip, STATUS_COLORS, CHART_COLORS } from './ChartPrimitives';

interface ClubMiniAnalyticsProps {
  club: Club;
  clubEvents: BackendEvent[];
  confirmedRegistrations: number;
  isDarkMode: boolean;
}

export const ClubMiniAnalytics: React.FC<ClubMiniAnalyticsProps> = ({
  club,
  clubEvents,
  confirmedRegistrations,
  isDarkMode,
}) => {
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {
      PUBLISHED: 0,
      DRAFT: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };
    for (const evt of clubEvents) {
      counts[evt.status] = (counts[evt.status] || 0) + 1;
    }
    return Object.entries(counts)
      .filter(([, val]) => val > 0)
      .map(([status, value]) => ({
        name: status,
        value,
        color: STATUS_COLORS[status] || CHART_COLORS.indigo,
      }));
  }, [clubEvents]);

  const totalSeats = useMemo(
    () => clubEvents.reduce((acc, e) => acc + (e.capacity || 0), 0),
    [clubEvents]
  );

  if (clubEvents.length === 0) {
    return null;
  }

  return (
    <ChartCard
      title="Club Event Governance Split"
      subtitle={`${club.name} • ${clubEvents.length} total events`}
      icon={<PieIcon className="w-4 h-4 text-orange-500" />}
      delayMs={40}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-500" />
            Total Seats: <strong className="text-slate-900 dark:text-zinc-100">{totalSeats.toLocaleString()}</strong>
          </span>
          <span className="flex items-center gap-1.5">
            <Ticket className="w-3.5 h-3.5 text-emerald-500" />
            Confirmed Regs: <strong className="text-slate-900 dark:text-zinc-100">{confirmedRegistrations}</strong>
          </span>
        </div>
      }
    >
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="relative w-44 h-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={72}
                paddingAngle={4}
                stroke="none"
                isAnimationActive={true}
                animationDuration={850}
                animationEasing="ease-out"
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip isDarkMode={isDarkMode} />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-black text-slate-900 dark:text-white leading-none">
              {clubEvents.length}
            </span>
            <span className="text-[10px] font-mono text-slate-400 mt-1">EVENTS</span>
          </div>
        </div>

        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {statusData.map((item) => {
            const pct = Math.round((item.value / clubEvents.length) * 100);
            return (
              <div
                key={item.name}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-100 dark:border-zinc-800 text-xs"
              >
                <span className="flex items-center gap-2 font-mono font-semibold text-slate-700 dark:text-zinc-300">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {item.value} <span className="text-slate-400 font-normal">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );
};
