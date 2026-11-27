import React, { useState } from 'react';
import {
  X,
  Lock,
  Sparkles,
  Volume2,
  Gift,
  CheckCircle2,
} from 'lucide-react';
import { CollectibleToken, KidProfile } from '../types/routine';
import {
  COLLECTIBLE_TOKENS,
  RARITY_CONFIG,
  TASKS_PER_TOKEN,
} from '../data/collectibleTokens';
import { speakEncouragement, playSuccessChime } from '../utils/soundAndSpeech';

interface TokenCollectionModalProps {
  isOpen: boolean;
  kid: KidProfile;
  totalTasksCompleted: number;
  unlockedTokenIds: string[];
  soundEnabled: boolean;
  voiceEnabled: boolean;
  onClose: () => void;
}

export const TokenCollectionModal: React.FC<TokenCollectionModalProps> = ({
  isOpen,
  kid,
  totalTasksCompleted,
  unlockedTokenIds,
  soundEnabled,
  voiceEnabled,
  onClose,
}) => {
  const [selectedToken, setSelectedToken] = useState<CollectibleToken | null>(
    null
  );
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked' | 'locked'>(
    'all'
  );

  if (!isOpen) return null;

  // Unlocked check: either explicitly in unlockedTokenIds or milestone met
  const isTokenUnlocked = (token: CollectibleToken) =>
    unlockedTokenIds.includes(token.id) ||
    totalTasksCompleted >= token.requiredTasks;

  const unlockedCount = COLLECTIBLE_TOKENS.filter(isTokenUnlocked).length;
  const nextToken =
    COLLECTIBLE_TOKENS.find((t) => !isTokenUnlocked(t)) ?? null;
  const tasksUntilNext = nextToken
    ? Math.max(0, nextToken.requiredTasks - totalTasksCompleted)
    : 0;

  // Compute progress in current 15-task bucket
  const prevThreshold = nextToken
    ? nextToken.requiredTasks - TASKS_PER_TOKEN
    : COLLECTIBLE_TOKENS[COLLECTIBLE_TOKENS.length - 1].requiredTasks;
  const bucketProgress = nextToken
    ? Math.max(0, totalTasksCompleted - prevThreshold)
    : TASKS_PER_TOKEN;
  const bucketPercent = nextToken
    ? Math.min(100, Math.round((bucketProgress / TASKS_PER_TOKEN) * 100))
    : 100;

  const filteredTokens = COLLECTIBLE_TOKENS.filter((token) => {
    const unlocked = isTokenUnlocked(token);
    if (filterMode === 'unlocked') return unlocked;
    if (filterMode === 'locked') return !unlocked;
    return true;
  });

  const handleSelectToken = (token: CollectibleToken) => {
    setSelectedToken(token);
    const unlocked = isTokenUnlocked(token);
    if (unlocked) {
      if (soundEnabled) {
        playSuccessChime(false);
      }
      if (voiceEnabled) {
        speakEncouragement(`${token.name}! ${token.description}. ${token.story}`);
      }
    }
  };

  const handleReadStory = (token: CollectibleToken) => {
    speakEncouragement(`${token.name}! ${token.description}. ${token.story}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-[2.5rem] p-4 sm:p-6 shadow-2xl border-4 border-amber-300 my-auto flex flex-col max-h-[90vh]">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-amber-100">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center shadow-md border-2 border-white shrink-0">
              <Gift className="w-6 h-6 text-white" />
              <span className="absolute -top-1.5 -right-1 text-xs animate-wiggle">
                👑
              </span>
            </div>
            <div>
              <h2
                id="collection-title"
                className="text-lg sm:text-2xl font-black font-display text-slate-900 leading-tight"
              >
                {kid.name}&apos;s Treasure Box
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-bold text-amber-700">
                  {unlockedCount} / {COLLECTIBLE_TOKENS.length} Tokens Collected
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  • Total Tasks: {totalTasksCompleted} ⭐
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close treasure box"
            className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Toward Next Token Banner */}
        <div className="my-3 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border border-amber-200 rounded-2xl p-3 shrink-0">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-amber-950 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {nextToken ? (
                <>
                  Next Token:{' '}
                  <span className="text-amber-800 font-extrabold">
                    {nextToken.name} ({nextToken.icon})
                  </span>
                </>
              ) : (
                `All ${COLLECTIBLE_TOKENS.length} Tokens Collected! 🎉`
              )}
            </span>
            <span className="text-xs text-amber-700">
              {nextToken ? `${tasksUntilNext} tasks left` : 'Grand Champion!'}
            </span>
          </div>

          <div className="w-full h-3 bg-amber-200/80 rounded-full overflow-hidden border border-amber-300/60">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${bucketPercent}%` }}
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 mb-3 shrink-0">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              filterMode === 'all'
                ? 'bg-amber-400 text-amber-950 shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({COLLECTIBLE_TOKENS.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('unlocked')}
            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              filterMode === 'unlocked'
                ? 'bg-emerald-500 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            My Tokens ({unlockedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('locked')}
            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              filterMode === 'locked'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Locked ({COLLECTIBLE_TOKENS.length - unlockedCount})
          </button>
        </div>

        {/* Scrollable Token Grid */}
        <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {filteredTokens.map((token) => {
            const unlocked = isTokenUnlocked(token);
            const rarityStyle = RARITY_CONFIG[token.rarity];
            const isSelected = selectedToken?.id === token.id;

            return (
              <button
                key={token.id}
                type="button"
                onClick={() => handleSelectToken(token)}
                className={`relative rounded-2xl p-3 text-left border-2 transition-all cursor-pointer flex flex-col justify-between select-none ${
                  isSelected ? 'ring-3 ring-amber-400 scale-[1.02]' : ''
                } ${
                  unlocked
                    ? `${rarityStyle.bg} ${rarityStyle.border} shadow-xs hover:shadow-md`
                    : 'bg-slate-50 border-slate-200 opacity-65'
                }`}
              >
                {/* Milestone Badge in Top Corner */}
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                      unlocked
                        ? rarityStyle.badge
                        : 'bg-slate-200 text-slate-600 border-slate-300'
                    }`}
                  >
                    {token.rarity}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">
                    ⭐ {token.requiredTasks}
                  </span>
                </div>

                {/* Token Icon / Silhouette */}
                <div className="my-1.5 flex items-center justify-center h-16 sm:h-18">
                  {unlocked ? (
                    <span className="text-4xl sm:text-5xl drop-shadow select-none animate-float-slow">
                      {token.icon}
                    </span>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-slate-200 text-slate-400 flex items-center justify-center">
                      <Lock className="w-6 h-6" />
                    </div>
                  )}
                </div>

                {/* Name & Status */}
                <div>
                  <h4 className="text-xs sm:text-sm font-bold font-display text-slate-900 truncate leading-tight">
                    {unlocked ? token.name : 'Mystery Token'}
                  </h4>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">
                    {unlocked ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Unlocked!
                      </span>
                    ) : (
                      `${token.requiredTasks} tasks needed`
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Token Spotlight Drawer / Modal Detail */}
        {selectedToken && (
          <div className="mt-3 bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 sm:p-4 shrink-0 shadow-md animate-pop-check">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white border-2 border-amber-300 flex items-center justify-center shadow-xs shrink-0 text-3xl">
                  {isTokenUnlocked(selectedToken) ? selectedToken.icon : '🔒'}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm sm:text-base font-black font-display text-slate-900">
                      {isTokenUnlocked(selectedToken)
                        ? selectedToken.name
                        : `Locked: ${selectedToken.name}`}
                    </h3>
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.2 rounded-full border ${
                        RARITY_CONFIG[selectedToken.rarity].badge
                      }`}
                    >
                      {selectedToken.rarity}
                    </span>
                  </div>

                  <p className="text-xs text-amber-700 font-semibold mt-0.5">
                    {selectedToken.category} • Unlocks at {selectedToken.requiredTasks} total tasks
                  </p>

                  <p className="text-xs text-slate-700 mt-1 leading-snug">
                    {isTokenUnlocked(selectedToken)
                      ? selectedToken.description
                      : `Complete ${Math.max(
                          0,
                          selectedToken.requiredTasks - totalTasksCompleted
                        )} more routine tasks to unlock this token!`}
                  </p>

                  {isTokenUnlocked(selectedToken) && (
                    <p className="text-[11px] text-slate-600 mt-1 italic leading-snug">
                      &ldquo;{selectedToken.story}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 shrink-0">
                {isTokenUnlocked(selectedToken) && (
                  <button
                    type="button"
                    onClick={() => handleReadStory(selectedToken)}
                    title="Read token story aloud"
                    className="p-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 cursor-pointer shadow-xs transition-colors flex items-center gap-1 text-xs font-bold"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Listen</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedToken(null)}
                  className="p-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-600 cursor-pointer transition-colors text-xs self-end"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
