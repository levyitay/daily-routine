import React, { useEffect } from 'react';
import { Trophy, Sparkles, RotateCcw, PartyPopper, Gift } from 'lucide-react';
import { KidProfile, RoutineTimeOfDay } from '../types/routine';
import {
  triggerGrandFinaleCelebration,
  triggerPartyPopperPop,
} from '../utils/celebrationEffects';

interface AllDoneModalProps {
  isOpen: boolean;
  kid: KidProfile;
  activeTimeOfDay: RoutineTimeOfDay;
  onClose: () => void;
  onResetRoutine: () => void;
  onOpenTreasureBox?: () => void;
}

const CELEBRATION_BALLOONS = [
  { emoji: '🎈', left: '6%', delay: '0s', duration: '6.8s' },
  { emoji: '⭐', left: '16%', delay: '1.2s', duration: '6.2s' },
  { emoji: '🎉', left: '84%', delay: '0.5s', duration: '7.2s' },
  { emoji: '🎈', left: '92%', delay: '1.8s', duration: '6.5s' },
  { emoji: '🌟', left: '26%', delay: '2.4s', duration: '7.5s' },
  { emoji: '🎊', left: '74%', delay: '2.9s', duration: '6.9s' },
];

export const AllDoneModal: React.FC<AllDoneModalProps> = ({
  isOpen,
  kid,
  activeTimeOfDay,
  onClose,
  onResetRoutine,
  onOpenTreasureBox,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const cleanup = triggerGrandFinaleCelebration();
    return () => {
      cleanup();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isMorning = activeTimeOfDay === 'morning';

  const handleTrophyTap = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerPartyPopperPop({
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-done-title"
    >
      {/* Floating Celebration Balloons & Stars in the Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {CELEBRATION_BALLOONS.map((b, idx) => (
          <span
            key={idx}
            className="absolute bottom-0 text-3xl sm:text-4xl select-none animate-balloon-float"
            style={{
              left: b.left,
              animationDelay: b.delay,
              animationDuration: b.duration,
            }}
          >
            {b.emoji}
          </span>
        ))}
      </div>

      <div className="relative w-full max-w-md bg-white rounded-[2.5rem] p-6 sm:p-8 text-center shadow-2xl border-4 border-amber-300 animate-pop-check z-10">
        {/* Rotating Sunburst Rays Behind the Trophy */}
        <div className="relative flex items-center justify-center -mt-16 mb-4">
          <div className="absolute w-36 h-36 rounded-full bg-gradient-to-r from-amber-300/40 via-yellow-400/30 to-orange-400/40 blur-md animate-sunburst-spin pointer-events-none" />

          {/* Dancing Animated Trophy */}
          <button
            type="button"
            onClick={handleTrophyTap}
            title="Tap for more confetti!"
            aria-label="Tap trophy for confetti party"
            className="relative w-26 h-26 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 flex items-center justify-center shadow-2xl border-4 border-white cursor-pointer select-none animate-trophy-dance animate-rainbow-pulse group transition-transform active:scale-95"
          >
            <Trophy className="w-13 h-13 text-white drop-shadow-md group-hover:scale-110 transition-transform" />
            <span className="absolute -bottom-1 text-xs bg-amber-950/80 text-amber-200 px-2 py-0.5 rounded-full font-bold opacity-0 group-hover:opacity-100 transition-opacity">
              Tap me! 🎉
            </span>
          </button>
        </div>

        {/* Kid Avatar & Badge with Crown */}
        <div className="inline-flex items-center gap-2.5 bg-amber-50 border-2 border-amber-200 px-4 py-1.5 rounded-full mb-3 shadow-xs">
          <div className="relative">
            <span className="absolute -top-2.5 -right-1 text-sm select-none animate-wiggle">
              👑
            </span>
            <img
              src={kid.avatarUrl}
              alt={kid.name}
              className="w-8 h-8 rounded-full object-cover border-2 border-amber-300"
            />
          </div>
          <span className="text-sm font-bold text-amber-950 font-display">
            {kid.name}&apos;s {isMorning ? 'Morning' : 'Evening'} Routine
          </span>
        </div>

        <h2
          id="all-done-title"
          className="text-2xl sm:text-3xl font-black font-display text-slate-900 mb-2"
        >
          Hooray! All Done! 🎉
        </h2>

        <p className="text-slate-600 text-sm sm:text-base font-medium mb-6 leading-relaxed">
          {isMorning
            ? `Amazing job, ${kid.name}! You finished every single task of your morning routine. Have a super magical day!`
            : `Wonderful job, ${kid.name}! You finished your entire evening routine. Time for cozy rest and sweet dreams! 🌙`}
        </p>

        {/* Action Buttons: Confetti Popping + Yay + Treasure Box + Reset */}
        <div className="flex flex-col gap-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={(e) => handleTrophyTap(e)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-sm cursor-pointer shadow-xs transition-all active:scale-95"
            >
              <PartyPopper className="w-4 h-4 text-amber-600" />
              <span>More Confetti! 🎊</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-sm shadow-md cursor-pointer transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Yay! Awesome!</span>
            </button>
          </div>

          {onOpenTreasureBox && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTreasureBox();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-amber-950 font-black text-xs sm:text-sm cursor-pointer shadow-xs transition-transform active:scale-95"
            >
              <Gift className="w-4 h-4" />
              <span>Open {kid.name}&apos;s Treasure Box 🎁</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onResetRoutine();
              onClose();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer transition-colors"
            title="Uncheck all items to start over"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset checkmarks</span>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1 text-[11px] font-semibold text-amber-600">
          <Sparkles className="w-3 h-3" />
          <span>
            {isMorning
              ? 'Switches to Evening Routine at 12:00 PM'
              : 'Resets to Morning Routine at 12:00 AM'}
          </span>
        </div>
      </div>
    </div>
  );
};
