import React, { useEffect } from 'react';
import { Sparkles, Trophy, Gift, ArrowRight } from 'lucide-react';
import { CollectibleToken, KidProfile } from '../types/routine';
import { RARITY_CONFIG } from '../data/collectibleTokens';
import { triggerPartyPopperPop } from '../utils/celebrationEffects';
import { playSuccessChime, speakEncouragement } from '../utils/soundAndSpeech';

interface TokenUnlockedModalProps {
  token: CollectibleToken | null;
  kid: KidProfile;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  onClose: () => void;
  onOpenCollection: () => void;
}

export const TokenUnlockedModal: React.FC<TokenUnlockedModalProps> = ({
  token,
  kid,
  soundEnabled,
  voiceEnabled,
  onClose,
  onOpenCollection,
}) => {
  useEffect(() => {
    if (!token) return;

    if (soundEnabled) {
      playSuccessChime(true);
    }

    triggerPartyPopperPop({ x: 0.5, y: 0.45 });

    if (voiceEnabled) {
      speakEncouragement(
        `Hooray ${kid.name}! You completed ${token.requiredTasks} tasks and unlocked the ${token.name}!`
      );
    }
  }, [token, kid.name, soundEnabled, voiceEnabled]);

  if (!token) return null;

  const rarityStyle = RARITY_CONFIG[token.rarity];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="token-unlocked-title"
    >
      <div className="relative w-full max-w-sm sm:max-w-md bg-white rounded-[2.5rem] p-6 sm:p-8 text-center shadow-2xl border-4 border-amber-300 animate-pop-check z-10">
        {/* Rotating Sunburst Aura */}
        <div className="relative flex items-center justify-center -mt-18 mb-4">
          <div className="absolute w-44 h-44 rounded-full bg-gradient-to-r from-amber-300/50 via-yellow-300/40 to-orange-400/50 blur-lg animate-sunburst-spin pointer-events-none" />

          {/* Token Floating Icon Circle */}
          <div className="relative w-28 h-28 rounded-3xl bg-gradient-to-br from-amber-100 via-white to-amber-200 flex items-center justify-center shadow-2xl border-4 border-amber-400 animate-trophy-dance">
            <span className="text-6xl drop-shadow-md select-none">{token.icon}</span>
            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow border-2 border-white animate-wiggle">
              <Gift className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Rarity & Task Milestone Badge */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <span
            className={`text-[11px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full border shadow-2xs ${rarityStyle.badge}`}
          >
            {rarityStyle.label} Token
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            ⭐ {token.requiredTasks} Tasks Milestone
          </span>
        </div>

        <h2
          id="token-unlocked-title"
          className="text-2xl sm:text-3xl font-black font-display text-slate-900 mb-1"
        >
          {token.name}
        </h2>

        <p className="text-xs sm:text-sm font-bold text-amber-600 mb-3">
          {token.category}
        </p>

        <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-3.5 mb-5 text-left">
          <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug mb-1.5">
            &ldquo;{token.description}&rdquo;
          </p>
          <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed italic">
            {token.story}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCollection();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-amber-950 font-black text-sm sm:text-base shadow-md cursor-pointer transition-all active:scale-95"
          >
            <Trophy className="w-4 h-4" />
            <span>View My Treasure Box</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Keep Doing Routines!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
