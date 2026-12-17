import crypto from 'node:crypto';
import type { Response } from 'express';
import type {
  ClientRoomSnapshot,
  GameState,
  PlayerId,
  RoomInfo,
  RoomJoinResponse,
  RoomPhase,
  TeamId,
} from '../src/types/game';
import {
  createNewDealtGameState,
  getSeatPositionForViewer,
} from '../src/utils/deckUtils';
import {
  executeCardPlay,
  resolveCompletedTrick,
} from '../src/utils/trickEngine';

interface SeatDefinition {
  playerId: PlayerId;
  seatNumber: 1 | 2 | 3 | 4;
  team: TeamId;
}

const SEAT_DEFINITIONS: readonly SeatDefinition[] = [
  { playerId: 'p1', seatNumber: 1, team: 'A' },
  { playerId: 'p2', seatNumber: 2, team: 'A' },
  { playerId: 'p3', seatNumber: 3, team: 'B' },
  { playerId: 'p4', seatNumber: 4, team: 'B' },
];

interface RoomSeatOccupant {
  playerId: PlayerId;
  name: string;
  token: string;
  isConnected: boolean;
  sseClients: Set<Response>;
}

interface RoomRecord {
  code: string;
  hostPlayerId: PlayerId;
  createdAt: string;
  lastActivityMs: number;
  phase: RoomPhase;
  seats: Partial<Record<PlayerId, RoomSeatOccupant>>;
  gameState: GameState | null;
  resolveTimer: ReturnType<typeof setTimeout> | null;
  hukumBannerTimer: ReturnType<typeof setTimeout> | null;
}

export class RoomError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

const ROOM_TTL_MS = 6 * 60 * 60 * 1000;

export class RoomManager {
  private readonly rooms = new Map<string, RoomRecord>();

  private normalizeCode(code: string): string {
    return code.trim().toUpperCase();
  }

  private normalizeName(name: string): string {
    const clean = name.trim().slice(0, 24);
    if (!clean) {
      throw new RoomError(400, 'Please enter a valid player name.');
    }
    return clean;
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const digits = Math.floor(1000 + Math.random() * 9000);
      const candidate = `MK-${digits}`;
      if (!this.rooms.has(candidate)) {
        return candidate;
      }
    }
    return `MK-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  }

  private getRoomOrThrow(code: string): RoomRecord {
    const normalized = this.normalizeCode(code);
    const room = this.rooms.get(normalized);
    if (!room) {
      throw new RoomError(404, `Room "${normalized}" was not found.`);
    }
    room.lastActivityMs = Date.now();
    return room;
  }

  private authenticateSeat(room: RoomRecord, playerToken: string): RoomSeatOccupant {
    const token = playerToken.trim();
    if (!token) {
      throw new RoomError(401, 'Missing player session token.');
    }

    for (const def of SEAT_DEFINITIONS) {
      const occupant = room.seats[def.playerId];
      if (occupant && occupant.token === token) {
        return occupant;
      }
    }

    throw new RoomError(401, 'Your session is invalid or no longer in this room.');
  }

  private clearRoomTimers(room: RoomRecord): void {
    if (room.resolveTimer) {
      clearTimeout(room.resolveTimer);
      room.resolveTimer = null;
    }
    if (room.hukumBannerTimer) {
      clearTimeout(room.hukumBannerTimer);
      room.hukumBannerTimer = null;
    }
  }

  private buildLobbyInfo(room: RoomRecord, viewerPlayerId: PlayerId): RoomInfo {
    const hostName = room.seats[room.hostPlayerId]?.name ?? 'Host';
    return {
      code: room.code,
      hostName,
      createdAt: room.createdAt,
      players: SEAT_DEFINITIONS.map((def) => {
        const occupant = room.seats[def.playerId];
        return {
          playerId: def.playerId,
          seatNumber: def.seatNumber,
          name: occupant?.name ?? null,
          team: def.team,
          isHost: occupant ? def.playerId === room.hostPlayerId : false,
          isConnected: occupant ? occupant.isConnected : false,
          isSelf: def.playerId === viewerPlayerId,
        };
      }),
    };
  }

  /**
   * Projects server game state into a viewer-specific snapshot:
   * - Strips the deck and all other players' hands (only `myPlayerId`'s hand is sent).
   * - Maps seat positions so the viewer sits at `bottom`, partner at `top`,
   *   and play moves anticlockwise (`bottom -> right -> top -> left`).
   */
  private projectGameStateForViewer(
    serverState: GameState,
    room: RoomRecord,
    viewerPlayerId: PlayerId
  ): GameState {
    const viewerHand = serverState.hands[viewerPlayerId] ?? [];
    return {
      ...serverState,
      deck: [],
      hands: {
        [viewerPlayerId]: [...viewerHand],
      },
      players: serverState.players.map((player) => ({
        ...player,
        position: getSeatPositionForViewer(player.id, viewerPlayerId),
        isCurrentUser: player.id === viewerPlayerId,
        isConnected: room.seats[player.id as PlayerId]?.isConnected ?? false,
      })),
      currentTrick: serverState.currentTrick.map((play) => ({
        ...play,
        seatPosition: getSeatPositionForViewer(play.playerId, viewerPlayerId),
      })),
      completedTricks: serverState.completedTricks.map((trick) => ({
        ...trick,
        plays: trick.plays.map((play) => ({
          ...play,
          seatPosition: getSeatPositionForViewer(play.playerId, viewerPlayerId),
        })),
      })),
    };
  }

  private buildSnapshot(room: RoomRecord, viewerPlayerId: PlayerId): ClientRoomSnapshot {
    return {
      roomCode: room.code,
      phase: room.phase,
      myPlayerId: viewerPlayerId,
      isHost: room.hostPlayerId === viewerPlayerId,
      lobby: this.buildLobbyInfo(room, viewerPlayerId),
      gameState: room.gameState
        ? this.projectGameStateForViewer(room.gameState, room, viewerPlayerId)
        : null,
    };
  }

  private broadcastRoomState(room: RoomRecord): void {
    for (const def of SEAT_DEFINITIONS) {
      const occupant = room.seats[def.playerId];
      if (!occupant || occupant.sseClients.size === 0) continue;

      const payload = `event: state\ndata: ${JSON.stringify(
        this.buildSnapshot(room, occupant.playerId)
      )}\n\n`;

      for (const res of occupant.sseClients) {
        if (!res.writableEnded) {
          res.write(payload);
        }
      }
    }
  }

  private dealNewServerGame(room: RoomRecord): GameState {
    const customNames: Partial<Record<PlayerId, string>> = {};
    for (const def of SEAT_DEFINITIONS) {
      const occupant = room.seats[def.playerId];
      if (!occupant) {
        throw new RoomError(400, 'All 4 seats must be filled before dealing cards.');
      }
      customNames[def.playerId] = occupant.name;
    }

    return createNewDealtGameState(
      customNames.p1 ?? 'Player 1',
      room.code,
      customNames,
      true
    );
  }

  createRoom(playerName: string): RoomJoinResponse {
    const cleanName = this.normalizeName(playerName);
    const code = this.generateRoomCode();
    const token = crypto.randomUUID();

    const room: RoomRecord = {
      code,
      hostPlayerId: 'p1',
      createdAt: new Date().toISOString(),
      lastActivityMs: Date.now(),
      phase: 'LOBBY',
      seats: {
        p1: {
          playerId: 'p1',
          name: cleanName,
          token,
          isConnected: false,
          sseClients: new Set(),
        },
      },
      gameState: null,
      resolveTimer: null,
      hukumBannerTimer: null,
    };

    this.rooms.set(code, room);

    return {
      roomCode: code,
      playerId: 'p1',
      playerToken: token,
      snapshot: this.buildSnapshot(room, 'p1'),
    };
  }

  joinRoom(code: string, playerName: string): RoomJoinResponse {
    const room = this.getRoomOrThrow(code);
    const cleanName = this.normalizeName(playerName);

    if (room.phase !== 'LOBBY') {
      throw new RoomError(409, 'This room has already started its deal.');
    }

    const openSeat = SEAT_DEFINITIONS.find((def) => !room.seats[def.playerId]);
    if (!openSeat) {
      throw new RoomError(409, 'This room already has all 4 players.');
    }

    const token = crypto.randomUUID();
    room.seats[openSeat.playerId] = {
      playerId: openSeat.playerId,
      name: cleanName,
      token,
      isConnected: false,
      sseClients: new Set(),
    };

    const snapshot = this.buildSnapshot(room, openSeat.playerId);
    this.broadcastRoomState(room);

    return {
      roomCode: room.code,
      playerId: openSeat.playerId,
      playerToken: token,
      snapshot,
    };
  }

  switchSeat(code: string, playerToken: string, targetPlayerId: PlayerId): ClientRoomSnapshot {
    const room = this.getRoomOrThrow(code);
    const occupant = this.authenticateSeat(room, playerToken);

    if (room.phase !== 'LOBBY') {
      throw new RoomError(409, 'Seats cannot be changed after cards are dealt.');
    }

    const isValidSeat = SEAT_DEFINITIONS.some((def) => def.playerId === targetPlayerId);
    if (!isValidSeat) {
      throw new RoomError(400, 'Invalid target seat.');
    }

    if (occupant.playerId === targetPlayerId) {
      return this.buildSnapshot(room, occupant.playerId);
    }

    if (room.seats[targetPlayerId]) {
      throw new RoomError(409, 'That seat is already occupied.');
    }

    const oldSeatId = occupant.playerId;
    delete room.seats[oldSeatId];
    occupant.playerId = targetPlayerId;
    room.seats[targetPlayerId] = occupant;

    if (room.hostPlayerId === oldSeatId) {
      room.hostPlayerId = targetPlayerId;
    }

    const snapshot = this.buildSnapshot(room, occupant.playerId);
    this.broadcastRoomState(room);
    return snapshot;
  }

  startGame(code: string, playerToken: string): ClientRoomSnapshot {
    const room = this.getRoomOrThrow(code);
    const occupant = this.authenticateSeat(room, playerToken);

    if (occupant.playerId !== room.hostPlayerId) {
      throw new RoomError(403, 'Only the room host can start the game.');
    }

    if (room.phase !== 'LOBBY') {
      throw new RoomError(409, 'The game has already started.');
    }

    const seatedCount = SEAT_DEFINITIONS.filter((def) => Boolean(room.seats[def.playerId])).length;
    if (seatedCount < 4) {
      throw new RoomError(
        400,
        `Waiting for ${4 - seatedCount} more ${4 - seatedCount === 1 ? 'player' : 'players'} to join.`
      );
    }

    this.clearRoomTimers(room);
    room.gameState = this.dealNewServerGame(room);
    room.phase = 'PLAYING';

    const snapshot = this.buildSnapshot(room, occupant.playerId);
    this.broadcastRoomState(room);
    return snapshot;
  }

  startNewDeal(code: string, playerToken: string): ClientRoomSnapshot {
    const room = this.getRoomOrThrow(code);
    const occupant = this.authenticateSeat(room, playerToken);

    if (!room.gameState) {
      throw new RoomError(400, 'Start the game from the lobby first.');
    }

    if (!room.gameState.isGameFinished && occupant.playerId !== room.hostPlayerId) {
      throw new RoomError(403, 'Only the host can restart an active deal before it finishes.');
    }

    this.clearRoomTimers(room);
    room.gameState = this.dealNewServerGame(room);
    room.phase = 'PLAYING';

    const snapshot = this.buildSnapshot(room, occupant.playerId);
    this.broadcastRoomState(room);
    return snapshot;
  }

  playCard(code: string, playerToken: string, cardId: string): ClientRoomSnapshot {
    const room = this.getRoomOrThrow(code);
    const occupant = this.authenticateSeat(room, playerToken);

    if (room.phase !== 'PLAYING' || !room.gameState) {
      throw new RoomError(409, 'The game has not started yet.');
    }

    const prevHukum = room.gameState.hukumSuit;
    const execution = executeCardPlay(room.gameState, occupant.playerId, cardId);
    if (!execution.valid) {
      throw new RoomError(400, execution.error ?? 'Illegal card play.');
    }

    room.gameState = execution.nextState;

    if (!prevHukum && room.gameState.hukumAnnouncement) {
      if (room.hukumBannerTimer) {
        clearTimeout(room.hukumBannerTimer);
      }
      room.hukumBannerTimer = setTimeout(() => {
        const activeRoom = this.rooms.get(room.code);
        if (!activeRoom || !activeRoom.gameState) return;
        activeRoom.hukumBannerTimer = null;
        activeRoom.gameState = {
          ...activeRoom.gameState,
          hukumAnnouncement: null,
          hukumEstablishedBy: null,
        };
        this.broadcastRoomState(activeRoom);
      }, 3200);
    }

    if (room.gameState.isResolvingTrick) {
      if (room.resolveTimer) {
        clearTimeout(room.resolveTimer);
      }
      room.resolveTimer = setTimeout(() => {
        const activeRoom = this.rooms.get(room.code);
        if (!activeRoom || !activeRoom.gameState) return;
        activeRoom.resolveTimer = null;
        if (!activeRoom.gameState.isResolvingTrick) return;
        activeRoom.gameState = resolveCompletedTrick(activeRoom.gameState);
        this.broadcastRoomState(activeRoom);
      }, 850);
    }

    const snapshot = this.buildSnapshot(room, occupant.playerId);
    this.broadcastRoomState(room);
    return snapshot;
  }

  getClientSnapshot(code: string, playerToken: string): ClientRoomSnapshot {
    const room = this.getRoomOrThrow(code);
    const occupant = this.authenticateSeat(room, playerToken);
    return this.buildSnapshot(room, occupant.playerId);
  }

  subscribeClient(code: string, playerToken: string, res: Response): () => void {
    const room = this.getRoomOrThrow(code);
    const occupant = this.authenticateSeat(room, playerToken);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    occupant.sseClients.add(res);
    occupant.isConnected = true;

    const initialPayload = `event: state\ndata: ${JSON.stringify(
      this.buildSnapshot(room, occupant.playerId)
    )}\n\n`;
    res.write(initialPayload);
    this.broadcastRoomState(room);

    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': heartbeat\n\n');
      }
    }, 25000);

    return () => {
      clearInterval(heartbeat);
      occupant.sseClients.delete(res);
      occupant.isConnected = occupant.sseClients.size > 0;
      const activeRoom = this.rooms.get(room.code);
      if (activeRoom) {
        this.broadcastRoomState(activeRoom);
      }
    };
  }

  leaveRoom(code: string, playerToken: string): void {
    const room = this.getRoomOrThrow(code);
    const occupant = this.authenticateSeat(room, playerToken);

    for (const res of occupant.sseClients) {
      if (!res.writableEnded) {
        res.end();
      }
    }
    occupant.sseClients.clear();
    occupant.isConnected = false;

    if (room.phase === 'LOBBY') {
      const leavingId = occupant.playerId;
      delete room.seats[leavingId];

      const remainingOccupant = SEAT_DEFINITIONS.map((d) => room.seats[d.playerId]).find(Boolean);
      if (!remainingOccupant) {
        this.clearRoomTimers(room);
        this.rooms.delete(room.code);
        return;
      }

      if (room.hostPlayerId === leavingId) {
        room.hostPlayerId = remainingOccupant.playerId;
      }
      this.broadcastRoomState(room);
      return;
    }

    // In active game, keep the seat reserved for reconnection unless nobody remains connected
    this.broadcastRoomState(room);
  }

  pruneExpiredRooms(): void {
    const now = Date.now();
    for (const [code, room] of this.rooms.entries()) {
      const hasConnectedClient = SEAT_DEFINITIONS.some(
        (def) => (room.seats[def.playerId]?.sseClients.size ?? 0) > 0
      );
      if (!hasConnectedClient && now - room.lastActivityMs > ROOM_TTL_MS) {
        this.clearRoomTimers(room);
        this.rooms.delete(code);
      }
    }
  }
}

