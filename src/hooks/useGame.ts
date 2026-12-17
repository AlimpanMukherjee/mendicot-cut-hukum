import { useCallback, useEffect, useState } from 'react';
import { GameState } from '../types/game';
import { createNewDealtGameState } from '../utils/deckUtils';
import {
  calculateDealResult,
  chooseSimulatedValidCard,
  executeCardPlay,
  resolveCompletedTrick,
} from '../utils/trickEngine';

export function useGame(initialPlayerName = 'You', initialRoomCode = 'MK-7429') {
  const [gameState, setGameState] = useState<GameState>(() =>
    createNewDealtGameState(initialPlayerName, initialRoomCode)
  );

  const startNewGame = useCallback((playerName?: string, roomCode?: string) => {
    setGameState((prev) =>
      createNewDealtGameState(
        playerName || prev.players[0]?.name || 'You',
        roomCode || prev.roomCode
      )
    );
  }, []);

  const selectCard = useCallback((cardId: string) => {
    setGameState((prev) => {
      if (prev.isResolvingTrick || prev.isGameFinished || prev.currentTurnPlayerId !== 'p1') {
        return prev;
      }
      return {
        ...prev,
        selectedCardId: prev.selectedCardId === cardId ? null : cardId,
        moveError: null,
      };
    });
  }, []);

  const playSelectedCard = useCallback(() => {
    setGameState((prev) => {
      if (!prev.selectedCardId) {
        return {
          ...prev,
          moveError: 'Select a card from your hand before playing.',
        };
      }

      const execution = executeCardPlay(prev, 'p1', prev.selectedCardId);
      if (!execution.valid) {
        return {
          ...prev,
          moveError: execution.error,
        };
      }

      return execution.nextState;
    });
  }, []);

  // Automated turns for the 3 simulated seats (p2, p3, p4) using the unified rule engine
  useEffect(() => {
    if (
      gameState.isGameFinished ||
      gameState.isResolvingTrick ||
      gameState.currentTurnPlayerId === 'p1' ||
      gameState.currentTrick.length >= 4
    ) {
      return;
    }

    const activePlayerId = gameState.currentTurnPlayerId;
    const timerId = window.setTimeout(() => {
      setGameState((prev) => {
        if (
          prev.isGameFinished ||
          prev.isResolvingTrick ||
          prev.currentTurnPlayerId !== activePlayerId
        ) {
          return prev;
        }

        const activeHand = prev.hands[activePlayerId] ?? [];
        const chosenCard = chooseSimulatedValidCard(
          activeHand,
          prev.currentTrick,
          prev.hukumSuit
        );
        if (!chosenCard) return prev;

        const execution = executeCardPlay(prev, activePlayerId, chosenCard.id);
        if (!execution.valid) {
          return {
            ...prev,
            moveError: execution.error,
          };
        }

        return {
          ...execution.nextState,
          selectedCardId: prev.selectedCardId,
        };
      });
    }, 620);

    return () => window.clearTimeout(timerId);
  }, [
    gameState.currentTurnPlayerId,
    gameState.isResolvingTrick,
    gameState.isGameFinished,
    gameState.currentTrick.length,
  ]);

  // Resolve completed 4-card trick immutably
  useEffect(() => {
    if (!gameState.isResolvingTrick || gameState.currentTrick.length < 4) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setGameState((prev) => {
        if (!prev.isResolvingTrick || prev.currentTrick.length < 4) return prev;
        try {
          return resolveCompletedTrick(prev);
        } catch (err) {
          return {
            ...prev,
            isResolvingTrick: false,
            moveError:
              err instanceof Error ? err.message : 'Unable to resolve trick safely.',
          };
        }
      });
    }, 850);

    return () => window.clearTimeout(timerId);
  }, [gameState.isResolvingTrick, gameState.currentTrick.length]);

  // Clear transient Hukum announcement banner after 3.2 seconds
  useEffect(() => {
    if (!gameState.hukumAnnouncement) return;
    const timerId = window.setTimeout(() => {
      setGameState((prev) => ({
        ...prev,
        hukumAnnouncement: null,
        hukumEstablishedBy: null,
      }));
    }, 3200);
    return () => window.clearTimeout(timerId);
  }, [gameState.hukumAnnouncement]);

  const openMockResult = useCallback(() => {
    setGameState((prev) => {
      const isComplete = prev.completedTricks.length >= prev.totalTricks;
      const teamATens = prev.teamScores.A.tensCaptured.length;
      const teamBTens = prev.teamScores.B.tensCaptured.length;
      const dealResult = calculateDealResult(
        teamATens,
        teamBTens,
        prev.teamScores.A.tricksWon,
        prev.teamScores.B.tricksWon,
        isComplete
      );

      return {
        ...prev,
        isResolvingTrick: false,
        isGameFinished: true,
        result: {
          ...prev.result,
          winningTeam: dealResult.winningTeam,
          winningTeamLabel: `Team ${dealResult.winningTeam}`,
          teamATricks: prev.teamScores.A.tricksWon,
          teamBTricks: prev.teamScores.B.tricksWon,
          teamATens,
          teamBTens,
          outcomeType: dealResult.outcomeType,
          resultSummary: dealResult.resultSummary,
          hukumSuit: prev.hukumSuit,
          abandoned: !isComplete,
        },
      };
    });
  }, []);

  return {
    gameState,
    selectCard,
    playSelectedCard,
    startNewGame,
    openMockResult,
  };
}
