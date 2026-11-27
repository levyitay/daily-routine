import React, { useEffect, useState } from 'react';

export type CelebrationKind =
  | 'rocket'
  | 'balloons'
  | 'stars'
  | 'stamp'
  | 'rainbow'
  | 'confetti';

export const ALL_CELEBRATION_KINDS: CelebrationKind[] = [
  'rocket',
  'balloons',
  'stars',
  'stamp',
  'rainbow',
  'confetti',
];

interface TaskCelebrationOverlayProps {
  celebration: { id: number; kind: CelebrationKind } | null;
  onFinished?: () => void;
}

export const TaskCelebrationOverlay: React.FC<TaskCelebrationOverlayProps> = ({
  celebration,
  onFinished,
}) => {
  const [current, setCurrent] = useState<{ id: number; kind: CelebrationKind } | null>(null);

  useEffect(() => {
    if (!celebration) {
      setCurrent(null);
      return;
    }

    setCurrent(celebration);
    const timer = window.setTimeout(() => {
      setCurrent(null);
      onFinished?.();
    }, 1600);

    return () => {
      window.clearTimeout(timer);
    };
  }, [celebration, onFinished]);

  if (!current) return null;

  return (
    <div
      key={current.id}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
    >
      {/* 1. ROCKET BLAST-OFF */}
      {current.kind === 'rocket' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative animate-rocket-fly">
            {/* Rocket ship with fiery thrusters */}
            <div className="relative flex flex-col items-center">
              <span className="text-7xl sm:text-8xl drop-shadow-[0_8px_20px_rgba(249,115,22,0.6)]">
                🚀
              </span>
              {/* Flame exhaust & stars */}
              <div className="absolute -bottom-8 flex flex-col items-center">
                <span className="text-3xl animate-bounce">🔥</span>
                <div className="flex gap-1 text-xs opacity-80">
                  <span className="text-amber-300">✨</span>
                  <span className="text-yellow-200">⭐</span>
                  <span className="text-orange-400">✨</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BALLOONS DRIFT */}
      {current.kind === 'balloons' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex items-center justify-center gap-3 animate-balloons-drift">
            {/* Balloon 1: Red */}
            <div className="flex flex-col items-center -translate-y-4">
              <span className="text-6xl sm:text-7xl drop-shadow-lg">🎈</span>
              <div className="w-0.5 h-8 bg-slate-400/60 -mt-1" />
            </div>
            {/* Balloon 2: Yellow */}
            <div className="flex flex-col items-center -translate-y-10">
              <span className="text-7xl sm:text-8xl drop-shadow-xl">🟡</span>
              <div className="w-0.5 h-12 bg-amber-400/70 -mt-2" />
            </div>
            {/* Balloon 3: Blue / Cyan */}
            <div className="flex flex-col items-center -translate-y-2">
              <span className="text-6xl sm:text-7xl drop-shadow-lg">🔵</span>
              <div className="w-0.5 h-9 bg-blue-400/60 -mt-1" />
            </div>
            {/* Balloon 4: Purple */}
            <div className="flex flex-col items-center -translate-y-7">
              <span className="text-6xl sm:text-7xl drop-shadow-lg">🟣</span>
              <div className="w-0.5 h-10 bg-purple-400/60 -mt-1" />
            </div>
            {/* Sparkles around balloons */}
            <div className="absolute -top-6 flex gap-4 text-xl animate-pulse">
              <span>✨</span>
              <span>🌟</span>
              <span>✨</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. GOLDEN STAR SHOWER */}
      {current.kind === 'stars' && (
        <div className="absolute inset-0">
          <div className="absolute left-[10%] top-0 animate-star-shower" style={{ animationDelay: '0ms' }}>
            <span className="text-6xl drop-shadow-[0_0_16px_rgba(250,204,21,0.9)]">⭐</span>
          </div>
          <div className="absolute left-[28%] top-0 animate-star-shower" style={{ animationDelay: '120ms' }}>
            <span className="text-7xl drop-shadow-[0_0_20px_rgba(251,191,36,0.95)]">🌟</span>
          </div>
          <div className="absolute left-[48%] top-0 animate-star-shower" style={{ animationDelay: '50ms' }}>
            <span className="text-8xl drop-shadow-[0_0_24px_rgba(250,204,21,1)]">⭐</span>
          </div>
          <div className="absolute left-[68%] top-0 animate-star-shower" style={{ animationDelay: '180ms' }}>
            <span className="text-7xl drop-shadow-[0_0_20px_rgba(251,191,36,0.95)]">🌟</span>
          </div>
          <div className="absolute left-[85%] top-0 animate-star-shower" style={{ animationDelay: '90ms' }}>
            <span className="text-6xl drop-shadow-[0_0_16px_rgba(250,204,21,0.9)]">⭐</span>
          </div>
          <div className="absolute left-[38%] top-0 animate-star-shower" style={{ animationDelay: '240ms' }}>
            <span className="text-5xl text-yellow-300 drop-shadow-md">✨</span>
          </div>
          <div className="absolute left-[60%] top-0 animate-star-shower" style={{ animationDelay: '210ms' }}>
            <span className="text-5xl text-amber-300 drop-shadow-md">💫</span>
          </div>
        </div>
      )}

      {/* 4. COMIC STAMP SLAM */}
      {current.kind === 'stamp' && (
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Shockwave expanding ring */}
          <div className="absolute w-44 h-44 rounded-full border-4 border-amber-400 bg-amber-400/20 animate-stamp-shockwave pointer-events-none" />

          {/* Stamp Badge */}
          <div className="relative animate-stamp-slam flex flex-col items-center">
            <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 p-2 sm:p-2.5 rounded-3xl shadow-2xl border-4 border-white transform -rotate-3">
              <div className="bg-white/95 rounded-2xl px-5 py-3 flex items-center gap-3 border-2 border-amber-200">
                <span className="text-5xl sm:text-6xl">👍</span>
                <div className="flex flex-col">
                  <span className="font-black text-xl sm:text-2xl text-amber-950 tracking-wider">
                    AWESOME!
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-orange-600">
                    GREAT JOB! ⭐
                  </span>
                </div>
              </div>
            </div>
            {/* Mini sparkle accents */}
            <div className="absolute -top-3 -right-3 text-3xl animate-bounce">
              💥
            </div>
          </div>
        </div>
      )}

      {/* 5. MAGIC RAINBOW */}
      {current.kind === 'rainbow' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative animate-rainbow-sweep flex flex-col items-center">
            {/* Glowing Rainbow emoji & clouds */}
            <div className="relative flex items-center justify-center">
              <span className="text-8xl sm:text-9xl drop-shadow-[0_10px_30px_rgba(56,189,248,0.7)]">
                🌈
              </span>
              <div className="absolute -left-6 bottom-1 text-4xl animate-pulse">
                ☁️
              </div>
              <div className="absolute -right-6 bottom-1 text-4xl animate-pulse">
                ☁️
              </div>
            </div>
            {/* Magical Stars floating under the rainbow */}
            <div className="flex items-center gap-4 -mt-3 text-2xl font-bold bg-white/90 backdrop-blur-xs px-4 py-1 rounded-full shadow-lg border border-purple-200 text-purple-900">
              <span>✨</span>
              <span>MAGICAL!</span>
              <span>✨</span>
            </div>
          </div>
        </div>
      )}

      {/* 6. PARTY STREAMERS / CONFETTI POPPER */}
      {current.kind === 'confetti' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative animate-stamp-slam flex flex-col items-center">
            <div className="flex items-center gap-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white font-black text-2xl sm:text-3xl px-6 py-3 rounded-full shadow-2xl border-4 border-white">
              <span className="text-4xl animate-bounce">🎉</span>
              <span>PARTY TIME!</span>
              <span className="text-4xl animate-bounce">🎊</span>
            </div>
            {/* Shower of mini emojis */}
            <div className="flex gap-4 mt-2 text-2xl animate-pulse">
              <span>🌟</span>
              <span>🎈</span>
              <span>⭐</span>
              <span>🥳</span>
              <span>🌟</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
