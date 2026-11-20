import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  subtext?: string;
  colorScheme?: 'emerald' | 'amber' | 'rose' | 'sky' | 'indigo' | 'slate';
}

const colorVariants = {
  emerald: {
    bg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    badge: 'text-emerald-700 bg-emerald-100/60',
    border: 'border-emerald-100',
  },
  amber: {
    bg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    badge: 'text-amber-700 bg-amber-100/60',
    border: 'border-amber-100',
  },
  rose: {
    bg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    badge: 'text-rose-700 bg-rose-100/60',
    border: 'border-rose-100',
  },
  sky: {
    bg: 'bg-sky-50',
    iconColor: 'text-sky-600',
    badge: 'text-sky-700 bg-sky-100/60',
    border: 'border-sky-100',
  },
  indigo: {
    bg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    badge: 'text-indigo-700 bg-indigo-100/60',
    border: 'border-indigo-100',
  },
  slate: {
    bg: 'bg-slate-50',
    iconColor: 'text-slate-600',
    badge: 'text-slate-700 bg-slate-100',
    border: 'border-slate-200',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  subtext,
  colorScheme = 'emerald',
}) => {
  const scheme = colorVariants[colorScheme] || colorVariants.emerald;

  return (
    <div className={`bg-white rounded-xl p-5 border ${scheme.border} shadow-sm transition-all hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-slate-800 mt-1.5">{value}</p>
          {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
        </div>
        <div className={`p-3 rounded-xl ${scheme.bg} ${scheme.iconColor}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};
