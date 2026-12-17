import { GameState, Player, PlayerId, PlayingCard, Rank, SeatPosition, Suit } from '../types/game';
import { createCard, sortHandBySuitAndRank } from './cardUtils';

export const STANDARD_SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const STANDARD_RANKS: readonly Rank[] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
  'A',
];

/**
 * Clockwise seating order around the table when facing inward:
 * Bottom (p1) -> Left (p3) -> Top (p2) -> Right (p4) -> Bottom (p1).
 * Used to locate the player immediately to the dealer's left.
 */
export const CLOCKWISE_PLAYER_ORDER: readonly string[] = ['p1', 'p3', 'p2', 'p4'];

/**
 * Anticlockwise play direction around the table when viewed from above:
 * Bottom (p1) -> Right (p4) -> Top (p2) -> Left (p3) -> Bottom (p1).
 */
export const ANTICLOCKWISE_PLAYER_ORDER: readonly string[] = ['p1', 'p4', 'p2', 'p3'];

export interface DealValidationResult {
  valid: boolean;
  totalCards: number;
  uniqueCardIds: number;
  handCounts: Record<string, number>;
  errors: string[];
}

/**
 * Generates a standard 52-card deck with 4 suits and 13 ranks.
 * Each card receives a deterministic unique ID (`${rank}-${suit}`).
 */
export function createStandardDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const suit of STANDARD_SUITS) {
    for (const rank of STANDARD_RANKS) {
      deck.push(createCard(suit, rank));
    }
  }
  return deck;
}

/**
 * Shuffles an array using an unbiased Fisher-Yates algorithm and returns a new array.
 */
export function shuffleDeck<T>(cards: readonly T[]): T[] {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  return shuffled;
}

/**
 * Selects a random dealer index (0..3) and determines the first player to their left.
 */
export function pickRandomDealerAndFirstLead(): {
  dealerId: string;
  firstLeadPlayerId: string;
} {
  const dealerIdx = Math.floor(Math.random() * ANTICLOCKWISE_PLAYER_ORDER.length);
  const dealerId = ANTICLOCKWISE_PLAYER_ORDER[dealerIdx];
  const firstLeadPlayerId = getPlayerToDealersLeft(dealerId);
  return { dealerId, firstLeadPlayerId };
}

/**
 * Returns the player ID sitting immediately to the dealer's left when facing inward.
 */
export function getPlayerToDealersLeft(playerId: string): string {
  const idx = CLOCKWISE_PLAYER_ORDER.indexOf(playerId);
  if (idx === -1) return CLOCKWISE_PLAYER_ORDER[0];
  return CLOCKWISE_PLAYER_ORDER[(idx + 1) % CLOCKWISE_PLAYER_ORDER.length];
}

/**
 * Returns the next player ID in anticlockwise play direction.
 */
export function getNextAnticlockwisePlayerId(playerId: string): string {
  const idx = ANTICLOCKWISE_PLAYER_ORDER.indexOf(playerId);
  if (idx === -1) return ANTICLOCKWISE_PLAYER_ORDER[0];
  return ANTICLOCKWISE_PLAYER_ORDER[(idx + 1) % ANTICLOCKWISE_PLAYER_ORDER.length];
}

/**
 * Deals a shuffled 52-card deck evenly (13 cards each) to the four players,
 * starting with the player to the dealer's left and proceeding anticlockwise,
 * then sorts each hand by suit and rank.
 */
export function dealHands(
  shuffledDeck: readonly PlayingCard[],
  dealerId: string
): Record<string, PlayingCard[]> {
  if (shuffledDeck.length !== 52) {
    throw new Error(`Expected 52 cards in deck before dealing, received ${shuffledDeck.length}.`);
  }

  const rawHands: Record<string, PlayingCard[]> = {
    p1: [],
    p2: [],
    p3: [],
    p4: [],
  };

  const firstIdx = ANTICLOCKWISE_PLAYER_ORDER.indexOf(getPlayerToDealersLeft(dealerId));

  for (let i = 0; i < shuffledDeck.length; i += 1) {
    const targetPlayerId =
      ANTICLOCKWISE_PLAYER_ORDER[(firstIdx + i) % ANTICLOCKWISE_PLAYER_ORDER.length];
    rawHands[targetPlayerId].push(shuffledDeck[i]);
  }

  return {
    p1: sortHandBySuitAndRank(rawHands.p1),
    p2: sortHandBySuitAndRank(rawHands.p2),
    p3: sortHandBySuitAndRank(rawHands.p3),
    p4: sortHandBySuitAndRank(rawHands.p4),
  };
}

/**
 * Validates that all 52 standard cards are accounted for, each player has exactly 13 cards,
 * all card IDs are unique, and no card appears in more than one hand.
 */
export function validateDealtHands(
  hands: Record<string, PlayingCard[]>,
  expectedPlayerIds: readonly string[] = CLOCKWISE_PLAYER_ORDER
): DealValidationResult {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const handCounts: Record<string, number> = {};
  let totalCards = 0;

  for (const playerId of expectedPlayerIds) {
    const hand = hands[playerId] ?? [];
    handCounts[playerId] = hand.length;
    totalCards += hand.length;

    if (hand.length !== 13) {
      errors.push(`Player ${playerId} has ${hand.length} cards instead of 13.`);
    }

    for (const card of hand) {
      if (seenIds.has(card.id)) {
        errors.push(`Duplicate card detected across hands: ${card.id}.`);
      }
      seenIds.add(card.id);
    }
  }

  if (totalCards !== 52) {
    errors.push(`Total dealt cards is ${totalCards} instead of 52.`);
  }

  if (seenIds.size !== 52) {
    errors.push(`Unique card ID count is ${seenIds.size} instead of 52.`);
  }

  // Ensure every standard 52-card ID exists
  const standardDeck = createStandardDeck();
  for (const stdCard of standardDeck) {
    if (!seenIds.has(stdCard.id)) {
      errors.push(`Missing standard card from deal: ${stdCard.id}.`);
    }
  }

  return {
    valid: errors.length === 0,
    totalCards,
    uniqueCardIds: seenIds.size,
    handCounts,
    errors,
  };
}

/**
 * Returns the relative screen SeatPosition of `targetPlayerId` from `viewerPlayerId`'s
 * perspective, keeping the viewer at `bottom`, partner at `top`, and preserving
 * anticlockwise play order (`bottom -> right -> top -> left`).
 */
export function getSeatPositionForViewer(
  targetPlayerId: string,
  viewerPlayerId = 'p1'
): SeatPosition {
  const viewerIdx = ANTICLOCKWISE_PLAYER_ORDER.indexOf(viewerPlayerId);
  const targetIdx = ANTICLOCKWISE_PLAYER_ORDER.indexOf(targetPlayerId);
  if (viewerIdx === -1 || targetIdx === -1) {
    return 'bottom';
  }
  const offset =
    (targetIdx - viewerIdx + ANTICLOCKWISE_PLAYER_ORDER.length) %
    ANTICLOCKWISE_PLAYER_ORDER.length;
  const positions: SeatPosition[] = ['bottom', 'right', 'top', 'left'];
  return positions[offset];
}

/**
 * Creates the four seated players with partnerships opposite each other:
 * Team A: Player 1 (p1) & Player 2 (p2)
 * Team B: Player 3 (p3) & Player 4 (p4)
 */
export function createSeatedPlayers(
  playerOneName: string,
  dealerId: string,
  customNames?: Partial<Record<PlayerId, string>>,
  allHuman = false
): Player[] {
  const names: Record<PlayerId, string> = {
    p1: customNames?.p1?.trim() || playerOneName.trim() || 'You',
    p2: customNames?.p2?.trim() || 'Aarav',
    p3: customNames?.p3?.trim() || 'Meera',
    p4: customNames?.p4?.trim() || 'Rohan',
  };

  return [
    {
      id: 'p1',
      name: names.p1,
      seatNumber: 1,
      position: 'bottom',
      team: 'A',
      isDealer: dealerId === 'p1',
      isCurrentUser: !allHuman,
      isBot: !allHuman ? false : undefined,
      cardsRemaining: 13,
    },
    {
      id: 'p2',
      name: names.p2,
      seatNumber: 2,
      position: 'top',
      team: 'A',
      isDealer: dealerId === 'p2',
      isBot: !allHuman,
      cardsRemaining: 13,
    },
    {
      id: 'p3',
      name: names.p3,
      seatNumber: 3,
      position: 'left',
      team: 'B',
      isDealer: dealerId === 'p3',
      isBot: !allHuman,
      cardsRemaining: 13,
    },
    {
      id: 'p4',
      name: names.p4,
      seatNumber: 4,
      position: 'right',
      team: 'B',
      isDealer: dealerId === 'p4',
      isBot: !allHuman,
      cardsRemaining: 13,
    },
  ];
}

/**
 * Generates a freshly shuffled 52-card deck, assigns a random dealer,
 * deals 13 sorted cards to each of the 4 players, validates the deal,
 * and initializes the complete GameState.
 */
export function createNewDealtGameState(
  playerOneName = 'You',
  roomCode = 'MK-7429',
  customNames?: Partial<Record<PlayerId, string>>,
  allHuman = false
): GameState {
  const standardDeck = createStandardDeck();
  const shuffledDeck = shuffleDeck(standardDeck);
  const { dealerId, firstLeadPlayerId } = pickRandomDealerAndFirstLead();
  const hands = dealHands(shuffledDeck, dealerId);

  const validation = validateDealtHands(hands);
  if (!validation.valid) {
    throw new Error(`Invalid card deal: ${validation.errors.join(' ')}`);
  }

  const players = createSeatedPlayers(playerOneName, dealerId, customNames, allHuman);
  const p1Name = players[0].name;

  return {
    roomCode,
    gameStatus: 'DEALT',
    deck: shuffledDeck,
    hands,
    players,
    dealerId,
    firstLeadPlayerId,
    currentTurnPlayerId: firstLeadPlayerId,
    hukumSuit: null,
    hukumAnnouncement: null,
    hukumEstablishedBy: null,
    completedTricks: [],
    totalTricks: 13,
    currentTrick: [],
    selectedCardId: null,
    moveError: null,
    teamScores: {
      A: {
        team: 'A',
        name: 'Team A',
        playerNames: [p1Name, players[1].name],
        tricksWon: 0,
        tensCaptured: [],
      },
      B: {
        team: 'B',
        name: 'Team B',
        playerNames: [players[2].name, players[3].name],
        tricksWon: 0,
        tensCaptured: [],
      },
    },
    lastTrickWinner: null,
    isResolvingTrick: false,
    isGameFinished: false,
    result: {
      winningTeam: 'A',
      winningTeamLabel: 'Team A',
      teamATricks: 0,
      teamBTricks: 0,
      teamATens: 0,
      teamBTens: 0,
      outcomeType: 'STANDARD',
      resultSummary: '',
      hukumSuit: null,
      tensDistribution: [
        {
          card: createCard('spades', '10'),
          capturedBy: null,
          capturedByPlayer: null,
        },
        {
          card: createCard('hearts', '10'),
          capturedBy: null,
          capturedByPlayer: null,
        },
        {
          card: createCard('diamonds', '10'),
          capturedBy: null,
          capturedByPlayer: null,
        },
        {
          card: createCard('clubs', '10'),
          capturedBy: null,
          capturedByPlayer: null,
        },
      ],
    },
  };
}
