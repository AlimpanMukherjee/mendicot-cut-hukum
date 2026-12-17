import React from 'react';
import { RotateCcw, Home, Trophy } from 'lucide-react';
import { MockGameResult, TeamScore } from '../types/game';
import { SUIT_META } from '../utils/cardUtils';
import { Card, SuitIcon } from './Card';

interface GameResultModalProps {
  result: MockGameResult;
  teamA: TeamScore;
  teamB: TeamScore;
  onNewGame: () => void;
  onReturnHome: () => void;
}

export const GameResultModal: React.FC<GameResultModalProps> = ({
  result,
  teamA,
  teamB,
  onNewGame,
  onReturnHome,
}) => {
  const hukumMeta = result.hukumSuit ? SUIT_META[result.hukumSuit] : null;
  const isAbandoned = Boolean(result.abandoned);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[#092719] border border-[#D4A853]/35 rounded-2xl p-6 sm:p-8 shadow-2xl my-auto">
        {/* Header */}
        <div className="text-center border-b border-[#F8F6F0]/10 pb-5">
          <div className="w-12 h-12 rounded-full bg-[#D4A853]/15 border border-[#D4A853]/40 flex items-center justify-center mx-auto mb-3 text-[#D4A853]">
            <Trophy className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold tracking-wider text-[#D4A853]">
            {isAbandoned ? 'Deal Ended Early' : 'Single Deal Complete'}
          </p>
          <h2
            id="result-modal-title"
            className="font-display text-2xl sm:text-3xl font-bold text-[#F8F6F0] mt-1"
          >
            {isAbandoned ? 'No Result Recorded' : `${result.winningTeamLabel} Wins`}
          </h2>
          {!isAbandoned && result.outcomeType !== 'STANDARD' && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#D4A853]/20 border border-[#D4A853]/50 px-3 py-0.5 text-xs font-semibold tracking-wide text-[#E9C46A]">
              {result.outcomeType === 'WHITEWASH'
                ? 'WHITEWASH · 52-CARD MENDIKOT'
                : 'MENDIKOT · COAT'}
            </div>
          )}
          {isAbandoned ? (
            <p className="text-xs text-[#B8C7BE] mt-1">
              Deal ended early. No result recorded.
            </p>
          ) : (
            result.resultSummary && (
              <p className="text-xs sm:text-sm text-[#B8C7BE] mt-1.5">
                {result.resultSummary}
              </p>
            )
          )}
          <p className="text-sm text-[#B8C7BE] mt-1.5 inline-flex items-center justify-center gap-1.5">
            <span>Hukum Suit:</span>
            {hukumMeta ? (
              <span className="inline-flex items-center gap-1 text-[#F8F6F0] font-medium">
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
              <span className="text-[#F8F6F0] font-medium">Not established</span>
            )}
          </p>
        </div>

        {/* Final Trick Count */}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <div
            className={`rounded-xl p-4 border ${
              !isAbandoned && result.winningTeam === 'A'
                ? 'bg-[#103D27] border-[#D4A853]/50'
                : 'bg-[#071E14]/75 border-[#F8F6F0]/10'
            }`}
          >
            <p className="text-xs font-semibold text-[#E9C46A]">TEAM A</p>
            <p className="text-xs text-[#B8C7BE] truncate mt-0.5">
              {teamA.playerNames[0]} + {teamA.playerNames[1]}
            </p>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <p className="font-mono-tabular text-2xl font-bold text-[#F8F6F0]">
                {result.teamATens}{' '}
                <span className="text-xs font-normal text-[#B8C7BE]">/ 4 tens</span>
              </p>
              <p className="font-mono-tabular text-sm font-semibold text-[#B8C7BE]">
                {result.teamATricks} tricks
              </p>
            </div>
          </div>

          <div
            className={`rounded-xl p-4 border ${
              !isAbandoned && result.winningTeam === 'B'
                ? 'bg-[#103D27] border-[#D4A853]/50'
                : 'bg-[#071E14]/75 border-[#F8F6F0]/10'
            }`}
          >
            <p className="text-xs font-semibold text-[#8ECAE6]">TEAM B</p>
            <p className="text-xs text-[#B8C7BE] truncate mt-0.5">
              {teamB.playerNames[0]} + {teamB.playerNames[1]}
            </p>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <p className="font-mono-tabular text-2xl font-bold text-[#F8F6F0]">
                {result.teamBTens}{' '}
                <span className="text-xs font-normal text-[#B8C7BE]">/ 4 tens</span>
              </p>
              <p className="font-mono-tabular text-sm font-semibold text-[#B8C7BE]">
                {result.teamBTricks} tricks
              </p>
            </div>
          </div>
        </div>

        {/* Distribution of All Four 10s */}
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-[#F8F6F0] mb-3">
            Distribution of All Four 10s
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {result.tensDistribution.map((item) => (
              <div
                key={item.card.id}
                className="flex flex-col items-center rounded-xl bg-[#071E14]/75 border border-[#F8F6F0]/10 p-3 text-center"
              >
                <Card card={item.card} size="sm" />
                {item.capturedBy ? (
                  <>
                    <p
                      className={`text-xs font-semibold mt-2.5 ${
                        item.capturedBy === 'A' ? 'text-[#E9C46A]' : 'text-[#8ECAE6]'
                      }`}
                    >
                      Team {item.capturedBy}
                    </p>
                    <p className="text-[11px] text-[#B8C7BE] truncate max-w-full">
                      {item.capturedByPlayer}
                    </p>
                  </>
                ) : (
                  <p className="text-[11px] text-[#B8C7BE] mt-2.5">
                    Not yet captured
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 pt-5 border-t border-[#F8F6F0]/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={onReturnHome}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#F8F6F0]/20 text-sm font-medium text-[#F8F6F0] hover:bg-[#0E3321] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Return to Home</span>
          </button>
          <button
            type="button"
            onClick={onNewGame}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D4A853] text-[#071E14] text-sm font-semibold hover:bg-[#E0B96B] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Game</span>
          </button>
        </div>
      </div>
    </div>
  );
};
