import React from 'react';
import { PlayingCard, Suit } from '../types/game';
import { isRedSuit } from '../utils/cardUtils';

interface SuitIconProps {
  suit: Suit;
  className?: string;
}

export const SuitIcon: React.FC<SuitIconProps> = ({ suit, className = 'w-4 h-4' }) => {
  switch (suit) {
    case 'spades':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2C9.5 5.4 4 9.7 4 14.2c0 2.7 2.1 4.6 4.6 4.6 1.2 0 2.3-.5 3-1.4-.2 1.8-.9 3.4-2.1 4.6h5c-1.2-1.2-1.9-2.8-2.1-4.6.7.9 1.8 1.4 3 1.4 2.5 0 4.6-1.9 4.6-4.6C20 9.7 14.5 5.4 12 2z" />
        </svg>
      );
    case 'hearts':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 'diamonds':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2L4.5 12 12 22l7.5-10L12 2z" />
        </svg>
      );
    case 'clubs':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5a4.2 4.2 0 0 0-4.2 4.2c0 1.2.5 2.3 1.3 3a4.3 4.3 0 0 0-5.6 4.1 4.3 4.3 0 0 0 4.3 4.3c1.4 0 2.7-.7 3.5-1.8-.2 1.9-.9 3.6-2.1 4.7h5.6c-1.2-1.1-1.9-2.8-2.1-4.7.8 1.1 2.1 1.8 3.5 1.8a4.3 4.3 0 0 0 4.3-4.3 4.3 4.3 0 0 0-5.6-4.1c.8-.7 1.3-1.8 1.3-3A4.2 4.2 0 0 0 12 2.5z" />
        </svg>
      );
  }
};

export type CardSize = 'xs' | 'sm' | 'md' | 'lg' | 'hand';

interface CardProps {
  card?: PlayingCard;
  size?: CardSize;
  selected?: boolean;
  faceDown?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

const SIZE_CLASSES: Record<CardSize, string> = {
  xs: 'w-10 h-14 rounded-md p-1',
  sm: 'w-14 h-20 sm:w-16 sm:h-[90px] rounded-lg p-1.5',
  md: 'w-16 h-[92px] sm:w-20 sm:h-28 rounded-xl p-1.5 sm:p-2',
  lg: 'w-24 h-36 sm:w-28 sm:h-40 rounded-xl p-2.5',
  hand: 'w-[54px] h-[78px] sm:w-[68px] sm:h-[98px] md:w-[76px] md:h-[110px] rounded-lg sm:rounded-xl p-1 sm:p-1.5',
};

const RANK_CLASSES: Record<CardSize, string> = {
  xs: 'text-[11px] leading-none',
  sm: 'text-xs sm:text-sm leading-none',
  md: 'text-sm sm:text-base leading-none',
  lg: 'text-lg sm:text-xl leading-none',
  hand: 'text-[13px] sm:text-base md:text-lg leading-none',
};

const CORNER_SUIT_CLASSES: Record<CardSize, string> = {
  xs: 'w-2.5 h-2.5',
  sm: 'w-3 h-3',
  md: 'w-3.5 h-3.5',
  lg: 'w-4 h-4',
  hand: 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5',
};

const CENTER_SUIT_CLASSES: Record<CardSize, string> = {
  xs: 'w-4 h-4',
  sm: 'w-6 h-6 sm:w-7 sm:h-7',
  md: 'w-7 h-7 sm:w-9 sm:h-9',
  lg: 'w-11 h-11 sm:w-12 sm:h-12',
  hand: 'w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8',
};

export const Card: React.FC<CardProps> = ({
  card,
  size = 'md',
  selected = false,
  faceDown = false,
  disabled = false,
  onClick,
  className = '',
  style,
  ariaLabel,
}) => {
  if (faceDown || !card) {
    return (
      <div
        style={style}
        className={`relative select-none bg-white border border-slate-200 ${SIZE_CLASSES[size]} playing-card-shadow flex items-center justify-center ${className}`}
        aria-label={ariaLabel || 'Face-down playing card'}
      >
        <div className="w-full h-full rounded-[4px] bg-[#0B3B24] border border-[#D4A853]/50 flex items-center justify-center overflow-hidden">
          <div className="w-3/4 h-3/4 rounded-[2px] border border-[#D4A853]/35 bg-[radial-gradient(circle_at_center,rgba(212,168,83,0.22)_0%,transparent_70%)] flex items-center justify-center">
            <div className="w-2.5 h-2.5 rotate-45 border border-[#D4A853]/60" />
          </div>
        </div>
      </div>
    );
  }

  const red = isRedSuit(card.suit);
  const colorClass = red ? 'text-[#C81E1E]' : 'text-[#111827]';
  const isCourt = card.rank === 'J' || card.rank === 'Q' || card.rank === 'K' || card.rank === 'A';
  const isInteractive = Boolean(onClick) && !disabled;

  const baseClasses = `relative select-none bg-white flex flex-col justify-between text-left transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${SIZE_CLASSES[size]} ${
    selected ? 'playing-card-selected-shadow -translate-y-3 sm:-translate-y-4 z-20' : 'playing-card-shadow'
  } ${
    isInteractive
      ? 'cursor-pointer hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A853]'
      : ''
  } ${disabled ? 'opacity-65 cursor-not-allowed' : ''} ${colorClass} ${className}`;

  const content = (
    <>
      {/* Top-Left Corner Index */}
      <div className="flex flex-col items-center self-start leading-none">
        <span className={`font-bold tracking-tight ${RANK_CLASSES[size]} font-mono-tabular`}>
          {card.rank}
        </span>
        <SuitIcon suit={card.suit} className={`${CORNER_SUIT_CLASSES[size]} mt-0.5`} />
      </div>

      {/* Center Suit Emblem */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {isCourt && size !== 'xs' ? (
          <div className="flex flex-col items-center justify-center">
            <SuitIcon suit={card.suit} className={`${CENTER_SUIT_CLASSES[size]} opacity-90`} />
          </div>
        ) : (
          <SuitIcon suit={card.suit} className={`${CENTER_SUIT_CLASSES[size]} opacity-90`} />
        )}
      </div>

      {/* Bottom-Right Inverted Corner Index */}
      {size !== 'xs' && (
        <div className="flex flex-col items-center self-end rotate-180 leading-none">
          <span className={`font-bold tracking-tight ${RANK_CLASSES[size]} font-mono-tabular`}>
            {card.rank}
          </span>
          <SuitIcon suit={card.suit} className={`${CORNER_SUIT_CLASSES[size]} mt-0.5`} />
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        style={style}
        aria-pressed={selected}
        aria-label={ariaLabel || `${card.rank} of ${card.suit}`}
        className={baseClasses}
      >
        {content}
      </button>
    );
  }

  return (
    <div style={style} className={baseClasses} aria-label={ariaLabel || `${card.rank} of ${card.suit}`}>
      {content}
    </div>
  );
};
