import React, { useEffect, useState } from 'react';

export const CHART_COLORS = {
  orange: '#f97316',
  indigo: '#6366f1',
  emerald: '#10b981',
  amber: '#f59e0b',
  blue: '#3b82f6',
  rose: '#f43f5e',
  violet: '#8b5cf6',
  cyan: '#06b6d4',
  teal: '#14b8a6',
};

export const STATUS_COLORS: Record<string, string> = {
  PUBLISHED: '#10b981',
  DRAFT: '#f59e0b',
  COMPLETED: '#3b82f6',
  CANCELLED: '#f43f5e',
};

/**
 * Smoothly animates numeric KPI values from 0 to target on mount/update.
 */
export function useCountUp(target: number, durationMs = 750, triggerKey = 0): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frameId = 0;
    const start = performance.now();
    const from = 0;
    const to = Number.isFinite(target) ? target : 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs, triggerKey]);

  return value;
}

export interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  fill?: string;
  stroke?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown>;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  isDarkMode?: boolean;
  labelFormatter?: (label: string | number, payload?: TooltipPayloadItem[]) => string;
  valueFormatter?: (value: number | string, name?: string) => string;
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  isDarkMode = false,
  labelFormatter,
  valueFormatter,
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const headerLabel = labelFormatter
    ? labelFormatter(label ?? '', payload)
    : label !== undefined && label !== ''
      ? String(label)
      : payload[0]?.name
        ? String(payload[0].name)
        : '';

  return (
    <div
      className={`rounded-xl border px-3.5 py-2.5 shadow-xl backdrop-blur-md text-xs transition-all ${
        isDarkMode
          ? 'bg-zinc-900/95 border-zinc-700/80 text-zinc-100'
          : 'bg-white/95 border-slate-200/90 text-slate-900'
      }`}
    >
      {headerLabel && (
        <p className="font-bold text-[11px] mb-1.5 pb-1 border-b border-slate-200/70 dark:border-zinc-700/70 max-w-[220px] truncate">
          {headerLabel}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const swatchColor =
            entry.color ||
            entry.fill ||
            entry.stroke ||
            (entry.payload?.color as string | undefined) ||
            CHART_COLORS.orange;
          const displayVal = valueFormatter
            ? valueFormatter(entry.value ?? 0, entry.name)
            : Number(entry.value ?? 0).toLocaleString();
          return (
            <div key={`${entry.name}-${idx}`} className="flex items-center justify-between gap-4 font-mono text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-300">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                  style={{ backgroundColor: swatchColor }}
                />
                <span>{entry.name}</span>
              </span>
              <strong className="font-bold text-slate-900 dark:text-white">{displayVal}</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface ChartCardProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  footer?: React.ReactNode;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  icon,
  rightSlot,
  footer,
  delayMs = 0,
  className = '',
  children,
}) => {
  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-fade-up relative rounded-2xl bg-white/95 dark:bg-[#121217]/95 backdrop-blur-sm border border-slate-200/90 dark:border-zinc-800/90 shadow-sm hover:shadow-lg hover:border-orange-500/30 dark:hover:border-orange-500/30 transition-all duration-300 p-5 flex flex-col justify-between overflow-hidden ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-2.5 min-w-0">
          {icon && (
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-500/15 to-indigo-500/15 border border-orange-500/20 flex items-center justify-center shrink-0 mt-0.5">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}
      </div>

      <div className="flex-1 min-h-0">{children}</div>

      {footer && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80">
          {footer}
        </div>
      )}
    </div>
  );
};
