import React from 'react';
import { AppRoute } from '../types/game';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentRoute, onNavigate }) => {
  const navItems: Array<{ route: AppRoute; label: string }> = [
    { route: 'home', label: 'Home' },
    { route: 'create-room', label: 'Create Room' },
    { route: 'join-room', label: 'Join Room' },
    { route: 'rules', label: 'How to Play' },
  ];

  return (
    <header className="w-full border-b border-[#F8F6F0]/10 bg-[#071E14]/90 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F8F6F0] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853] rounded"
        >
          MENDICOT
        </button>

        {/* Zone 2: Clean Text Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'text-[#D4A853] border-[#D4A853]'
                    : 'text-[#B8C7BE] border-transparent hover:text-[#F8F6F0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('game')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D4A853] text-[#071E14] text-xs sm:text-sm font-semibold hover:bg-[#E0B96B] transition-colors whitespace-nowrap shrink-0"
          >
            Demo Table
          </button>
        </div>
      </div>

      {/* Mobile Compact Secondary Navigation Strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#F8F6F0]/8 px-3 py-1.5 flex items-center justify-around gap-1 overflow-x-auto no-scrollbar"
      >
        {navItems.map((item) => {
          const isActive = currentRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className={`min-h-[36px] px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 rounded-lg transition-colors ${
                isActive ? 'text-[#D4A853] bg-[#0F3523]' : 'text-[#B8C7BE] hover:text-[#F8F6F0]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
