import React from 'react';
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  MessageCircleHeart,
  Settings,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { RoutineTimeOfDay } from '../types/routine';

interface HeaderProps {
  activeTimeOfDay: RoutineTimeOfDay;
  systemTimeOfDay: RoutineTimeOfDay;
  formattedTime: string;
  nextTransitionLabel: string;
  isManualOverride: boolean;
  onSelectTimeOfDay: (mode: RoutineTimeOfDay | null) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onOpenEditMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTimeOfDay,
  systemTimeOfDay,
  formattedTime,
  isManualOverride,
  onSelectTimeOfDay,
  soundEnabled,
  onToggleSound,
  voiceEnabled,
  onToggleVoice,
  onOpenEditMode,
}) => {
  const isMorning = activeTimeOfDay === 'morning';

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-500 border-b ${
        isMorning
          ? 'bg-[#FFFDF7]/95 border-amber-200/80 text-slate-800'
          : 'bg-[#1E1B4B]/95 border-indigo-800/80 text-indigo-50'
      } backdrop-blur-md`}
    >
      <div className="w-full px-3 py-2 flex items-center justify-between gap-2">
        {/* Compact Brand & Routine Mode Title */}
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-2xs border shrink-0 ${
              isMorning
                ? 'bg-gradient-to-br from-amber-300 to-orange-400 border-amber-200 text-white'
                : 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-400 text-amber-200'
            }`}
          >
            {isMorning ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base sm:text-xl font-bold tracking-tight font-display truncate">
                {isMorning ? 'Morning Routine' : 'Evening Routine'}
              </h1>
              <span
                className={`hidden sm:inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-full items-center gap-1 ${
                  isMorning
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-indigo-900/90 text-indigo-200 border border-indigo-700'
                }`}
              >
                <Clock className="w-3 h-3" />
                {formattedTime}
              </span>
              {isManualOverride && (
                <button
                  type="button"
                  onClick={() => onSelectTimeOfDay(null)}
                  className="inline-flex items-center gap-0.5 text-[11px] underline font-semibold text-amber-500 hover:text-amber-400 cursor-pointer"
                  title="Return to automatic time-of-day mode"
                >
                  <RotateCcw className="w-3 h-3" />
                  Auto
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls: Morning/Evening Switcher, Sound/Voice, and Parent Edit Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Morning / Evening Toggle Pill */}
          <div
            className={`inline-flex rounded-xl p-0.5 border ${
              isMorning
                ? 'bg-amber-100/70 border-amber-200'
                : 'bg-indigo-950/80 border-indigo-800'
            }`}
            role="group"
            aria-label="Routine time of day"
          >
            <button
              type="button"
              onClick={() =>
                onSelectTimeOfDay(
                  systemTimeOfDay === 'morning' ? null : 'morning'
                )
              }
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isMorning
                  ? 'bg-white text-amber-900 shadow-2xs'
                  : 'text-indigo-300 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden xs:inline">Morning</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onSelectTimeOfDay(
                  systemTimeOfDay === 'evening' ? null : 'evening'
                )
              }
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                !isMorning
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden xs:inline">Evening</span>
            </button>
          </div>

          {/* Sound Chimes Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Sound effects ON' : 'Sound effects OFF'}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer ${
              soundEnabled
                ? isMorning
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                : isMorning
                ? 'bg-slate-100 border-slate-200 text-slate-400'
                : 'bg-indigo-950/50 border-indigo-800 text-indigo-400'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Voice Encouragement Toggle */}
          <button
            type="button"
            onClick={onToggleVoice}
            title={
              voiceEnabled
                ? 'Spoken encouragement ON'
                : 'Spoken encouragement OFF'
            }
            aria-label="Toggle spoken voice encouragement"
            className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              voiceEnabled
                ? isMorning
                  ? 'bg-sky-50 border-sky-300 text-sky-800'
                  : 'bg-sky-950/70 border-sky-700 text-sky-200'
                : isMorning
                ? 'bg-slate-100 border-slate-200 text-slate-400'
                : 'bg-indigo-950/50 border-indigo-800 text-indigo-400'
            }`}
          >
            <MessageCircleHeart className="w-4 h-4" />
            <span className="hidden md:inline">
              {voiceEnabled ? 'Voice' : 'Muted'}
            </span>
          </button>

          {/* Parent Edit Mode Button */}
          <button
            type="button"
            onClick={onOpenEditMode}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl font-bold text-xs border transition-all cursor-pointer shadow-2xs ${
              isMorning
                ? 'bg-white hover:bg-amber-50 border-slate-300 text-slate-700'
                : 'bg-indigo-900/80 hover:bg-indigo-800 border-indigo-700 text-indigo-100'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Edit</span>
          </button>
        </div>
      </div>
    </header>
  );
};
