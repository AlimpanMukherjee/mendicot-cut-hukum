import React from 'react';
import { BookOpen, Plus, Users } from 'lucide-react';
import { Card } from '../components/Card';
import { HERO_SHOWCASE_CARDS } from '../data/mockData';
import { AppRoute } from '../types/game';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between">
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Title, Introduction & Primary Actions */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <p className="text-xs sm:text-sm font-medium text-[#D4A853] tracking-wide mb-3">
              4 Players &nbsp;|&nbsp; 2 Teams
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F8F6F0] leading-[1.08] [text-wrap:balance]">
              MENDICOT
            </h1>

            <p className="font-display text-lg sm:text-xl text-[#E9C46A] mt-2">
              The Classic Indian Card Game
            </p>

            <p className="text-sm sm:text-base text-[#B8C7BE] leading-relaxed max-w-xl mt-5">
              A strategic four-player partnership trick-taking game centered around capturing
              tens and timing the cut that establishes Hukum. Sit opposite your partner, follow
              the leading suit, and outplay your rivals across thirteen tricks.
            </p>

            {/* Primary Actions */}
            <div className="mt-8 w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('create-room')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#D4A853] text-[#071E14] text-sm font-semibold hover:bg-[#E0B96B] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Create Room</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('join-room')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0D3321] border border-[#F8F6F0]/20 text-[#F8F6F0] text-sm font-semibold hover:bg-[#13472E] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-[#D4A853]" />
                <span>Join Room</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('rules')}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-transparent text-[#B8C7BE] hover:text-[#F8F6F0] hover:bg-[#0D3321]/60 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                <span>How to Play</span>
              </button>
            </div>
          </div>

          {/* Right Column: Four Playing Cards Tabletop Illustration */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-md rounded-[28px] border-[6px] border-[#261810] bg-[#160E09] shadow-2xl">
              <div className="felt-surface rounded-[22px] ring-1 ring-[#D4A853]/25 px-6 py-12 sm:py-16 flex flex-col items-center justify-center overflow-hidden">
                <div className="flex items-center justify-center py-4">
                  {HERO_SHOWCASE_CARDS.map((card, idx) => {
                    const rotations = ['-rotate-12', '-rotate-4', 'rotate-4', 'rotate-12'];
                    const translates = ['translate-y-3', 'translate-y-0', 'translate-y-0', 'translate-y-3'];
                    return (
                      <div
                        key={card.id}
                        className={`${idx === 0 ? '' : '-ml-7 sm:-ml-8'} ${rotations[idx]} ${translates[idx]} transition-transform duration-300 hover:-translate-y-2`}
                      >
                        <Card card={card} size="md" />
                      </div>
                    );
                  })}
                </div>

                <p className="mt-6 text-xs text-[#B8C7BE] tracking-wide text-center">
                  Cut Hukum &nbsp;·&nbsp; Capture the Four 10s
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#F8F6F0]/10 py-5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#B8C7BE]">
          <span>Mendicot — Classic Cut Hukum Card Game</span>
          <span>4 Players · 2 Partnerships · 52-Card Deck</span>
        </div>
      </footer>
    </div>
  );
};
