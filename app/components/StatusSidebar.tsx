'use client';

import { useState } from 'react';

interface StatItem {
  label: string;
  value: string | number;
  badgeClass?: string;
  icon?: string;
  className?: string;
}

interface CardContent {
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaOnClick?: () => void;
  progress?: { current: number; total: number };
}

export default function StatusSidebar({
  streakData,
  levelTitle,
  masteryPoints,
  xpProgress,
  dailyGoalMet,
  achievements,
  achievementsLength,
}: {
  streakData: { current: number; longest: number };
  levelTitle: string;
  masteryPoints: number;
  xpProgress: { current: number; nextLevel: number };
  dailyGoalMet: boolean;
  achievements: string[];
  achievementsLength: number;
}) {
  const [openDrawer, setOpenDrawer] = useState(false);

  const statItems: StatItem[] = [
    { label: 'Streak', value: `${streakData.current}d`, icon: '🔥', badgeClass: 'text-emerald-400' },
    { label: 'XP', value: `${masteryPoints}`, icon: '⭐', badgeClass: 'text-indigo-400' },
    { label: 'Level', value: levelTitle, icon: '📈', className: 'text-sm' },
  ];

  const cardContents: CardContent[] = [
    {
      title: 'Daily Goal',
      description: dailyGoalMet ? '✓ Done' : `${(xpProgress.current / xpProgress.nextLevel) * 100}% complete`,
      progress: { current: xpProgress.current, total: xpProgress.nextLevel },
      ctaLabel: dailyGoalMet ? 'Completed' : 'Complete Goal',
      ctaOnClick: () => setOpenDrawer(true),
    },
    {
      title: 'Weekly Ranking',
      description: `${(Math.random() * 100).toFixed(0)}% this week`,
      ctaLabel: 'View Details',
      ctaOnClick: () => setOpenDrawer(true),
    },
    {
      title: 'Focus Tip',
      description: 'One extra sentence of analysis strengthens your L3 response.',
      ctaLabel: 'Apply Tip',
      ctaOnClick: () => alert('Tip applied!'),
    },
  ];

  return (
    <aside
      className="sticky top-20 right-0 z-30 w-64 bg-slate-950/98 border-l border-slate-900/60 shadow-xl rounded-2xl overflow-y-auto pt-5"
    >
      {/* Top stats bar */}
      <div className="mb-6 border-b border-slate-900/50 pb-4">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Progress</h3>
        <div className="grid grid-cols-3 gap-1">
          {statItems.map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-[9px] font-black uppercase tracking-wider">{s.label}</p>
              <p className="text-lg font-black text-white font-mono truncate">{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Modular cards */}
      {cardContents.map((card, ci) => (
        <section key={ci} className="mb-4 border-b border-slate-900/50 pb-4">
          <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-3">{card.title}</h4>
          {card.description && (
            <p className="text-[11px] text-slate-400 mb-3">{card.description}</p>
          )}
          {card.progress && (
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all duration-700 ${card.ctaOnClick ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-gradient-to-r from-indigo-400 to-indigo-500'}`}
                style={{ width: `${(card.progress.current / card.progress.total) * 100}%` }}
              />
            </div>
          )}
          {card.ctaLabel && (
            <button
              type="button"
              onClick={card.ctaOnClick}
              className={`w-full text-xs font-bold py-2 rounded-xl border border-indigo-600/50 hover:bg-indigo-600/10 transition flex items-center gap-2`}
            >
              {card.ctaLabel} <span className="arrow">→</span>
            </button>
          )}
        </section>
      ))}
    </aside>
  );
}
