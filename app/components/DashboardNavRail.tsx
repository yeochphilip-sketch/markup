'use client';

import { useState } from 'react';
import Link from 'next/link';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  onClick?: () => void;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home/Path', href: '/dashboard', icon: '🏠' },
  { id: 'quests', label: 'Quests/Goals', href: '/dashboard/quests', icon: '🎯' },
  { id: 'leaderboard', label: 'Leaderboard/Community', href: '/dashboard/leaderboard', icon: '🏆' },
  { id: 'profile', label: 'Profile', href: '/dashboard/profile', icon: '👤' },
  { id: 'settings', label: 'Settings', href: '/dashboard/settings', icon: '⚙️' },
];

export default function DashboardNavRail({
  isOpen,
  setIsOpen,
}: { isOpen: boolean; setIsOpen: (open: boolean) => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleMobile = () => setMobileOpen((m) => !m);

  // Bottom nav bar click handler
  const handleBottomNavClick = (id: string) => {
    setMobileOpen(false);
    const item = NAV_ITEMS.find((n) => n.id === id);
    if (item?.href) {
      window.location.href = item.href;
    }
  };

  return (
    <>
      {/* Fixed left nav on desktop */}
      <div className="hidden md:block w-16 bg-slate-950/98 border-r border-slate-900/60 shadow-xl flex flex-col min-h-screen pt-2">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`w-full flex items-center justify-center py-4 text-sm font-black text-slate-400 hover:text-white hover:bg-slate-900/60 transition border-y border-slate-900/50 last:border-0`}
            onClick={() => {
              setIsOpen(false);
              if (item.onClick) item.onClick();
            }}
            aria-label={item.label}
          >
            <span className="text-[20px]">{item.icon}</span>
          </button>
        ))}
      </div>

      {/* Mobile bottom nav bar */}
      <div className="md:fixed bottom-0 left-0 right-0 z-50 bg-slate-950/98 border-t border-slate-900/60 shadow-xl transform transition-transform md:translate-x-0 -translate-x-full md:translate-x-0">
        <div className="flex justify-around px-2 py-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleBottomNavClick(item.id)}
              className={`flex flex-col items-center justify-center px-2 py-1.5 text-xs font-black rounded-lg ${
                mobileOpen && item.id === 'home' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900/60 transition'
              }`}
              aria-pressed={mobileOpen && item.id === 'home'}
            >
              <span className="text-[16px]">{item.icon}</span>
              <span className="mt-0.5 text-[9px] uppercase tracking-wider">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile drawer toggle */}
      <button
        type="button"
        onClick={toggleMobile}
        className="md:hidden w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold mt-2 mb-3"
        aria-label="Open navigation"
      >
        ≡
      </button>
    </>
  );
}
