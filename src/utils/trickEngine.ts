import {
  CompletedTrick,
  DealOutcomeType,
  GameState,
  PlayingCard,
  Suit,
  TeamId,
  TenDistributionItem,
  TrickPlay,
} from '../types/game';
import { RANK_ORDER, SUIT_META } from './cardUtils';
import { getNextAnticlockwisePlayerId } from './deckUtils';

export type MoveValidationResult =
  | { valid: true; card: PlayingCard }
  | { valid: false; reason: string };

export interface CardPlayExecutionResult {
  valid: boolean;
  nextState: GameState;
  error: string | null;
}

/**
 * Returns the leading suit of the current trick, or null if the trick has no cards yet.
 */
export function getLeadingSuit(currentTrick: readonly TrickPlay[]): Suit | null {
  return currentTrick[0]?.card.suit ?? null;
}

/**
 * Returns all legal cards from a player's hand given the current trick state.
 * - If leading the trick, every card in hand is legal.
 * - If following, cards matching the leading suit are required when held.
 * - If void in the leading suit, every card in hand is legal.
 */
export function getPlayableCards(
  hand: readonly PlayingCard[],
  currentTrick: readonly TrickPlay[]
): PlayingCard[] {
  const leadSuit = getLeadingSuit(currentTrick);
  if (!leadSuit) {
    return [...hand];
  }

  const matchingSuitCards = hand.filter((card) => card.suit === leadSuit);
  return matchingSuitCards.length > 0 ? matchingSuitCards : [...hand];
}

/**
 * Validates whether `playerId` may legally play `cardId` in the given `gameState`.
 * Shared identically by both human and simulated players.
 */
export function validateCardMove(
  gameState: GameState,
  playerId: string,
  cardId: string
): MoveValidationResult {
  if (gameState.isGameFinished || gameState.gameStatus === 'FINISHED') {
    return {
      valid: false,
      reason: 'This round is complete. Start a new game to play again.',
    };
  }

  if (gameState.isResolvingTrick) {
    return {
      valid: false,
      reason: 'Please wait until the current four-card trick finishes resolving.',
    };
  }

  if (gameState.currentTrick.length >= 4) {
    return {
      valid: false,
      reason: 'The current trick already has four cards.',
    };
  }

  if (gameState.currentTurnPlayerId !== playerId) {
    return {
      valid: false,
      reason: 'It is not your turn to play a card.',
    };
  }

  if (gameState.currentTrick.some((play) => play.playerId === playerId)) {
    return {
      valid: false,
      reason: 'You have already played a card in this trick.',
    };
  }

  const hand = gameState.hands[playerId] ?? [];
  const card = hand.find((c) => c.id === cardId);
  if (!card) {
    return {
      valid: false,
      reason: 'That card is not available in your hand.',
    };
  }

  const leadSuit = getLeadingSuit(gameState.currentTrick);
  if (leadSuit) {
    const hasLeadSuit = hand.some((c) => c.suit === leadSuit);
    if (hasLeadSuit && card.suit !== leadSuit) {
      const leadMeta = SUIT_META[leadSuit];
      return {
        valid: false,
        reason: `You must follow the leading suit (${leadMeta.label} ${leadMeta.symbol}) because you hold a ${leadMeta.label} card.`,
      };
    }
  }

  return { valid: true, card };
}

/**
 * Executes a card move immutably if valid, enforcing follow-suit validation,
 * permanent first-cut Hukum establishment, anticlockwise turn advancement, and
 * four-card trick completion lock.
 *
 * When invalid, returns the original `gameState` reference unchanged.
 */
export function executeCardPlay(
  gameState: GameState,
  playerId: string,
  cardId: string
): CardPlayExecutionResult {
  const validation = validateCardMove(gameState, playerId, cardId);
  if (!validation.valid) {
    return {
      valid: false,
      nextState: gameState,
      error: validation.reason,
    };
  }

  const player = gameState.players.find((p) => p.id === playerId);
  if (!player) {
    const error = `Unknown player ID: ${playerId}.`;
    return {
      valid: false,
      nextState: gameState,
      error,
    };
  }

  const chosenCard = validation.card;
  const currentHand = gameState.hands[playerId] ?? [];
  const remainingHand = currentHand.filter((c) => c.id !== chosenCard.id);

  const leadSuit = getLeadingSuit(gameState.currentTrick);
  const isCut = leadSuit !== null && chosenCard.suit !== leadSuit;
  const establishesHukum = gameState.hukumSuit === null && isCut;

  const nextHukumSuit: Suit | null = establishesHukum
    ? chosenCard.suit
    : gameState.hukumSuit;
  const nextHukumAnnouncement: Suit | null = establishesHukum
    ? chosenCard.suit
    : gameState.hukumAnnouncement;
  const nextHukumEstablishedBy: string | null = establishesHukum
    ? player.name
    : gameState.hukumEstablishedBy;

  const updatedTrick: TrickPlay[] = [
    ...gameState.currentTrick,
    {
      playerId: player.id,
      seatPosition: player.position,
      card: chosenCard,
    },
  ];

  const trickComplete = updatedTrick.length === 4;

  const nextState: GameState = {
    ...gameState,
    gameStatus: 'IN_PROGRESS',
    hands: {
      ...gameState.hands,
      [playerId]: remainingHand,
    },
    selectedCardId: null,
    moveError: null,
    currentTrick: updatedTrick,
    hukumSuit: nextHukumSuit,
    hukumAnnouncement: nextHukumAnnouncement,
    hukumEstablishedBy: nextHukumEstablishedBy,
    currentTurnPlayerId: trickComplete
      ? playerId
      : getNextAnticlockwisePlayerId(playerId),
    isResolvingTrick: trickComplete,
    players: gameState.players.map((p) =>
      p.id === playerId ? { ...p, cardsRemaining: remainingHand.length } : p
    ),
  };

  return {
    valid: true,
    nextState,
    error: null,
  };
}

/**
 * Selects a legal card for a simulated player using the exact same follow-suit
 * rules (`getPlayableCards`) as the human player.
 */
export function chooseSimulatedValidCard(
  hand: readonly PlayingCard[],
  currentTrick: readonly TrickPlay[],
  hukumSuit: Suit | null
): PlayingCard | null {
  const playable = getPlayableCards(hand, currentTrick);
  if (playable.length === 0) return null;

  // If leading or following suit, pick a card deterministically/cleanly from legal moves
  const leadSuit = getLeadingSuit(currentTrick);
  if (!leadSuit) {
    // Lead highest card or first available
    const sorted = [...playable].sort(
      (a, b) => RANK_ORDER[b.rank] - RANK_ORDER[a.rank]
    );
    return sorted[0];
  }

  // If void in leadSuit and Hukum is already established, prefer cutting with lowest Hukum if available
  const isVoid = playable.every((c) => c.suit !== leadSuit);
  if (isVoid && hukumSuit) {
    const hukumCards = playable
      .filter((c) => c.suit === hukumSuit)
      .sort((a, b) => RANK_ORDER[a.rank] - RANK_ORDER[b.rank]);
    if (hukumCards.length > 0) {
      return hukumCards[0];
    }
  }

  // Otherwise play lowest legal card to conserve high cards
  const sortedAsc = [...playable].sort(
    (a, b) => RANK_ORDER[a.rank] - RANK_ORDER[b.rank]
  );
  return sortedAsc[0];
}

/**
 * Calculates the winning play of a completed four-card trick:
 * 1. A Hukum card beats every non-Hukum card.
 * 2. If multiple Hukum cards are played, the highest Hukum rank wins.
 * 3. If no Hukum card is played, the highest rank of the leading suit wins.
 */
export function determineTrickWinner(
  plays: readonly TrickPlay[],
  hukumSuit: Suit | null
): TrickPlay {
  if (plays.length !== 4) {
    throw new Error(`Cannot determine trick winner with ${plays.length} cards; expected 4.`);
  }

  const uniquePlayers = new Set(plays.map((p) => p.playerId));
  if (uniquePlayers.size !== 4) {
    throw new Error('Invalid trick: duplicate player detected within a single trick.');
  }

  const leadSuit = plays[0].card.suit;
  let winningPlay = plays[0];

  for (let i = 1; i < plays.length; i += 1) {
    const candidate = plays[i];
    const candidateIsHukum = hukumSuit !== null && candidate.card.suit === hukumSuit;
    const winnerIsHukum = hukumSuit !== null && winningPlay.card.suit === hukumSuit;

    if (candidateIsHukum && !winnerIsHukum) {
      winningPlay = candidate;
    } else if (candidateIsHukum && winnerIsHukum) {
      if (RANK_ORDER[candidate.card.rank] > RANK_ORDER[winningPlay.card.rank]) {
        winningPlay = candidate;
      }
    } else if (!winnerIsHukum && candidate.card.suit === leadSuit) {
      if (RANK_ORDER[candidate.card.rank] > RANK_ORDER[winningPlay.card.rank]) {
        winningPlay = candidate;
      }
    }
  }

  return winningPlay;
}

/**
 * Determines the deal winner and outcome type using Mendicot's 4-ten scoring rule:
 * - 3 or 4 tens captured wins the deal.
 * - On a 2–2 ten split, the team with 7 or more tricks wins.
 * - Capturing all 4 tens is a Mendikot (Coat); capturing all 4 tens and all 13 tricks is a Whitewash.
 */
export function calculateDealResult(
  teamATens: number,
  teamBTens: number,
  teamATricks: number,
  teamBTricks: number,
  isDealComplete: boolean
): {
  winningTeam: TeamId;
  outcomeType: DealOutcomeType;
  resultSummary: string;
} {
  let winningTeam: TeamId;
  let resultSummary: string;

  if (teamATens !== teamBTens) {
    winningTeam = teamATens > teamBTens ? 'A' : 'B';
    const winningTens = winningTeam === 'A' ? teamATens : teamBTens;
    resultSummary = `Won by capturing ${winningTens} of 4 tens`;
  } else {
    winningTeam = teamATricks >= teamBTricks ? 'A' : 'B';
    const winningTricks = winningTeam === 'A' ? teamATricks : teamBTricks;
    const losingTricks = winningTeam === 'A' ? teamBTricks : teamATricks;
    resultSummary = `Tens split ${teamATens}–${teamBTens}; decided by tricks (${winningTricks}–${losingTricks})`;
  }

  const winningTens = winningTeam === 'A' ? teamATens : teamBTens;
  const winningTricks = winningTeam === 'A' ? teamATricks : teamBTricks;

  if (isDealComplete && winningTens === 4 && winningTricks === 13) {
    return {
      winningTeam,
      outcomeType: 'WHITEWASH',
      resultSummary: 'Whitewash (52-Card Mendikot) — Captured all 4 tens and all 13 tricks',
    };
  }

  if (isDealComplete && winningTens === 4) {
    return {
      winningTeam,
      outcomeType: 'MENDIKOT',
      resultSummary: 'Mendikot (Coat) — Captured all 4 tens',
    };
  }

  return {
    winningTeam,
    outcomeType: 'STANDARD',
    resultSummary,
  };
}

/**
 * Resolves a completed four-card trick immutably:
 * - Determines trick winner
 * - Moves the 4 cards into completedTricks
 * - Updates team trick counts & captured 10s
 * - Assigns the trick winner to lead the next trick
 * - Ends the game after all 13 tricks are completed
 */
export function resolveCompletedTrick(gameState: GameState): GameState {
  if (!gameState.isResolvingTrick || gameState.currentTrick.length !== 4) {
    return gameState;
  }

  const winningPlay = determineTrickWinner(gameState.currentTrick, gameState.hukumSuit);
  const winningPlayer = gameState.players.find((p) => p.id === winningPlay.playerId);
  if (!winningPlayer) {
    throw new Error(`Winning player ${winningPlay.playerId} not found in game state.`);
  }

  const winningTeam = winningPlayer.team;
  const tensInTrick = gameState.currentTrick
    .map((t) => t.card)
    .filter((card) => card.rank === '10');

  const updatedScores = {
    A: {
      ...gameState.teamScores.A,
      tricksWon:
        winningTeam === 'A'
          ? gameState.teamScores.A.tricksWon + 1
          : gameState.teamScores.A.tricksWon,
      tensCaptured:
        winningTeam === 'A'
          ? [...gameState.teamScores.A.tensCaptured, ...tensInTrick]
          : gameState.teamScores.A.tensCaptured,
    },
    B: {
      ...gameState.teamScores.B,
      tricksWon:
        winningTeam === 'B'
          ? gameState.teamScores.B.tricksWon + 1
          : gameState.teamScores.B.tricksWon,
      tensCaptured:
        winningTeam === 'B'
          ? [...gameState.teamScores.B.tensCaptured, ...tensInTrick]
          : gameState.teamScores.B.tensCaptured,
    },
  };

  const completedEntry: CompletedTrick = {
    trickNumber: gameState.completedTricks.length + 1,
    plays: [...gameState.currentTrick],
    winnerPlayerId: winningPlayer.id,
    winnerPlayerName: winningPlayer.name,
    winningTeam,
  };

  const nextCompletedTricks = [...gameState.completedTricks, completedEntry];
  const finished = nextCompletedTricks.length >= gameState.totalTricks;

  const updatedTensDistribution: TenDistributionItem[] = gameState.result.tensDistribution.map(
    (item) => {
      const capturedNow = tensInTrick.some((t) => t.id === item.card.id);
      if (!capturedNow) return item;
      return {
        ...item,
        capturedBy: winningTeam,
        capturedByPlayer: winningPlayer.name,
      };
    }
  );

  const teamATens = updatedScores.A.tensCaptured.length;
  const teamBTens = updatedScores.B.tensCaptured.length;
  const dealResult = calculateDealResult(
    teamATens,
    teamBTens,
    updatedScores.A.tricksWon,
    updatedScores.B.tricksWon,
    finished
  );

  return {
    ...gameState,
    gameStatus: finished ? 'FINISHED' : 'IN_PROGRESS',
    completedTricks: nextCompletedTricks,
    teamScores: updatedScores,
    currentTrick: [],
    currentTurnPlayerId: winningPlayer.id,
    lastTrickWinner: {
      playerName: winningPlayer.name,
      team: winningTeam,
    },
    moveError: null,
    isResolvingTrick: false,
    isGameFinished: finished,
    result: {
      ...gameState.result,
      winningTeam: dealResult.winningTeam,
      winningTeamLabel: `Team ${dealResult.winningTeam}`,
      teamATricks: updatedScores.A.tricksWon,
      teamBTricks: updatedScores.B.tricksWon,
      teamATens,
      teamBTens,
      outcomeType: dealResult.outcomeType,
      resultSummary: dealResult.resultSummary,
      hukumSuit: gameState.hukumSuit,
      tensDistribution: updatedTensDistribution,
    },
  };
}
