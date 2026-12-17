import React, { useState } from 'react';
import { ArrowLeft, LogIn } from 'lucide-react';
import { RoomLobby } from '../components/RoomLobby';
import { ClientRoomSnapshot, PlayerId } from '../types/game';

interface JoinRoomPageProps {
  initialRoomCode?: string;
  snapshot: ClientRoomSnapshot | null;
  isBusy: boolean;
  roomError: string | null;
  onBackHome: () => void;
  onJoinRoom: (roomCode: string, playerName: string) => Promise<void>;
  onSwitchSeat: (targetPlayerId: PlayerId) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
}

export const JoinRoomPage: React.FC<JoinRoomPageProps> = ({
  initialRoomCode = '',
  snapshot,
  isBusy,
  roomError,
  onBackHome,
  onJoinRoom,
  onSwitchSeat,
  onStartGame,
  onLeaveRoom,
}) => {
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState(() => initialRoomCode.trim().toUpperCase());
  const [error, setError] = useState('');

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = playerName.trim();
    const cleanCode = roomCode.trim().toUpperCase();

    if (!cleanName) {
      setError('Please enter your player name.');
      return;
    }
    if (cleanCode.length < 4) {
      setError('Please enter a valid room code (at least 4 characters).');
      return;
    }

    setError('');
    try {
      await onJoinRoom(cleanCode, cleanName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join room.');
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
      {!snapshot ? (
        <div className="max-w-lg mx-auto bg-[#092719]/95 border border-[#F8F6F0]/12 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8C7BE] hover:text-[#F8F6F0] mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F6F0]">
            Join a Room
          </h1>
          <p className="text-sm text-[#B8C7BE] mt-1.5">
            {initialRoomCode
              ? `You were invited to room ${initialRoomCode.toUpperCase()}. Enter your name to take a seat.`
              : 'Enter your name and the host’s room code to take your seat at the table.'}
          </p>

          <form onSubmit={handleJoinRoom} className="mt-6 space-y-5" noValidate>
            <div>
              <label
                htmlFor="join-player-name"
                className="block text-sm font-medium text-[#F8F6F0] mb-2"
              >
                Player Name
              </label>
              <input
                id="join-player-name"
                type="text"
                value={playerName}
                onChange={(e) => {
                  setPlayerName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter your name"
                maxLength={24}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#061A11] border border-[#F8F6F0]/20 text-[#F8F6F0] placeholder-[#B8C7BE]/50 text-sm focus:outline-none focus:border-[#D4A853] focus:ring-1 focus:ring-[#D4A853]"
              />
            </div>

            <div>
              <label
                htmlFor="join-room-code"
                className="block text-sm font-medium text-[#F8F6F0] mb-2"
              >
                Room Code
              </label>
              <input
                id="join-room-code"
                type="text"
                value={roomCode}
                onChange={(e) => {
                  setRoomCode(e.target.value.toUpperCase());
                  if (error) setError('');
                }}
                placeholder="e.g. MK-7429"
                maxLength={12}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#061A11] border border-[#F8F6F0]/20 text-[#F8F6F0] placeholder-[#B8C7BE]/50 text-sm font-mono-tabular uppercase tracking-wider focus:outline-none focus:border-[#D4A853] focus:ring-1 focus:ring-[#D4A853]"
              />
            </div>

            {(error || roomError) && (
              <p role="alert" className="text-xs text-[#FCA5A5]">
                {error || roomError}
              </p>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#D4A853] text-[#071E14] text-sm font-semibold hover:bg-[#E0B96B] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>{isBusy ? 'Joining Room...' : 'Join Room'}</span>
            </button>
          </form>
        </div>
      ) : (
        <RoomLobby
          room={snapshot.lobby}
          isHost={snapshot.isHost}
          isBusy={isBusy}
          error={roomError}
          onSwitchSeat={onSwitchSeat}
          onLeaveLobby={onLeaveRoom}
          onStartGame={onStartGame}
        />
      )}
    </main>
  );
};
