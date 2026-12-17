import React, { useState } from 'react';
import { Check, Copy, Link2, Play, User } from 'lucide-react';
import { PlayerId, RoomInfo } from '../types/game';

interface RoomLobbyProps {
  room: RoomInfo;
  isHost?: boolean;
  isBusy?: boolean;
  error?: string | null;
  onSwitchSeat?: (targetPlayerId: PlayerId) => void;
  onStartGame: () => void;
  onLeaveLobby: () => void;
}

export const RoomLobby: React.FC<RoomLobbyProps> = ({
  room,
  isHost = true,
  isBusy = false,
  error = null,
  onSwitchSeat,
  onStartGame,
  onLeaveLobby,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const seatedCount = room.players.filter((p) => Boolean(p.name)).length;
  const allSeated = seatedCount === 4;

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${encodeURIComponent(room.code)}`
      : '';

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
    } finally {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleCopyLink = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } finally {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-[#092719]/95 border border-[#F8F6F0]/12 rounded-2xl p-6 sm:p-8 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#F8F6F0]/10 pb-6">
        <div>
          <p className="text-xs font-medium text-[#D4A853] tracking-wide">
            Waiting Lobby · {seatedCount} / 4 Joined
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F6F0] mt-1">
            {allSeated ? 'Table Ready' : 'Invite Friends'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-[#061A11] border border-[#F8F6F0]/15 rounded-xl px-4 py-2">
            <div>
              <p className="text-[11px] text-[#B8C7BE]">Room Code</p>
              <p className="font-mono-tabular text-lg font-bold text-[#F8F6F0] tracking-wider">
                {room.code}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#103D27] hover:bg-[#154C31] text-xs font-medium text-[#F8F6F0] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#D4A853]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Code</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[46px] px-4 py-2 rounded-xl bg-[#D4A853]/15 border border-[#D4A853]/45 hover:bg-[#D4A853]/25 text-xs font-semibold text-[#E9C46A] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#D4A853]" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5" />
                <span>Copy Invite Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4 Player Positions */}
      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8C7BE] mb-3">
          <span>Table Seats (4 Players · 2 Teams)</span>
          <span>Partners sit opposite · Click an empty seat to switch</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {room.players.map((seat) => {
            const isOccupied = Boolean(seat.name);
            const canSwitchHere = !isOccupied && Boolean(onSwitchSeat) && !isBusy;

            return (
              <button
                key={seat.seatNumber}
                type="button"
                disabled={!canSwitchHere}
                onClick={() => canSwitchHere && onSwitchSeat?.(seat.playerId)}
                className={`w-full text-left flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 border transition-colors ${isOccupied
                    ? 'bg-[#103D27]/75 border-[#D4A853]/45 cursor-default'
                    : canSwitchHere
                      ? 'bg-[#071E14]/65 border-[#F8F6F0]/15 border-dashed hover:border-[#D4A853]/60 hover:bg-[#0B2A1C]'
                      : 'bg-[#071E14]/65 border-[#F8F6F0]/10 border-dashed'
                  }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isOccupied
                        ? 'bg-[#D4A853] text-[#071E14]'
                        : 'bg-[#0E3321] text-[#B8C7BE]'
                      }`}
                  >
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#B8C7BE]">
                      Seat {seat.seatNumber} · Team {seat.team}
                    </p>
                    <p
                      className={`text-sm font-semibold truncate mt-0.5 ${isOccupied ? 'text-[#F8F6F0]' : 'text-[#B8C7BE]/75 font-normal'
                        }`}
                    >
                      {seat.name
                        ? `${seat.name}${seat.isSelf ? ' (You)' : ''}`
                        : 'Open seat — click to sit'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {seat.isHost && (
                    <span className="text-xs font-semibold text-[#D4A853]">Host</span>
                  )}
                  {isOccupied && (
                    <span
                      title={seat.isConnected ? 'Connected' : 'Connecting'}
                      className={`w-2 h-2 rounded-full ${seat.isConnected ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-xs text-[#FCA5A5]">
          {error}
        </p>
      )}

      {/* Lobby Actions */}
      <div className="mt-7 pt-5 border-t border-[#F8F6F0]/10 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onLeaveLobby}
          disabled={isBusy}
          className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#F8F6F0]/20 text-sm font-medium text-[#F8F6F0] hover:bg-[#0E3321] transition-colors whitespace-nowrap disabled:opacity-50"
        >
          Leave Room
        </button>

        {isHost ? (
          <button
            type="button"
            onClick={onStartGame}
            disabled={!allSeated || isBusy}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#D4A853] text-[#071E14] text-sm font-semibold hover:bg-[#E0B96B] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {allSeated
                ? 'Start Game'
                : `Waiting for ${4 - seatedCount} ${4 - seatedCount === 1 ? 'player' : 'players'}`}
            </span>
          </button>
        ) : (
          <p className="text-xs sm:text-sm text-[#B8C7BE] text-center sm:text-right py-2">
            {allSeated
              ? 'All 4 players joined — waiting for host to deal cards...'
              : `Waiting for ${4 - seatedCount} more ${4 - seatedCount === 1 ? 'player' : 'players'} to join...`}
          </p>
        )}
      </div>
    </div>
  );
};
