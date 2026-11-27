import React from 'react';
import { Sparkles, ArrowRight, X, Volume2 } from 'lucide-react';
import { FeedbackMessage } from '../types/routine';
import { speakEncouragement } from '../utils/soundAndSpeech';

interface CelebrationToastProps {
  feedback: FeedbackMessage | null;
  onDismiss: () => void;
}

export const CelebrationToast: React.FC<CelebrationToastProps> = ({
  feedback,
  onDismiss,
}) => {
  if (!feedback) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-xl animate-pop-check"
    >
      <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-white rounded-3xl p-4 sm:p-5 shadow-2xl border-4 border-white flex items-center gap-4">
        {/* Sparkle Icon Badge */}
        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/30">
          <Sparkles className="w-8 h-8 text-amber-200 animate-spin" style={{ animationDuration: '6s' }} />
        </div>

        {/* Positive Praise & Next Task Prompt */}
        <div className="flex-1 min-w-0">
          <h4 className="text-lg sm:text-xl font-bold font-display leading-tight">
            {feedback.headline}
          </h4>
          <p className="text-sm sm:text-base text-emerald-50 font-medium mt-0.5 leading-snug">
            {feedback.subtext}
          </p>
        </div>

        {/* Next Item Mini Preview Card */}
        {feedback.nextItem && (
          <div className="hidden sm:flex items-center gap-2.5 bg-white/95 text-slate-800 px-3 py-2 rounded-2xl shrink-0 shadow-md">
            <img
              src={feedback.nextItem.imageUrl}
              alt={feedback.nextItem.title}
              className="w-11 h-11 rounded-xl object-cover border border-amber-200"
            />
            <div className="text-left pr-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-0.5">
                <span>Next Up</span>
                <ArrowRight className="w-3 h-3" />
              </div>
              <div className="text-xs font-bold font-display text-slate-900 max-w-[110px] truncate">
                {feedback.nextItem.title}
              </div>
            </div>
          </div>
        )}

        {/* Listen / Read Aloud Button */}
        <button
          type="button"
          onClick={() => {
            speakEncouragement(`${feedback.headline}. ${feedback.subtext}`);
          }}
          aria-label="Read encouragement aloud"
          title="Hear message aloud"
          className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0 transition-colors"
        >
          <Volume2 className="w-5 h-5" />
        </button>

        {/* Close Button */}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close message"
          className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
