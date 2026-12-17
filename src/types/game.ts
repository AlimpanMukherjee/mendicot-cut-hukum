export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type Rank =
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'
  | 'A';

export interface PlayingCard {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type TeamId = 'A' | 'B';

export type SeatPosition = 'bottom' | 'top' | 'left' | 'right';

export type PlayerId = 'p1' | 'p2' | 'p3' | 'p4';

export interface Player {
  id: string;
  name: string;
  seatNumber: 1 | 2 | 3 | 4;
  position: SeatPosition;
  team: TeamId;
  isDealer: boolean;
  isCurrentUser?: boolean;
  isBot?: boolean;
  isConnected?: boolean;
  cardsRemaining: number;
}

export interface TrickPlay {
  playerId: string;
  seatPosition: SeatPosition;
  card: PlayingCard;
}

export interface TeamScore {
  team: TeamId;
  name: string;
  playerNames: [string, string];
  tricksWon: number;
  tensCaptured: PlayingCard[];
}

export interface RoomInfo {
  code: string;
  hostName: string;
  createdAt: string;
  players: Array<{
    playerId: PlayerId;
    seatNumber: 1 | 2 | 3 | 4;
    name: string | null;
    team: TeamId;
    isHost?: boolean;
    isConnected?: boolean;
    isSelf?: boolean;
  }>;
}

export type RoomPhase = 'LOBBY' | 'PLAYING';

export interface ClientRoomSnapshot {
  roomCode: string;
  phase: RoomPhase;
  myPlayerId: PlayerId;
  isHost: boolean;
  lobby: RoomInfo;
  gameState: GameState | null;
}

export interface RoomJoinResponse {
  roomCode: string;
  playerId: PlayerId;
  playerToken: string;
  snapshot: ClientRoomSnapshot;
}

export type AppRoute = 'home' | 'create-room' | 'join-room' | 'game' | 'rules';

export interface TenDistributionItem {
  card: PlayingCard;
  capturedBy: TeamId | null;
  capturedByPlayer: string | null;
}

export type DealOutcomeType = 'STANDARD' | 'MENDIKOT' | 'WHITEWASH';

export interface MockGameResult {
  winningTeam: TeamId;
  winningTeamLabel: string;
  teamATricks: number;
  teamBTricks: number;
  teamATens: number;
  teamBTens: number;
  outcomeType: DealOutcomeType;
  resultSummary: string;
  tensDistribution: TenDistributionItem[];
  hukumSuit: Suit | null;
  abandoned?: boolean;
}

export interface CompletedTrick {
  trickNumber: number;
  plays: TrickPlay[];
  winnerPlayerId: string;
  winnerPlayerName: string;
  winningTeam: TeamId;
}

export type GameStatus = 'DEALT' | 'IN_PROGRESS' | 'FINISHED';

export interface GameState {
  roomCode: string;
  gameStatus: GameStatus;
  deck: PlayingCard[];
  hands: Record<string, PlayingCard[]>;
  players: Player[];
  dealerId: string;
  firstLeadPlayerId: string;
  currentTurnPlayerId: string;
  hukumSuit: Suit | null;
  hukumAnnouncement: Suit | null;
  hukumEstablishedBy: string | null;
  completedTricks: CompletedTrick[];
  totalTricks: number;
  currentTrick: TrickPlay[];
  selectedCardId: string | null;
  moveError: string | null;
  teamScores: {
    A: TeamScore;
    B: TeamScore;
  };
  lastTrickWinner: {
    playerName: string;
    team: TeamId;
  } | null;
  isResolvingTrick: boolean;
  isGameFinished: boolean;
  result: MockGameResult;
}
