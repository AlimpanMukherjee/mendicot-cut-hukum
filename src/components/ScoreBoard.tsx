import React from 'react';
import { TeamScore } from '../types/game';
import { Card } from './Card';

interface ScoreBoardProps {
  teamA: TeamScore;
  teamB: TeamScore;
  completedTricks: number;
  totalTricks: number;
  className?: string;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  teamA,
  teamB,
  completedTricks,
  totalTricks,
  className = '',
}) => {
  const teams = [teamA, teamB];

  return (
    <aside
      aria-label="Deal Scoreboard"
      className={`bg-[#092719]/95 border border-[#F8F6F0]/12 rounded-2xl p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[#F8F6F0]/10 pb-3 mb-4">
        <h2 className="font-display text-base sm:text-lg font-semibold text-[#F8F6F0]">
          Scoreboard
        </h2>
        <span className="text-xs sm:text-sm text-[#B8C7BE] font-mono-tabular whitespace-nowrap">
          Tricks {completedTricks} / {totalTricks}
        </span>
      </div>

      <div className="space-y-4">
        {teams.map((team) => {
          const isTeamA = team.team === 'A';
          return (
            <div
              key={team.team}
              className="rounded-xl bg-[#071E14]/70 border border-[#F8F6F0]/10 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    className={`text-xs font-semibold tracking-wider ${isTeamA ? 'text-[#E9C46A]' : 'text-[#8ECAE6]'
                      }`}
                  >
                    TEAM {team.team}
                  </p>
                  <p className="text-sm font-medium text-[#F8F6F0] truncate mt-0.5">
                    {team.playerNames[0]} + {team.playerNames[1]}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-bold text-[#F8F6F0] font-mono-tabular leading-none">
                    {team.tricksWon}
                  </p>
                  <p className="text-[11px] text-[#B8C7BE] mt-1">Tricks</p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#F8F6F0]/8 flex items-center justify-between gap-2">
                <span className="text-xs text-[#B8C7BE]">10s Captured</span>
                <div className="flex items-center gap-1.5">
                  {team.tensCaptured.length > 0 ? (
                    team.tensCaptured.map((tenCard) => (
                      <Card key={tenCard.id} card={tenCard} size="xs" />
                    ))
                  ) : (
                    <span className="text-xs text-[#B8C7BE]/70 font-mono-tabular">0</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
