import React from 'react';
import { AlertCircle } from 'lucide-react';
import { PlayingCard, Suit } from '../types/game';
import { SUIT_META } from '../utils/cardUtils';
import { Card, SuitIcon } from './Card';

interface PlayerHandProps {
  cards: PlayingCard[];
  selectedCardId: string | null;
  isMyTurn: boolean;
  leadSuit?: Suit | null;
  moveError?: string | null;
  disabled?: boolean;
  onSelectCard: (cardId: string) => void;
  onPlayCard: () => void;
}

export const PlayerHand: React.FC<PlayerHandProps> = ({
  cards,
  selectedCardId,
  isMyTurn,
  leadSuit = null,
  moveError = null,
  disabled = false,
  onSelectCard,
  onPlayCard,
}) => {
  const selectedCard = cards.find((c) => c.id === selectedCardId) || null;
  const selectedSuitMeta = selectedCard ? SUIT_META[selectedCard.suit] : null;
  const leadSuitMeta = leadSuit ? SUIT_META[leadSuit] : null;
  const hasLeadSuit = leadSuit ? cards.some((c) => c.suit === leadSuit) : false;

  return (
    <section
      aria-label="Your Hand"
      className="w-full bg-[#092719]/95 border border-[#F8F6F0]/12 rounded-2xl p-3.5 sm:p-5"
    >
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 sm:mb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <span className="text-[#B8C7BE]">
            Your Hand ({cards.length} {cards.length === 1 ? 'card' : 'cards'})
          </span>

          {isMyTurn && leadSuitMeta && (
            <>
              <span className="text-[#F8F6F0]/30" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-[#E9C46A] font-medium">
                {hasLeadSuit ? 'Follow' : 'Void in'}
                <SuitIcon
                  suit={leadSuitMeta.suit}
                  className={`w-3.5 h-3.5 ${
                    leadSuitMeta.suit === 'hearts' || leadSuitMeta.suit === 'diamonds'
                      ? 'text-[#EF4444]'
                      : 'text-[#F8F6F0]'
                  }`}
                />
                <span>
                  {leadSuitMeta.label}
                  {!hasLeadSuit ? ' (play any card)' : ''}
                </span>
              </span>
            </>
          )}

          {selectedCard && selectedSuitMeta && (
            <>
              <span className="text-[#F8F6F0]/30" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-[#F8F6F0] font-semibold">
                Selected: {selectedCard.rank}
                <SuitIcon
                  suit={selectedCard.suit}
                  className={`w-3.5 h-3.5 ${
                    selectedCard.suit === 'hearts' || selectedCard.suit === 'diamonds'
                      ? 'text-[#EF4444]'
                      : 'text-[#F8F6F0]'
                  }`}
                />
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onPlayCard}
          disabled={!selectedCard || !isMyTurn || disabled}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D4A853] text-[#071E14] text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#E0B96B] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8F6F0]"
        >
          Play Card
        </button>
      </div>

      {/* Illegal Move Validation Feedback */}
      {moveError && (
        <div
          role="alert"
          className="mb-3 rounded-xl bg-[#7F1D1D]/45 border border-[#FCA5A5]/40 px-3.5 py-2.5 text-xs sm:text-sm text-[#FEE2E2] flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-[#FCA5A5] shrink-0" />
          <span>{moveError}</span>
        </div>
      )}

      {/* Cards Display: Responsive Wrapped Rows on Mobile, Horizontal Fan on Tablet/Desktop */}
      {cards.length > 0 ? (
        <div className="flex flex-wrap sm:flex-nowrap items-end justify-center gap-y-3 pt-3 pb-1 px-1">
          {cards.map((card, index) => (
            <div
              key={card.id}
              className={`${index === 0 ? '' : '-ml-3.5 sm:-ml-4 md:-ml-3.5'} transition-all duration-150`}
            >
              <Card
                card={card}
                size="hand"
                selected={card.id === selectedCardId}
                disabled={disabled}
                onClick={() => onSelectCard(card.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center text-sm text-[#B8C7BE]">
          All cards have been played in this round.
        </div>
      )}
    </section>
  );
};
