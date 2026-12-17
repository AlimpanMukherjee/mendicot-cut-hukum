import { PlayingCard, RoomInfo, Suit } from '../types/game';
import { createCard } from '../utils/cardUtils';

export const HERO_SHOWCASE_CARDS: PlayingCard[] = [
  createCard('spades', '10'),
  createCard('hearts', 'A'),
  createCard('diamonds', '10'),
  createCard('clubs', 'K'),
];

export function createMockRoomLobby(hostName: string, code: string): RoomInfo {
  const cleanHost = hostName.trim() || 'Player 1';
  return {
    code,
    hostName: cleanHost,
    createdAt: 'Just now',
    players: [
      { playerId: 'p1', seatNumber: 1, name: cleanHost, team: 'A', isHost: true },
      { playerId: 'p2', seatNumber: 2, name: null, team: 'A' },
      { playerId: 'p3', seatNumber: 3, name: null, team: 'B' },
      { playerId: 'p4', seatNumber: 4, name: null, team: 'B' },
    ],
  };
}

export const MENDICOT_RULES: Array<{ title: string; description: string }> = [
  {
    title: 'Four Players in Two Partnerships',
    description:
      'Four players participate in two teams of two players each. Partners sit directly opposite each other across the table.',
  },
  {
    title: 'Standard 52-Card Deal',
    description:
      'A standard 52-card deck is used, and each player receives 13 cards at the start of the round.',
  },
  {
    title: 'Opening the First Trick & Direction',
    description:
      'A random dealer is chosen for each single deal. The player sitting to the dealer’s left leads the first trick, and play proceeds anticlockwise around the table.',
  },
  {
    title: 'Following the Leading Suit',
    description:
      'Players must follow the leading suit of the trick if they hold at least one card of that suit.',
  },
  {
    title: 'Cutting When Void',
    description:
      'If a player cannot follow the leading suit, they may play any card from their hand.',
  },
  {
    title: 'Establishing Hukum (Trump)',
    description:
      'The first cut establishes Hukum if Hukum has not already been established. Once established, Hukum remains unchanged for the entire game, and subsequent cuts do not change it.',
  },
  {
    title: 'Winning Tricks & Leading Next',
    description:
      'Trump (Hukum) cards beat cards of non-trump suits. The player who wins a trick leads the next trick.',
  },
  {
    title: 'Capturing 10s & Winning the Deal',
    description:
      'Each game is a single 13-trick deal. Capturing 3 or 4 tens wins the deal. If each team captures 2 tens, the team with 7 or more tricks wins. Capturing all 4 tens is a Mendikot (Coat), and winning all 4 tens plus all 13 tricks is a Whitewash.',
  },
];

export const ALL_SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
