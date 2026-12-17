import { useCallback, useEffect, useMemo, useState } from 'react';
import { roomApi } from '../services/roomApi';
import type { ClientRoomSnapshot, GameState, PlayerId } from '../types/game';

interface StoredSession {
  roomCode: string;
  playerToken: string;
}

const SESSION_STORAGE_KEY = 'mendicot_room_session';

function loadSession(): StoredSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (typeof parsed.roomCode === 'string' && typeof parsed.playerToken === 'string') {
      return { roomCode: parsed.roomCode, playerToken: parsed.playerToken };
    }
    return null;
  } catch {
    return null;
  }
}

function saveSession(session: StoredSession | null): void {
  try {
    if (!session) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota or privacy errors
  }
}

export function useMultiplayerGame() {
  const [session, setSession] = useState<StoredSession | null>(() => loadSession());
  const [snapshot, setSnapshot] = useState<ClientRoomSnapshot | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const updateSession = useCallback((nextSession: StoredSession | null) => {
    saveSession(nextSession);
    setSession(nextSession);
  }, []);

  // Restore session and subscribe to live SSE updates
  useEffect(() => {
    if (!session) {
      setSnapshot(null);
      return;
    }

    let cancelled = false;
    const { roomCode, playerToken } = session;

    roomApi
      .getState(roomCode, playerToken)
      .then((initialSnapshot) => {
        if (!cancelled) {
          setSnapshot(initialSnapshot);
          setRoomError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          // Session expired or room closed
          updateSession(null);
          setSnapshot(null);
          setRoomError(err instanceof Error ? err.message : null);
        }
      });

    const url = `/api/rooms/${encodeURIComponent(roomCode)}/events?token=${encodeURIComponent(
      playerToken
    )}`;
    const eventSource = new EventSource(url);

    const handleStateEvent = (event: MessageEvent) => {
      try {
        const nextSnapshot = JSON.parse(event.data) as ClientRoomSnapshot;
        if (!cancelled) {
          setSnapshot(nextSnapshot);
          setRoomError(null);
        }
      } catch {
        // Ignore malformed payloads
      }
    };

    eventSource.addEventListener('state', handleStateEvent as EventListener);

    return () => {
      cancelled = true;
      eventSource.removeEventListener('state', handleStateEvent as EventListener);
      eventSource.close();
    };
  }, [session, updateSession]);

  // Clear stale card selection if card is no longer in hand
  useEffect(() => {
    if (!snapshot?.gameState || !selectedCardId) return;
    const hand = snapshot.gameState.hands[snapshot.myPlayerId] ?? [];
    if (!hand.some((c) => c.id === selectedCardId)) {
      setSelectedCardId(null);
    }
  }, [snapshot, selectedCardId]);

  const createRoom = useCallback(
    async (playerName: string): Promise<ClientRoomSnapshot> => {
      setIsBusy(true);
      setRoomError(null);
      try {
        const res = await roomApi.createRoom(playerName);
        updateSession({ roomCode: res.roomCode, playerToken: res.playerToken });
        setSnapshot(res.snapshot);
        setSelectedCardId(null);
        setMoveError(null);
        return res.snapshot;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not create room.';
        setRoomError(message);
        throw err;
      } finally {
        setIsBusy(false);
      }
    },
    [updateSession]
  );

  const joinRoom = useCallback(
    async (roomCode: string, playerName: string): Promise<ClientRoomSnapshot> => {
      setIsBusy(true);
      setRoomError(null);
      try {
        const res = await roomApi.joinRoom(roomCode, playerName);
        updateSession({ roomCode: res.roomCode, playerToken: res.playerToken });
        setSnapshot(res.snapshot);
        setSelectedCardId(null);
        setMoveError(null);
        return res.snapshot;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not join room.';
        setRoomError(message);
        throw err;
      } finally {
        setIsBusy(false);
      }
    },
    [updateSession]
  );

  const switchSeat = useCallback(
    async (targetPlayerId: PlayerId) => {
      if (!session) return;
      setIsBusy(true);
      setRoomError(null);
      try {
        const nextSnapshot = await roomApi.switchSeat(
          session.roomCode,
          session.playerToken,
          targetPlayerId
        );
        setSnapshot(nextSnapshot);
      } catch (err) {
        setRoomError(err instanceof Error ? err.message : 'Could not switch seat.');
      } finally {
        setIsBusy(false);
      }
    },
    [session]
  );

  const startGame = useCallback(async () => {
    if (!session) return;
    setIsBusy(true);
    setRoomError(null);
    try {
      const nextSnapshot = await roomApi.startGame(session.roomCode, session.playerToken);
      setSnapshot(nextSnapshot);
      setSelectedCardId(null);
      setMoveError(null);
    } catch (err) {
      setRoomError(err instanceof Error ? err.message : 'Could not start game.');
    } finally {
      setIsBusy(false);
    }
  }, [session]);

  const startNewDeal = useCallback(async () => {
    if (!session) return;
    setIsBusy(true);
    setRoomError(null);
    try {
      const nextSnapshot = await roomApi.startNewDeal(session.roomCode, session.playerToken);
      setSnapshot(nextSnapshot);
      setSelectedCardId(null);
      setMoveError(null);
    } catch (err) {
      setRoomError(err instanceof Error ? err.message : 'Could not deal a new game.');
    } finally {
      setIsBusy(false);
    }
  }, [session]);

  const selectCard = useCallback(
    (cardId: string) => {
      if (!snapshot?.gameState) return;
      const gs = snapshot.gameState;
      if (
        gs.isResolvingTrick ||
        gs.isGameFinished ||
        gs.currentTurnPlayerId !== snapshot.myPlayerId
      ) {
        return;
      }
      setSelectedCardId((prev) => (prev === cardId ? null : cardId));
      setMoveError(null);
    },
    [snapshot]
  );

  const playSelectedCard = useCallback(async () => {
    if (!session || !snapshot?.gameState) return;
    if (!selectedCardId) {
      setMoveError('Select a card from your hand before playing.');
      return;
    }

    setIsBusy(true);
    setMoveError(null);
    try {
      const nextSnapshot = await roomApi.playCard(
        session.roomCode,
        session.playerToken,
        selectedCardId
      );
      setSnapshot(nextSnapshot);
      setSelectedCardId(null);
    } catch (err) {
      setMoveError(err instanceof Error ? err.message : 'Illegal card play.');
    } finally {
      setIsBusy(false);
    }
  }, [session, snapshot, selectedCardId]);

  const leaveRoom = useCallback(async () => {
    const active = session;
    updateSession(null);
    setSnapshot(null);
    setSelectedCardId(null);
    setMoveError(null);
    setRoomError(null);
    if (active) {
      await roomApi.leaveRoom(active.roomCode, active.playerToken).catch(() => {});
    }
  }, [session, updateSession]);

  const gameState: GameState | null = useMemo(() => {
    if (!snapshot?.gameState) return null;
    return {
      ...snapshot.gameState,
      selectedCardId,
      moveError: moveError ?? snapshot.gameState.moveError,
    };
  }, [snapshot, selectedCardId, moveError]);

  return {
    hasActiveSession: Boolean(session),
    snapshot,
    gameState,
    myPlayerId: snapshot?.myPlayerId ?? 'p1',
    isHost: snapshot?.isHost ?? false,
    isBusy,
    roomError,
    clearRoomError: () => setRoomError(null),
    createRoom,
    joinRoom,
    switchSeat,
    startGame,
    startNewDeal,
    selectCard,
    playSelectedCard,
    leaveRoom,
  };
}

