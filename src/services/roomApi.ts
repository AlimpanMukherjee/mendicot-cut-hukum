import type {
  ClientRoomSnapshot,
  PlayerId,
  RoomJoinResponse,
} from '../types/game';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
  } & T;

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

export const roomApi = {
  createRoom(playerName: string): Promise<RoomJoinResponse> {
    return requestJson<RoomJoinResponse>('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({ playerName }),
    });
  },

  joinRoom(roomCode: string, playerName: string): Promise<RoomJoinResponse> {
    const code = encodeURIComponent(roomCode.trim().toUpperCase());
    return requestJson<RoomJoinResponse>(`/api/rooms/${code}/join`, {
      method: 'POST',
      body: JSON.stringify({ playerName }),
    });
  },

  async getState(roomCode: string, playerToken: string): Promise<ClientRoomSnapshot> {
    const code = encodeURIComponent(roomCode.trim().toUpperCase());
    const token = encodeURIComponent(playerToken);
    const res = await requestJson<{ snapshot: ClientRoomSnapshot }>(
      `/api/rooms/${code}/state?token=${token}`
    );
    return res.snapshot;
  },

  async switchSeat(
    roomCode: string,
    playerToken: string,
    targetPlayerId: PlayerId
  ): Promise<ClientRoomSnapshot> {
    const code = encodeURIComponent(roomCode.trim().toUpperCase());
    const res = await requestJson<{ snapshot: ClientRoomSnapshot }>(
      `/api/rooms/${code}/seat`,
      {
        method: 'POST',
        body: JSON.stringify({ playerToken, targetPlayerId }),
      }
    );
    return res.snapshot;
  },

  async startGame(roomCode: string, playerToken: string): Promise<ClientRoomSnapshot> {
    const code = encodeURIComponent(roomCode.trim().toUpperCase());
    const res = await requestJson<{ snapshot: ClientRoomSnapshot }>(
      `/api/rooms/${code}/start`,
      {
        method: 'POST',
        body: JSON.stringify({ playerToken }),
      }
    );
    return res.snapshot;
  },

  async startNewDeal(roomCode: string, playerToken: string): Promise<ClientRoomSnapshot> {
    const code = encodeURIComponent(roomCode.trim().toUpperCase());
    const res = await requestJson<{ snapshot: ClientRoomSnapshot }>(
      `/api/rooms/${code}/new-game`,
      {
        method: 'POST',
        body: JSON.stringify({ playerToken }),
      }
    );
    return res.snapshot;
  },

  async playCard(
    roomCode: string,
    playerToken: string,
    cardId: string
  ): Promise<ClientRoomSnapshot> {
    const code = encodeURIComponent(roomCode.trim().toUpperCase());
    const res = await requestJson<{ snapshot: ClientRoomSnapshot }>(
      `/api/rooms/${code}/play`,
      {
        method: 'POST',
        body: JSON.stringify({ playerToken, cardId }),
      }
    );
    return res.snapshot;
  },

  async leaveRoom(roomCode: string, playerToken: string): Promise<void> {
    const code = encodeURIComponent(roomCode.trim().toUpperCase());
    await requestJson<{ ok: boolean }>(`/api/rooms/${code}/leave`, {
      method: 'POST',
      body: JSON.stringify({ playerToken }),
    });
  },
};

