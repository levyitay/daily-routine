import React, { useState, useRef } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { RoutineCatalogItem, RoutineTimeOfDay } from '../types/routine';

interface RoutineCardProps {
  item: RoutineCatalogItem;
  stepNumber: number;
  isCompleted: boolean;
  isNextUp: boolean;
  activeTimeOfDay: RoutineTimeOfDay;
  onToggle: (
    item: RoutineCatalogItem,
    nextCompletedState: boolean,
    cardRect?: DOMRect | null
  ) => void;
}

interface CheerBadge {
  text: string;
  emoji: string;
  gradientClass: string;
}

const CHEER_BADGES: CheerBadge[] = [
  { text: '+1', emoji: '⭐', gradientClass: 'from-amber-400 to-yellow-300 text-amber-950' },
  { text: 'SUPER!', emoji: '🎉', gradientClass: 'from-pink-500 to-rose-400 text-white' },
  { text: 'ZOOM!', emoji: '🚀', gradientClass: 'from-blue-500 to-cyan-400 text-white' },
  { text: 'MAGIC!', emoji: '🦄', gradientClass: 'from-purple-500 to-fuchsia-400 text-white' },
  { text: 'ROCKSTAR!', emoji: '🎸', gradientClass: 'from-orange-500 to-amber-400 text-white' },
  { text: 'BRAVO!', emoji: '🦁', gradientClass: 'from-emerald-500 to-teal-400 text-white' },
  { text: 'YES!', emoji: '⚡', gradientClass: 'from-yellow-400 to-amber-500 text-amber-950' },
  { text: 'GREAT!', emoji: '🎈', gradientClass: 'from-sky-400 to-blue-500 text-white' },
];

const CARD_ANIMATION_CLASSES = [
  'animate-card-hop',
  'animate-card-twist',
  'animate-card-rubber',
  'animate-card-jiggle',
  'animate-card-heartbeat',
];

export const RoutineCard: React.FC<RoutineCardProps> = ({
  item,
  stepNumber,
  isCompleted,
  isNextUp,
  activeTimeOfDay,
  onToggle,
}) => {
  const [activeAnimationClass, setActiveAnimationClass] = useState<string | null>(null);
  const [currentCheerBadge, setCurrentCheerBadge] = useState<CheerBadge>(CHEER_BADGES[0]);
  const checkTimerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const isMorning = activeTimeOfDay === 'morning';

  const handleCardClick = () => {
    const nextState = !isCompleted;
    const rect = cardRef.current?.getBoundingClientRect() ?? null;
    if (nextState) {
      const randomAnim =
        CARD_ANIMATION_CLASSES[
          Math.floor(Math.random() * CARD_ANIMATION_CLASSES.length)
        ];
      const randomBadge =
        CHEER_BADGES[Math.floor(Math.random() * CHEER_BADGES.length)];

      setActiveAnimationClass(randomAnim);
      setCurrentCheerBadge(randomBadge);

      if (checkTimerRef.current) {
        window.clearTimeout(checkTimerRef.current);
      }
      checkTimerRef.current = window.setTimeout(() => {
        setActiveAnimationClass(null);
      }, 950);
    } else {
      if (checkTimerRef.current) {
        window.clearTimeout(checkTimerRef.current);
      }
      setActiveAnimationClass(null);
    }
    onToggle(item, nextState, rect);
  };

  const isAnimating = Boolean(activeAnimationClass);

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={handleCardClick}
      aria-pressed={isCompleted}
      className={`group relative w-full text-left rounded-2xl p-2 sm:p-2.5 transition-all duration-200 border-2 cursor-pointer select-none flex flex-col justify-between overflow-hidden ${
        activeAnimationClass ?? ''
      } ${
        isCompleted
          ? isMorning
            ? 'bg-emerald-50/95 border-emerald-400 shadow-xs'
            : 'bg-emerald-950/90 border-emerald-400 text-white shadow-xs'
          : isNextUp
          ? isMorning
            ? 'bg-white border-amber-400 shadow-md ring-2 ring-amber-300/40'
            : 'bg-indigo-900/90 border-amber-400 shadow-md ring-2 ring-amber-400/30 text-white'
          : isMorning
          ? 'bg-white/95 border-amber-200/80 shadow-xs hover:border-amber-300'
          : 'bg-indigo-950/85 border-indigo-800 shadow-xs hover:border-indigo-600 text-indigo-50'
      }`}
    >
      {/* Floating Random Cheer Badge when completed */}
      {isAnimating && (
        <div
          className={`absolute -top-1.5 right-2 z-30 pointer-events-none flex items-center gap-1 bg-gradient-to-r ${currentCheerBadge.gradientClass} font-black text-xs px-2.5 py-1 rounded-full shadow-lg border-2 border-white animate-badge-float`}
        >
          <span>{currentCheerBadge.text}</span>
          <span className="text-sm">{currentCheerBadge.emoji}</span>
        </div>
      )}

      {/* Compact Illustration Frame with Overlaid Step & Status Badges */}
      <div
        className={`relative w-full h-24 sm:h-28 md:h-32 rounded-xl overflow-hidden mb-1.5 border transition-transform duration-200 bg-[#FDF6E2] ${
          isCompleted
            ? 'border-emerald-300'
            : isMorning
            ? 'border-amber-100'
            : 'border-indigo-800'
        }`}
      >
        <img
          src={item.imageUrl}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-contain"
        />

        {/* Shimmer light beam sweep when completed */}
        {isAnimating && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-15">
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-shimmer-sweep" />
          </div>
        )}

        {/* Step Number Pill in Top-Left Corner */}
        <span
          className={`absolute top-1.5 left-1.5 w-6 h-6 rounded-lg flex items-center justify-center font-display font-bold text-xs shadow-xs ${
            isCompleted
              ? 'bg-emerald-500 text-white'
              : isNextUp
              ? 'bg-amber-400 text-amber-950'
              : 'bg-white/90 text-slate-800 border border-amber-200'
          }`}
        >
          {stepNumber}
        </span>

        {/* Next Up Badge in Top-Right Corner */}
        {!isCompleted && isNextUp && (
          <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950 shadow-xs">
            <Sparkles className="w-2.5 h-2.5" />
            Next
          </span>
        )}

        {/* Completed Check Overlay on Image */}
        {isCompleted && (
          <div className="absolute inset-0 bg-emerald-500/20 backdrop-blur-[0.5px] flex items-center justify-center">
            <div className="relative">
              {isAnimating && (
                <div className="absolute -inset-2 rounded-full border-2 border-amber-300 animate-ping opacity-75" />
              )}
              <div
                className={`w-11 h-11 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-white ${
                  isAnimating ? 'animate-pop-check' : ''
                }`}
              >
                <Check className="w-6 h-6 stroke-[3.5]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Compact Title & Check Button Row */}
      <div className="w-full flex items-center justify-between gap-1.5 px-0.5">
        <h3
          className={`text-xs sm:text-sm font-bold font-display leading-tight truncate ${
            isCompleted
              ? isMorning
                ? 'text-emerald-900'
                : 'text-emerald-200'
              : isMorning
              ? 'text-slate-800'
              : 'text-white'
          }`}
        >
          {item.title}
        </h3>

        {/* Compact Tactile Check Circle */}
        <div
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 transition-all border ${
            isCompleted
              ? 'bg-emerald-500 border-emerald-600 text-white'
              : isMorning
              ? 'bg-amber-50 border-amber-300 text-amber-500 group-hover:bg-amber-400 group-hover:text-white'
              : 'bg-indigo-900/90 border-indigo-600 text-indigo-300 group-hover:bg-amber-400 group-hover:text-amber-950'
          }`}
        >
          <Check
            className={`w-4 h-4 ${
              isCompleted ? 'stroke-[3]' : 'stroke-[2.5]'
            }`}
          />
        </div>
      </div>
    </button>
  );
};
