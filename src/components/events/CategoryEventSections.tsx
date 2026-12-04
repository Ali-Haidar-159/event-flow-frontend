import React, { useMemo, useState } from 'react';
import {
  Clock,
  Calendar,
  ChevronRight,
  ChevronUp,
  Cpu,
  Palette,
  Trophy,
  BookOpen,
  HandHeart,
  Sparkles,
  Building,
} from 'lucide-react';
import { BackendEvent, Club } from '../../types';
import { computeMemberFee, formatFeeAmount } from '../../utils/feeDiscount';

export type BroadCategoryKey =
  | 'Academic & Career'
  | 'Tech & Workshops'
  | 'Cultural & Creative'
  | 'Social & Health'
  | 'Sports & Esports';

interface CategoryTheme {
  gradient: string;
  icon: React.ReactNode;
}

const BROAD_CATEGORY_ORDER: BroadCategoryKey[] = [
  'Academic & Career',
  'Tech & Workshops',
  'Social & Health',
  'Cultural & Creative',
  'Sports & Esports',
];

const BROAD_CATEGORY_THEMES: Record<BroadCategoryKey, CategoryTheme> = {
  'Academic & Career': {
    gradient: 'from-emerald-950 via-slate-900 to-teal-950',
    icon: <BookOpen className="w-5 h-5 text-emerald-400" />,
  },
  'Tech & Workshops': {
    gradient: 'from-slate-950 via-indigo-950 to-slate-900',
    icon: <Cpu className="w-5 h-5 text-indigo-400" />,
  },
  'Social & Health': {
    gradient: 'from-teal-950 via-slate-900 to-emerald-950',
    icon: <HandHeart className="w-5 h-5 text-teal-400" />,
  },
  'Cultural & Creative': {
    gradient: 'from-purple-950 via-slate-900 to-fuchsia-950',
    icon: <Palette className="w-5 h-5 text-fuchsia-400" />,
  },
  'Sports & Esports': {
    gradient: 'from-sky-950 via-slate-900 to-indigo-950',
    icon: <Trophy className="w-5 h-5 text-sky-400" />,
  },
};

function mapToBroadCategory(rawCategory?: string | null): BroadCategoryKey {
  const cat = (rawCategory || '').toLowerCase();
  if (cat.includes('tech') || cat.includes('workshop')) {
    return 'Tech & Workshops';
  }
  if (cat.includes('social') || cat.includes('health') || cat.includes('pharmacy')) {
    return 'Social & Health';
  }
  if (cat.includes('cultural') || cat.includes('performing')) {
    return 'Cultural & Creative';
  }
  if (cat.includes('sport') || cat.includes('gaming') || cat.includes('esport')) {
    return 'Sports & Esports';
  }
  // Academic & Research, Business & Entrepreneurship, Law & Moot Court, Debate & Public Speaking, Career & Job Fair
  return 'Academic & Career';
}

interface CategoryEventSectionsProps {
  events: BackendEvent[];
  clubs: Club[];
  onSelectEvent: (evt: BackendEvent) => void;
  showStatusOnBadge?: boolean;
  joinedClubIds?: Set<string>;
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  PUBLISHED: 'bg-emerald-500 text-white',
  DRAFT: 'bg-amber-400 text-slate-950',
  COMPLETED: 'bg-blue-500 text-white',
  CANCELLED: 'bg-rose-500 text-white',
};

export const CategoryEventSections: React.FC<CategoryEventSectionsProps> = ({
  events,
  clubs,
  onSelectEvent,
  showStatusOnBadge = false,
  joinedClubIds,
}) => {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const groupedCategories = useMemo(() => {
    const map = new Map<BroadCategoryKey, BackendEvent[]>();

    for (const evt of events) {
      const broad = mapToBroadCategory(evt.category);
      if (!map.has(broad)) {
        map.set(broad, []);
      }
      map.get(broad)!.push(evt);
    }

    for (const list of map.values()) {
      list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    return BROAD_CATEGORY_ORDER.filter((key) => (map.get(key)?.length || 0) > 0).map((key) => ({
      category: key,
      events: map.get(key)!,
    }));
  }, [events]);

  const toggleExpandCategory = (category: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  if (events.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      {groupedCategories.map(({ category, events: catEvents }) => {
        const theme = BROAD_CATEGORY_THEMES[category] || {
          gradient: 'from-emerald-950 via-slate-900 to-teal-950',
          icon: <Sparkles className="w-5 h-5 text-emerald-400" />,
        };
        const isExpanded = !!expandedCategories[category];
        const hasMoreThanFour = catEvents.length > 4;
        const displayedEvents = isExpanded ? catEvents : catEvents.slice(0, 4);

        return (
          <section
            key={category}
            className={`relative rounded-3xl bg-gradient-to-br ${theme.gradient} p-5 sm:p-7 shadow-xl border border-white/10 overflow-hidden animate-fade-up`}
          >
            {/* Subtle ambient glow decoration */}
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/5 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-emerald-400/5 blur-3xl pointer-events-none" />

            {/* Centered Section Header */}
            <div className="relative z-10 flex items-center justify-center gap-2.5 mb-6 text-center">
              {theme.icon}
              <h3 className="text-lg sm:text-xl font-black tracking-wider uppercase text-white">
                {category}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-white/15 text-white/90 border border-white/15">
                {catEvents.length}
              </span>
            </div>

            {/* 4-Column White Showcase Cards */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {displayedEvents.map((evt) => {
                const club = clubs.find((c) => c.id === evt.clubId);
                const isMember = Boolean(joinedClubIds?.has(evt.clubId));
                const { originalFee, finalFee, isFree, hasDiscount } = computeMemberFee(
                  evt.registrationFee,
                  isMember
                );
                const eventDate = new Date(evt.date);
                const monthLabel = Number.isNaN(eventDate.getTime())
                  ? 'TBA'
                  : eventDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                const dayLabel = Number.isNaN(eventDate.getTime())
                  ? '--'
                  : String(eventDate.getDate());

                return (
                  <div
                    key={evt.id}
                    onClick={() => onSelectEvent(evt)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectEvent(evt);
                      }
                    }}
                    className="cursor-pointer group bg-white dark:bg-[#14141a] text-slate-900 dark:text-zinc-100 rounded-2xl p-3.5 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between border border-white/80 dark:border-zinc-800"
                  >
                    <div>
                      {/* Banner Thumbnail with Top-Right Pill Badge */}
                      <div className="relative h-32 w-full rounded-xl overflow-hidden bg-slate-900 mb-3">
                        {evt.bannerImage ? (
                          <img
                            src={evt.bannerImage}
                            alt={evt.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400 text-xs font-mono">
                            EventFlow
                          </div>
                        )}

                        <span
                          className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-mono font-extrabold uppercase tracking-wider shadow-md flex items-center gap-1 ${
                            showStatusOnBadge
                              ? STATUS_BADGE_STYLES[evt.status] || 'bg-slate-700 text-white'
                              : isFree
                                ? 'bg-emerald-500 text-white'
                                : 'bg-amber-400 text-slate-950'
                          }`}
                        >
                          <Calendar className="w-2.5 h-2.5" />
                          <span>{showStatusOnBadge ? evt.status : isFree ? 'FREE' : 'SOON'}</span>
                        </span>
                      </div>

                      {/* Event Title */}
                      <h4 className="font-bold text-sm text-slate-900 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug">
                        {evt.title}
                      </h4>

                      {/* Club & Time */}
                      <div className="mt-1.5 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                          <Building className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span className="truncate font-medium">
                            {club?.name || 'University Club'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                          <Clock className="w-3 h-3 text-orange-500 shrink-0" />
                          <span className="truncate">{evt.time || 'TBA'}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {/* Split Date & Price Row */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-end justify-between">
                        <div>
                          <span className="block text-[10px] font-mono font-bold uppercase text-slate-400 leading-none">
                            {monthLabel}
                          </span>
                          <span className="block text-xl font-black text-slate-900 dark:text-white leading-tight">
                            {dayLabel}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="block text-[10px] font-mono text-slate-400 leading-none mb-0.5">
                            {hasDiscount ? 'Member (-10%)' : 'Price'}
                          </span>
                          {hasDiscount ? (
                            <div className="flex items-baseline justify-end gap-1.5">
                              <span className="text-[11px] font-mono line-through text-slate-400">
                                ৳{formatFeeAmount(originalFee)}
                              </span>
                              <span className="text-base font-black text-emerald-600 dark:text-emerald-400 leading-tight">
                                ৳{formatFeeAmount(finalFee)}
                              </span>
                            </div>
                          ) : (
                            <span className="block text-base font-black text-slate-900 dark:text-white leading-tight">
                              {isFree ? 'FREE' : `৳${formatFeeAmount(originalFee)}`}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* View Details Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEvent(evt);
                        }}
                        className="w-full mt-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-900 hover:text-white dark:hover:bg-orange-600 text-slate-800 dark:text-zinc-200 text-xs font-bold transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Centered Bottom View All Button when category has > 4 events */}
            {hasMoreThanFour && (
              <div className="relative z-10 mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => toggleExpandCategory(category)}
                  className="px-5 py-2.5 rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-bold shadow-md hover:shadow-lg transition-all inline-flex items-center gap-1.5"
                >
                  {isExpanded ? (
                    <>
                      <span>Show Less {category}</span>
                      <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>View All {category} ({catEvents.length})</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
