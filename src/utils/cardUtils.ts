import { PlayingCard, Rank, Suit } from '../types/game';

export interface SuitMeta {
  suit: Suit;
  label: string;
  symbol: string;
  colorClass: string;
  accentBgClass: string;
}

export const SUIT_META: Record<Suit, SuitMeta> = {
  spades: {
    suit: 'spades',
    label: 'Spades',
    symbol: '♠',
    colorClass: 'text-slate-900',
    accentBgClass: 'bg-slate-900',
  },
  hearts: {
    suit: 'hearts',
    label: 'Hearts',
    symbol: '♥',
    colorClass: 'text-[#C81E1E]',
    accentBgClass: 'bg-[#C81E1E]',
  },
  diamonds: {
    suit: 'diamonds',
    label: 'Diamonds',
    symbol: '♦',
    colorClass: 'text-[#C81E1E]',
    accentBgClass: 'bg-[#C81E1E]',
  },
  clubs: {
    suit: 'clubs',
    label: 'Clubs',
    symbol: '♣',
    colorClass: 'text-slate-900',
    accentBgClass: 'bg-slate-900',
  },
};

export const RANK_ORDER: Record<Rank, number> = {
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
};

export const SUIT_SORT_ORDER: Record<Suit, number> = {
  spades: 0,
  hearts: 1,
  clubs: 2,
  diamonds: 3,
};

export function createCard(suit: Suit, rank: Rank): PlayingCard {
  return {
    id: `${rank}-${suit}`,
    suit,
    rank,
  };
}

export function sortHandBySuitAndRank(cards: PlayingCard[]): PlayingCard[] {
  return [...cards].sort((a, b) => {
    const suitDiff = SUIT_SORT_ORDER[a.suit] - SUIT_SORT_ORDER[b.suit];
    if (suitDiff !== 0) return suitDiff;
    return RANK_ORDER[b.rank] - RANK_ORDER[a.rank];
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function generateMockRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MK-${suffix}`;
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}
