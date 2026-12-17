import React from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { MENDICOT_RULES } from '../data/mockData';

interface RulesPageProps {
  onBackHome: () => void;
  onPlayDemo: () => void;
}

export const RulesPage: React.FC<RulesPageProps> = ({ onBackHome, onPlayDemo }) => {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
      <div className="mb-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8C7BE] hover:text-[#F8F6F0] mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8F6F0]">
          How to Play Mendicot
        </h1>
        <p className="text-sm sm:text-base text-[#B8C7BE] mt-2">
          Core partnership and Cut Hukum rules for the traditional four-player game.
        </p>
      </div>

      {/* Confirmed Rules List */}
      <div className="bg-[#092719]/95 border border-[#F8F6F0]/12 rounded-2xl divide-y divide-[#F8F6F0]/10">
        {MENDICOT_RULES.map((rule, index) => (
          <div key={rule.title} className="p-5 sm:p-6 flex items-start gap-4">
            <span className="font-mono-tabular text-sm font-semibold text-[#D4A853] pt-0.5 shrink-0">
              {String(index + 1).padStart(2, '0')}.
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[#F8F6F0]">
                {rule.title}
              </h2>
              <p className="text-sm text-[#B8C7BE] leading-relaxed mt-1">
                {rule.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Confirmed Format Summary */}
      <div className="mt-6 rounded-2xl bg-[#0B2D1D] border border-[#D4A853]/30 p-5 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[#D4A853] shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-[#F8F6F0]">Single-Deal Format & Scoring</h3>
          <p className="text-sm text-[#B8C7BE] leading-relaxed mt-1">
            Each game is a single 13-trick deal with anticlockwise play starting from the player
            to the dealer’s left. Teams win by capturing 3 or 4 tens, or by winning at least 7
            tricks when tens are split 2–2.
          </p>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#F8F6F0]/20 text-sm font-medium text-[#F8F6F0] hover:bg-[#0E3321] transition-colors"
        >
          Return Home
        </button>
        <button
          type="button"
          onClick={onPlayDemo}
          className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#D4A853] text-[#071E14] text-sm font-semibold hover:bg-[#E0B96B] transition-colors"
        >
          Open Table Preview
        </button>
      </div>
    </main>
  );
};
