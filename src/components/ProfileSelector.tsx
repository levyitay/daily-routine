import React from 'react';
import { Star, UserPlus, CheckCircle2, RotateCcw, PartyPopper, Gift } from 'lucide-react';
import { KidProfile, RoutineTimeOfDay } from '../types/routine';
import { KID_THEME_PALETTES } from '../data/defaultRoutines';

interface ProfileSelectorProps {
  kids: KidProfile[];
  activeKidId: string;
  activeTimeOfDay: RoutineTimeOfDay;
  getKidProgress: (kid: KidProfile) => { completed: number; total: number };
  onSelectKid: (kidId: string) => void;
  onAddKidClick: () => void;
  onResetActiveKid: () => void;
  onCelebrateClick: () => void;
  onOpenTreasureBox: () => void;
  unlockedTokensCount: number;
}

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  kids,
  activeKidId,
  activeTimeOfDay,
  getKidProgress,
  onSelectKid,
  onAddKidClick,
  onResetActiveKid,
  onCelebrateClick,
  onOpenTreasureBox,
  unlockedTokensCount,
}) => {
  const isMorning = activeTimeOfDay === 'morning';
  const activeKid = kids.find((k) => k.id === activeKidId) ?? kids[0];
  const activeProgress = getKidProgress(activeKid);
  const progressPercent =
    activeProgress.total > 0
      ? Math.round((activeProgress.completed / activeProgress.total) * 100)
      : 0;

  return (
    <section
      aria-label="Select Kid Profile"
      className="w-full px-3 pt-2 pb-1"
    >
      {/* Compact Kid Switcher + Inline Actions Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          {kids.map((kid) => {
            const isSelected = kid.id === activeKidId;
            const palette =
              KID_THEME_PALETTES[kid.themeColor] ?? KID_THEME_PALETTES.sunshine;
            const { completed, total } = getKidProgress(kid);
            const isAllDone = total > 0 && completed === total;

            return (
              <button
                key={kid.id}
                type="button"
                onClick={() => onSelectKid(kid.id)}
                className={`group relative flex items-center gap-2 px-2.5 py-1.5 rounded-2xl border-2 transition-all duration-200 cursor-pointer shrink-0 ${
                  isSelected
                    ? `${palette.bgSoft} ${palette.border} ring-2 ${palette.ring}/30 shadow-xs`
                    : isMorning
                    ? 'bg-white/85 border-slate-200/90 hover:border-amber-300'
                    : 'bg-indigo-950/75 border-indigo-800/80 text-indigo-100'
                }`}
              >
                {/* Kid Avatar Circle */}
                <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border-2 border-white shadow-2xs shrink-0 bg-amber-100">
                  <img
                    src={kid.avatarUrl}
                    alt={kid.name}
                    className="w-full h-full object-cover"
                  />
                  {isAllDone && (
                    <div className="absolute inset-0 bg-emerald-500/25 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-white drop-shadow" />
                    </div>
                  )}
                </div>

                {/* Kid Name & Star Counter */}
                <div className="text-left pr-0.5">
                  <div
                    className={`text-sm sm:text-base font-bold font-display leading-none ${
                      isSelected
                        ? palette.text
                        : isMorning
                        ? 'text-slate-800'
                        : 'text-white'
                    }`}
                  >
                    {kid.name}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span
                      className={`inline-flex items-center gap-0.5 text-[11px] font-bold px-1.5 py-0.2 rounded-full ${
                        isAllDone
                          ? 'bg-emerald-500 text-white'
                          : isSelected
                          ? 'bg-white/90 text-slate-800'
                          : isMorning
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-indigo-900 text-indigo-200'
                      }`}
                    >
                      <Star
                        className={`w-3 h-3 ${
                          isAllDone
                            ? 'fill-amber-200 text-amber-200'
                            : 'fill-amber-400 text-amber-400'
                        }`}
                      />
                      {completed}/{total}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Add Kid Profile Shortcut */}
          <button
            type="button"
            onClick={onAddKidClick}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl border-2 border-dashed transition-all cursor-pointer shrink-0 ${
              isMorning
                ? 'border-amber-300/90 text-amber-800 hover:bg-amber-50/80'
                : 'border-indigo-700 text-indigo-200 hover:bg-indigo-900/50'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span className="font-bold text-xs">Add Kid</span>
          </button>
        </div>

        {/* Quick Reset / Celebrate / Tokens Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Treasure Box / Tokens Button */}
          <button
            type="button"
            onClick={onOpenTreasureBox}
            title="View collected tokens and figurines"
            aria-label={`Tokens: ${unlockedTokensCount}`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl font-bold text-xs border transition-all cursor-pointer shadow-2xs ${
              isMorning
                ? 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950'
                : 'bg-indigo-900/90 hover:bg-indigo-800 border-indigo-700 text-amber-200'
            }`}
          >
            <Gift className="w-4 h-4 text-amber-500 animate-wiggle" />
            <span>{unlockedTokensCount}</span>
          </button>

          {activeProgress.completed === activeProgress.total &&
            activeProgress.total > 0 && (
              <button
                type="button"
                onClick={onCelebrateClick}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-slate-950 font-bold text-xs shadow-2xs cursor-pointer animate-wiggle"
              >
                <PartyPopper className="w-3.5 h-3.5 text-amber-900" />
                <span className="hidden sm:inline">Celebrate! 🎉</span>
              </button>
            )}
          {activeProgress.completed > 0 && (
            <button
              type="button"
              onClick={onResetActiveKid}
              title="Reset checked tasks"
              className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                isMorning
                  ? 'bg-white/80 hover:bg-white border-slate-200 text-slate-600'
                  : 'bg-indigo-950/70 hover:bg-indigo-900 border-indigo-700 text-indigo-200'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Slim Progress Bar */}
      <div className="mt-1.5">
        <div
          className={`w-full h-2.5 rounded-full overflow-hidden ${
            isMorning
              ? 'bg-amber-100/80 border border-amber-200/70'
              : 'bg-indigo-950 border border-indigo-800'
          }`}
        >
          <div
            className={`h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-500 transition-all duration-500 ${
              progressPercent === 100 ? 'animate-shine-pulse' : ''
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
};
