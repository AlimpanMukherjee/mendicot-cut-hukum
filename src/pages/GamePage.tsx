import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GameHeader } from '../components/GameHeader';
import { GameResultModal } from '../components/GameResultModal';
import { GameTable } from '../components/GameTable';
import { PlayerHand } from '../components/PlayerHand';
import { ScoreBoard } from '../components/ScoreBoard';
import { GameState } from '../types/game';
import { getLeadingSuit } from '../utils/trickEngine';

interface GamePageProps {
  gameState: GameState;
  myPlayerId?: string;
  isMultiplayer?: boolean;
  isHost?: boolean;
  onSelectCard: (cardId: string) => void;
  onPlayCard: () => void;
  onNewGame: () => void;
  onBackHome: () => void;
  onOpenRules: () => void;
  onFinishMockGame?: () => void;
}

export const GamePage: React.FC<GamePageProps> = ({
  gameState,
  myPlayerId = 'p1',
  isMultiplayer = false,
  isHost = true,
  onSelectCard,
  onPlayCard,
  onNewGame,
  onBackHome,
  onOpenRules,
  onFinishMockGame,
}) => {
  const [mobileScoreboardOpen, setMobileScoreboardOpen] = useState(false);
  const leadSuit = getLeadingSuit(gameState.currentTrick);
  const canStartNewGame = !isMultiplayer || gameState.isGameFinished || isHost;

  return (
    <div className="min-h-screen flex flex-col bg-[#071E14]">
      <GameHeader
        roomCode={gameState.roomCode}
        hukumSuit={gameState.hukumSuit}
        completedTricks={gameState.completedTricks.length}
        totalTricks={gameState.totalTricks}
        isMultiplayer={isMultiplayer}
        canStartNewGame={canStartNewGame}
        onBackHome={onBackHome}
        onOpenRules={onOpenRules}
        onToggleScoreboard={() => setMobileScoreboardOpen(true)}
        onNewGame={onNewGame}
        onFinishMockGame={onFinishMockGame}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4 sm:gap-5">
        {/* Table + Desktop Sidebar Scoreboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-9">
            <GameTable gameState={gameState} />
          </div>

          <div className="hidden lg:block lg:col-span-3">
            <ScoreBoard
              teamA={gameState.teamScores.A}
              teamB={gameState.teamScores.B}
              completedTricks={gameState.completedTricks.length}
              totalTricks={gameState.totalTricks}
            />
          </div>
        </div>

        {/* Bottom Player Hand */}
        <PlayerHand
          cards={gameState.hands[myPlayerId] ?? []}
          selectedCardId={gameState.selectedCardId}
          isMyTurn={gameState.currentTurnPlayerId === myPlayerId}
          leadSuit={leadSuit}
          moveError={gameState.moveError}
          disabled={gameState.isResolvingTrick || gameState.isGameFinished}
          onSelectCard={onSelectCard}
          onPlayCard={onPlayCard}
        />
      </main>

      {/* Mobile Scoreboard Drawer */}
      {mobileScoreboardOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Deal Scoreboard"
          className="fixed inset-0 z-50 lg:hidden flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md bg-[#092719] border-t sm:border border-[#F8F6F0]/15 rounded-t-3xl sm:rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#D4A853]">Live Deal Standing</span>
              <button
                type="button"
                onClick={() => setMobileScoreboardOpen(false)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-[#B8C7BE] hover:text-[#F8F6F0] hover:bg-[#103D27]"
                aria-label="Close scoreboard"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ScoreBoard
              teamA={gameState.teamScores.A}
              teamB={gameState.teamScores.B}
              completedTricks={gameState.completedTricks.length}
              totalTricks={gameState.totalTricks}
              className="border-0 p-0 bg-transparent"
            />
          </div>
        </div>
      )}

      {/* Game Result Screen Modal */}
      {gameState.isGameFinished && (
        <GameResultModal
          result={gameState.result}
          teamA={gameState.teamScores.A}
          teamB={gameState.teamScores.B}
          onNewGame={onNewGame}
          onReturnHome={onBackHome}
        />
      )}
    </div>
  );
};
