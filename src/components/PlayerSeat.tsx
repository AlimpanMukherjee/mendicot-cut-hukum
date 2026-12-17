import React from 'react';
import { Player } from '../types/game';
import { getInitials } from '../utils/cardUtils';

interface PlayerSeatProps {
  player: Player;
  isActiveTurn: boolean;
  isFirstLead?: boolean;
  compact?: boolean;
  showFaceDownCards?: boolean;
}

export const PlayerSeat: React.FC<PlayerSeatProps> = ({
  player,
  isActiveTurn,
  isFirstLead = false,
  compact = false,
  showFaceDownCards = false,
}) => {
  const initials = getInitials(player.name);
  const teamLabel = player.team === 'A' ? 'Team A' : 'Team B';
  const teamColor = player.team === 'A' ? 'text-[#E9C46A]' : 'text-[#8ECAE6]';
  const faceDownCount = Math.max(0, player.cardsRemaining);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`flex items-center gap-2.5 sm:gap-3 rounded-xl px-3 py-2 sm:px-3.5 sm:py-2.5 transition-colors duration-200 border ${
          isActiveTurn
            ? 'bg-[#103D27] border-[#D4A853] shadow-[0_0_20px_rgba(212,168,83,0.22)]'
            : 'bg-[#082417]/90 border-[#F8F6F0]/12'
        } ${compact ? 'min-w-[126px] sm:min-w-[152px]' : 'min-w-[144px] sm:min-w-[172px]'}`}
      >
        {/* Avatar Initials */}
        <div className="relative shrink-0">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold tracking-wide border ${
              isActiveTurn
                ? 'bg-[#D4A853] text-[#071E14] border-[#F8F6F0]/40'
                : 'bg-[#0E3925] text-[#F8F6F0] border-[#F8F6F0]/20'
            }`}
          >
            {initials}
          </div>
          {player.isDealer && (
            <span
              title="Dealer"
              aria-label="Dealer"
              className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#F8F6F0] text-[#071E14] text-[10px] font-bold flex items-center justify-center border border-[#071E14] shadow-sm"
            >
              D
            </span>
          )}
        </div>

        {/* Player Metadata */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-xs sm:text-sm font-semibold text-[#F8F6F0] truncate">
              {player.name}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] leading-tight mt-0.5">
            <span className={`font-medium whitespace-nowrap ${teamColor}`}>{teamLabel}</span>
            <span className="text-[#F8F6F0]/35" aria-hidden="true">
              ·
            </span>
            {isActiveTurn ? (
              <span className="text-[#D4A853] font-semibold whitespace-nowrap">
                {isFirstLead ? 'Leads' : 'Turn'}
              </span>
            ) : player.isDealer ? (
              <span className="text-[#F8F6F0]/85 font-medium whitespace-nowrap">Dealer</span>
            ) : (
              <span className="text-[#B8C7BE] font-mono-tabular whitespace-nowrap">
                {player.cardsRemaining} cards
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Compact Face-Down Card Fan for Opponents */}
      {showFaceDownCards && !player.isCurrentUser && faceDownCount > 0 && (
        <div
          aria-label={`${player.name} holds ${faceDownCount} face-down cards`}
          className="flex items-center justify-center px-1"
        >
          {Array.from({ length: faceDownCount }).map((_, idx) => (
            <div
              key={`${player.id}-back-${idx}`}
              className={`w-[16px] h-[23px] sm:w-[19px] sm:h-[27px] rounded-[3px] bg-white border border-slate-300 shadow-sm p-[1.5px] ${
                idx === 0 ? '' : '-ml-2.5 sm:-ml-3'
              }`}
            >
              <div className="w-full h-full rounded-[2px] bg-[#0B3B24] border border-[#D4A853]/55 flex items-center justify-center">
                <div className="w-1 h-1 rotate-45 border border-[#D4A853]/65" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
