import React from 'react';
import { GameState, SeatPosition } from '../types/game';
import { SUIT_META } from '../utils/cardUtils';
import { Card, SuitIcon } from './Card';
import { PlayerSeat } from './PlayerSeat';

interface GameTableProps {
  gameState: GameState;
}

export const GameTable: React.FC<GameTableProps> = ({ gameState }) => {
  const getPlayerByPosition = (pos: SeatPosition) =>
    gameState.players.find((p) => p.position === pos);

  const getTrickCardByPosition = (pos: SeatPosition) =>
    gameState.currentTrick.find((t) => t.seatPosition === pos);

  const topPlayer = getPlayerByPosition('top');
  const leftPlayer = getPlayerByPosition('left');
  const rightPlayer = getPlayerByPosition('right');
  const bottomPlayer = getPlayerByPosition('bottom');

  const topCard = getTrickCardByPosition('top');
  const leftCard = getTrickCardByPosition('left');
  const rightCard = getTrickCardByPosition('right');
  const bottomCard = getTrickCardByPosition('bottom');

  const hukumMeta = gameState.hukumSuit ? SUIT_META[gameState.hukumSuit] : null;
  const announcementMeta = gameState.hukumAnnouncement
    ? SUIT_META[gameState.hukumAnnouncement]
    : null;
  const isOpeningTrick =
    gameState.completedTricks.length === 0 && gameState.currentTrick.length === 0;

  return (
    <section aria-label="Mendicot Card Table" className="w-full">
      {/* Mahogany Rail & Deep Forest Green Felt */}
      <div className="relative rounded-[28px] sm:rounded-[40px] border-[6px] sm:border-[10px] border-[#261810] bg-[#160E09] shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
        <div className="felt-surface relative rounded-[22px] sm:rounded-[30px] ring-1 ring-[#D4A853]/30 px-3 py-4 sm:px-6 sm:py-6 min-h-[440px] sm:min-h-[510px] lg:min-h-[560px] flex flex-col justify-between gap-3 sm:gap-4 overflow-hidden">
          {/* Subtle Inner Felt Hairline Border */}
          <div
            className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[16px] sm:rounded-[22px] border border-[#D4A853]/15"
            aria-hidden="true"
          />

          {/* Top Seat: Player 2 */}
          <div className="relative z-10 flex flex-col items-center gap-2">
            {topPlayer && (
              <PlayerSeat
                player={topPlayer}
                isActiveTurn={gameState.currentTurnPlayerId === topPlayer.id}
                isFirstLead={isOpeningTrick && gameState.firstLeadPlayerId === topPlayer.id}
                compact
                showFaceDownCards
              />
            )}
          </div>

          {/* Mobile Side Seats Row (Player 3 & Player 4) */}
          <div className="relative z-10 flex sm:hidden items-start justify-between gap-2">
            {leftPlayer && (
              <PlayerSeat
                player={leftPlayer}
                isActiveTurn={gameState.currentTurnPlayerId === leftPlayer.id}
                isFirstLead={isOpeningTrick && gameState.firstLeadPlayerId === leftPlayer.id}
                compact
                showFaceDownCards
              />
            )}
            {rightPlayer && (
              <PlayerSeat
                player={rightPlayer}
                isActiveTurn={gameState.currentTurnPlayerId === rightPlayer.id}
                isFirstLead={isOpeningTrick && gameState.firstLeadPlayerId === rightPlayer.id}
                compact
                showFaceDownCards
              />
            )}
          </div>

          {/* Middle Band: Desktop Left Seat + Center Felt Trick Zone + Desktop Right Seat */}
          <div className="relative z-10 flex-1 flex items-center justify-between gap-3 sm:gap-6 my-1">
            {/* Desktop Left Seat: Player 3 */}
            <div className="hidden sm:flex items-center justify-start">
              {leftPlayer && (
                <PlayerSeat
                  player={leftPlayer}
                  isActiveTurn={gameState.currentTurnPlayerId === leftPlayer.id}
                  isFirstLead={isOpeningTrick && gameState.firstLeadPlayerId === leftPlayer.id}
                  showFaceDownCards
                />
              )}
            </div>

            {/* Center Arena: Hukum Bar + Trick Diamond */}
            <div className="flex-1 flex flex-col items-center justify-center gap-3">
              {/* Hukum & Trick Status Strip */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs sm:text-sm bg-[#061D12]/80 border border-[#F8F6F0]/12 rounded-xl px-3.5 py-2">
                <div className="flex items-center gap-1.5 font-semibold tracking-wide">
                  <span className="text-[#B8C7BE]">HUKUM:</span>
                  {hukumMeta ? (
                    <span className="inline-flex items-center gap-1 text-[#F8F6F0]">
                      <span
                        className={`inline-flex items-center justify-center w-5 h-5 rounded bg-white ${hukumMeta.colorClass}`}
                      >
                        <SuitIcon suit={hukumMeta.suit} className="w-3.5 h-3.5" />
                      </span>
                      <span>{hukumMeta.label}</span>
                    </span>
                  ) : (
                    <span className="text-[#D4A853]">NOT INTRODUCED</span>
                  )}
                </div>

                <span className="text-[#F8F6F0]/25 hidden xs:inline" aria-hidden="true">
                  |
                </span>

                <div className="text-[#B8C7BE] font-mono-tabular">
                  Tricks:{' '}
                  <span className="text-[#F8F6F0] font-semibold">
                    {gameState.completedTricks.length} / {gameState.totalTricks}
                  </span>
                </div>

                <span className="text-[#F8F6F0]/25 hidden sm:inline" aria-hidden="true">
                  |
                </span>

                <div className="hidden sm:block text-[#B8C7BE]">
                  Direction:{' '}
                  <span className="text-[#F8F6F0] font-medium">Anticlockwise</span>
                </div>
              </div>

              {/* Hukum Introduction Announcement */}
              {announcementMeta && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-center gap-2 bg-[#D4A853] text-[#071E14] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold shadow-lg transition-opacity duration-200"
                >
                  <span>
                    Hukum Established
                    {gameState.hukumEstablishedBy
                      ? ` by ${gameState.hukumEstablishedBy}`
                      : ''}
                    :
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded font-bold">
                    <SuitIcon
                      suit={announcementMeta.suit}
                      className={`w-3.5 h-3.5 ${announcementMeta.colorClass}`}
                    />
                    <span className={announcementMeta.colorClass}>
                      {announcementMeta.label}
                    </span>
                  </span>
                </div>
              )}

              {/* 4-Card Trick Diamond */}
              <div className="grid grid-cols-3 grid-rows-3 items-center justify-items-center gap-2 sm:gap-3 w-[220px] sm:w-[270px] py-1">
                {/* Top (Player 2) */}
                <div className="col-start-2 row-start-1 flex items-center justify-center">
                  {topCard ? (
                    <Card card={topCard.card} size="sm" />
                  ) : (
                    <div className="w-14 h-20 sm:w-16 sm:h-[90px] rounded-lg border border-dashed border-[#F8F6F0]/15 bg-[#072416]/40" />
                  )}
                </div>

                {/* Left (Player 3) */}
                <div className="col-start-1 row-start-2 flex items-center justify-center">
                  {leftCard ? (
                    <Card card={leftCard.card} size="sm" />
                  ) : (
                    <div className="w-14 h-20 sm:w-16 sm:h-[90px] rounded-lg border border-dashed border-[#F8F6F0]/15 bg-[#072416]/40" />
                  )}
                </div>

                {/* Center Emblem */}
                <div className="col-start-2 row-start-2 flex flex-col items-center justify-center text-center px-1">
                  {gameState.lastTrickWinner ? (
                    <span className="text-[10px] sm:text-[11px] font-medium text-[#E9C46A] leading-tight">
                      Won by {gameState.lastTrickWinner.playerName}
                    </span>
                  ) : (
                    <span className="text-[10px] sm:text-[11px] font-medium text-[#B8C7BE]/80 tracking-wider">
                      TRICK
                    </span>
                  )}
                </div>

                {/* Right (Player 4) */}
                <div className="col-start-3 row-start-2 flex items-center justify-center">
                  {rightCard ? (
                    <Card card={rightCard.card} size="sm" />
                  ) : (
                    <div className="w-14 h-20 sm:w-16 sm:h-[90px] rounded-lg border border-dashed border-[#F8F6F0]/15 bg-[#072416]/40" />
                  )}
                </div>

                {/* Bottom (Player 1) */}
                <div className="col-start-2 row-start-3 flex items-center justify-center">
                  {bottomCard ? (
                    <Card card={bottomCard.card} size="sm" />
                  ) : (
                    <div className="w-14 h-20 sm:w-16 sm:h-[90px] rounded-lg border border-dashed border-[#D4A853]/35 bg-[#072416]/40 flex items-center justify-center">
                      <span className="text-[10px] text-[#D4A853]/80 font-medium">You</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop Right Seat: Player 4 */}
            <div className="hidden sm:flex items-center justify-end">
              {rightPlayer && (
                <PlayerSeat
                  player={rightPlayer}
                  isActiveTurn={gameState.currentTurnPlayerId === rightPlayer.id}
                  isFirstLead={isOpeningTrick && gameState.firstLeadPlayerId === rightPlayer.id}
                  showFaceDownCards
                />
              )}
            </div>
          </div>

          {/* Bottom Seat: Player 1 (Current User) */}
          <div className="relative z-10 flex flex-col items-center">
            {bottomPlayer && (
              <PlayerSeat
                player={bottomPlayer}
                isActiveTurn={gameState.currentTurnPlayerId === bottomPlayer.id}
                isFirstLead={isOpeningTrick && gameState.firstLeadPlayerId === bottomPlayer.id}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
