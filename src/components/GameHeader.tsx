import React from 'react';
import { ArrowLeft, BookOpen, BarChart3, RotateCcw, Trophy } from 'lucide-react';
import { Suit } from '../types/game';
import { SUIT_META } from '../utils/cardUtils';
import { SuitIcon } from './Card';

interface GameHeaderProps {
  roomCode: string;
  hukumSuit: Suit | null;
  completedTricks: number;
  totalTricks: number;
  isMultiplayer?: boolean;
  canStartNewGame?: boolean;
  onBackHome: () => void;
  onOpenRules: () => void;
  onToggleScoreboard: () => void;
  onNewGame: () => void;
  onFinishMockGame?: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  roomCode,
  hukumSuit,
  completedTricks,
  totalTricks,
  isMultiplayer = false,
  canStartNewGame = true,
  onBackHome,
  onOpenRules,
  onToggleScoreboard,
  onNewGame,
  onFinishMockGame,
}) => {
  const hukumMeta = hukumSuit ? SUIT_META[hukumSuit] : null;

  return (
    <header className="w-full border-b border-[#F8F6F0]/10 bg-[#061A11]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Back & Room Info */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#F8F6F0]/15 text-[#F8F6F0] hover:bg-[#0D3321] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]"
            aria-label="Return to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F8F6F0] whitespace-nowrap">
              MENDICOT
            </span>
            <span className="text-[#F8F6F0]/25 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-xs text-[#B8C7BE] font-mono-tabular whitespace-nowrap">
              Room {roomCode}
            </span>
          </div>
        </div>

        {/* Center/Right Compact Status & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div className="hidden lg:flex items-center gap-3 text-xs text-[#B8C7BE] mr-1">
            <span>
              Tricks{' '}
              <strong className="text-[#F8F6F0] font-mono-tabular">
                {completedTricks}/{totalTricks}
              </strong>
            </span>
            <span className="text-[#F8F6F0]/25" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              Hukum:{' '}
              {hukumMeta ? (
                <span className="inline-flex items-center gap-1 text-[#F8F6F0] font-semibold">
                  <SuitIcon
                    suit={hukumMeta.suit}
                    className={`w-3.5 h-3.5 ${
                      hukumMeta.suit === 'hearts' || hukumMeta.suit === 'diamonds'
                        ? 'text-[#EF4444]'
                        : 'text-[#F8F6F0]'
                    }`}
                  />
                  {hukumMeta.label}
                </span>
              ) : (
                <span className="text-[#D4A853] font-medium">Not Introduced</span>
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={onNewGame}
            disabled={!canStartNewGame}
            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#D4A853] text-[#071E14] text-xs font-semibold hover:bg-[#E0B96B] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isMultiplayer ? 'New Deal' : 'New Game'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleScoreboard}
            className="lg:hidden min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#F8F6F0]/15 text-xs font-medium text-[#F8F6F0] hover:bg-[#0D3321] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 text-[#D4A853]" />
            <span className="hidden xs:inline">Scores</span>
          </button>

          <button
            type="button"
            onClick={onOpenRules}
            className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#F8F6F0]/15 text-xs font-medium text-[#F8F6F0] hover:bg-[#0D3321] inline-flex items-center gap-1.5 whitespace-nowrap"
            aria-label="How to Play"
          >
            <BookOpen className="w-4 h-4 text-[#B8C7BE]" />
            <span className="hidden sm:inline">Rules</span>
          </button>

          {!isMultiplayer && onFinishMockGame && (
            <button
              type="button"
              onClick={onFinishMockGame}
              className="min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#D4A853]/15 border border-[#D4A853]/40 text-xs font-semibold text-[#E9C46A] hover:bg-[#D4A853]/25 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Result</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
