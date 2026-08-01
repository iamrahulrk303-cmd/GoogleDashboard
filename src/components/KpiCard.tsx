import React from 'react';
import { HelpCircle, TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  tooltip: string;
  subtitle?: string;
  trend?: {
    value: number;
    label: string;
  };
  colorScheme?: 'indigo' | 'emerald' | 'blue' | 'amber' | 'purple' | 'rose' | 'cyan' | 'teal';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon: Icon,
  tooltip,
  subtitle,
  trend,
  colorScheme = 'indigo',
}) => {
  const colorMap = {
    indigo: {
      bg: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
      iconBg: 'bg-blue-600 text-white',
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
      iconBg: 'bg-emerald-600 text-white',
    },
    blue: {
      bg: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
      iconBg: 'bg-blue-600 text-white',
    },
    amber: {
      bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      iconBg: 'bg-amber-600 text-white',
    },
    purple: {
      bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
      iconBg: 'bg-indigo-600 text-white',
    },
    rose: {
      bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
      iconBg: 'bg-rose-600 text-white',
    },
    cyan: {
      bg: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
      iconBg: 'bg-cyan-600 text-white',
    },
    teal: {
      bg: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
      iconBg: 'bg-teal-600 text-white',
    },
  };

  const scheme = colorMap[colorScheme] || colorMap.indigo;

  return (
    <div className="group relative bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition-all flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div className={`w-8 h-8 rounded ${scheme.iconBg} flex items-center justify-center shadow-xs shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="mt-2">
        <div className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white font-mono">
          {value}
        </div>
        {subtitle && (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
            {subtitle}
          </p>
        )}
      </div>

      {/* Footer Info & Tooltip */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        {trend ? (
          <div className="flex items-center gap-1 font-semibold">
            {trend.value >= 0 ? (
              <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />+{trend.value.toFixed(1)}%
              </span>
            ) : (
              <span className="inline-flex items-center text-rose-600 dark:text-rose-400">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />{trend.value.toFixed(1)}%
              </span>
            )}
            <span>{trend.label}</span>
          </div>
        ) : (
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Live Aggregation</span>
        )}

        {/* Tooltip trigger */}
        <div className="relative group/tooltip">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-blue-600 cursor-help transition-colors" />
          <div className="absolute right-0 bottom-full mb-2 hidden group-hover/tooltip:block w-56 p-2 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-[11px] rounded shadow-xl z-50 leading-snug font-normal pointer-events-none">
            {tooltip}
          </div>
        </div>
      </div>
    </div>
  );
};
