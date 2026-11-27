import { FeedbackMessage, RoutineCatalogItem } from '../types/routine';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a cheerful rising chime when a kid completes a routine item,
 * with unique musical motifs matching each celebration animation!
 */
export function playSuccessChime(
  isGrandFinale = false,
  celebrationKind?: 'rocket' | 'balloons' | 'stars' | 'stamp' | 'rainbow' | 'confetti'
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  let notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  let noteType: OscillatorType = 'triangle';
  let noteDuration = 0.085;

  if (isGrandFinale) {
    notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5, E5, G5, C6, E6
  } else if (celebrationKind === 'rocket') {
    // Rising chromatic power-up scale
    notes = [440, 554.37, 659.25, 880, 1108.73];
    noteType = 'sawtooth';
    noteDuration = 0.07;
  } else if (celebrationKind === 'balloons') {
    // Playful buoyant high notes
    notes = [659.25, 783.99, 987.77, 1318.51];
    noteType = 'sine';
    noteDuration = 0.09;
  } else if (celebrationKind === 'stars') {
    // Shimmering music box twinkle
    notes = [783.99, 987.77, 1174.66, 1567.98];
    noteType = 'triangle';
    noteDuration = 0.075;
  } else if (celebrationKind === 'stamp') {
    // Satisfying solid punchy triad
    notes = [392.0, 523.25, 783.99, 1046.5];
    noteType = 'triangle';
    noteDuration = 0.08;
  } else if (celebrationKind === 'rainbow') {
    // Dreamy harp glissando
    notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    noteType = 'sine';
    noteDuration = 0.065;
  } else if (celebrationKind === 'confetti') {
    // Brass fanfare
    notes = [523.25, 659.25, 783.99, 1046.5];
    noteType = 'triangle';
    noteDuration = 0.085;
  }

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = noteType;
    osc.frequency.setValueAtTime(freq, now + idx * noteDuration);

    const peakVolume = noteType === 'sawtooth' ? 0.12 : 0.22;
    gain.gain.setValueAtTime(0.001, now + idx * noteDuration);
    gain.gain.exponentialRampToValueAtTime(
      peakVolume,
      now + idx * noteDuration + 0.025
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + idx * noteDuration + (isGrandFinale ? 0.45 : 0.32)
    );

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * noteDuration);
    osc.stop(now + idx * noteDuration + (isGrandFinale ? 0.48 : 0.35));
  });
}

/**
 * Plays a soft pop sound when unchecking or tapping UI controls
 */
export function playSoftPop(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(380, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.13);
}

// Retain active utterance in module scope to prevent Chrome/Safari garbage-collection bug
let activeUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const updateVoices = () => {
    try {
      cachedVoices = window.speechSynthesis.getVoices();
    } catch {
      // Ignore
    }
  };
  updateVoices();
  window.speechSynthesis.onvoiceschanged = updateVoices;
}

/**
 * Speaks encouraging text aloud using:
 * 1. Native Android TTS bridge (when running in Android APK)
 * 2. Browser Web Speech API with GC & voice-queue protection (when running in web browsers)
 */
export function speakEncouragement(rawText: string): void {
  if (!rawText) return;

  // Clean text: strip emojis, markdown, and symbols for natural spoken flow
  const cleanedText = rawText
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/[*_#~]/g, '')
    .replace(/([!?.])\s*\.+/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanedText) return;

  // 1. Android Native Text-to-Speech Bridge (Capacitor Android wrapper)
  const androidTTS = (
    window as unknown as {
      AndroidTTS?: {
        speak: (text: string) => void;
        stop: () => void;
        isAvailable?: () => boolean;
      };
    }
  ).AndroidTTS;

  if (androidTTS && typeof androidTTS.speak === 'function') {
    try {
      androidTTS.speak(cleanedText);
      return;
    } catch (err) {
      console.warn('AndroidTTS error, falling back to Web Speech:', err);
    }
  }

  // 2. Web Speech API fallback for desktop / mobile browsers
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    const synth = window.speechSynthesis;

    // Resume synth if stuck in paused state (common Chrome issue)
    if (synth.paused) {
      synth.resume();
    }

    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = 'en-US';
    utterance.rate = 0.95; // Friendly, clear pacing for young children
    utterance.pitch = 1.1; // Cheerful, warm tone

    if (cachedVoices.length === 0) {
      cachedVoices = synth.getVoices();
    }

    const preferredVoice = cachedVoices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.includes('Natural') ||
          v.name.includes('Samantha') ||
          v.name.includes('Google') ||
          v.name.includes('Alex') ||
          v.name.includes('Karen') ||
          v.default)
    ) || cachedVoices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    activeUtterance = utterance;

    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
    };

    utterance.onerror = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
    };

    // Chrome bug workaround: small delay after cancel() before calling speak()
    window.setTimeout(() => {
      try {
        synth.speak(utterance);
      } catch (e) {
        console.warn('Speech synthesis speak error:', e);
      }
    }, 45);
  } catch (err) {
    console.warn('speakEncouragement caught error:', err);
  }
}

export function stopSpeech(): void {
  const androidTTS = (
    window as unknown as {
      AndroidTTS?: { stop: () => void };
    }
  ).AndroidTTS;

  if (androidTTS && typeof androidTTS.stop === 'function') {
    try {
      androidTTS.stop();
    } catch {
      // Ignore
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
  activeUtterance = null;
}

const HEADLINE_PRAISES = [
  'Awesome Job',
  'Superstar',
  'Way to Go',
  'Fantastic',
  'You Did It',
  'High Five',
];

/**
 * Builds a contextual positive feedback message that celebrates the completed task
 * and encourages the child to continue with the remaining tasks.
 */
export function createEncouragementFeedback(
  kidName: string,
  completedItem: RoutineCatalogItem,
  remainingItems: RoutineCatalogItem[]
): FeedbackMessage {
  const praisePrefix =
    HEADLINE_PRAISES[Math.floor(Math.random() * HEADLINE_PRAISES.length)];
  const itemPhrase =
    completedItem.encouragementPhrases[
      Math.floor(Math.random() * completedItem.encouragementPhrases.length)
    ] || `Great job completing ${completedItem.title}!`;

  const remainingCount = remainingItems.length;
  const nextItem = remainingItems[0];

  if (remainingCount === 0) {
    return {
      id: `${completedItem.id}-${Date.now()}`,
      kidName,
      completedItemTitle: completedItem.title,
      headline: `Hooray, ${kidName}! All Done! 🎉`,
      subtext: `${itemPhrase} You finished every single part of your routine!`,
      remainingCount: 0,
    };
  }

  if (remainingCount === 1 && nextItem) {
    return {
      id: `${completedItem.id}-${Date.now()}`,
      kidName,
      completedItemTitle: completedItem.title,
      headline: `${praisePrefix}, ${kidName}! 🌟`,
      subtext: `${itemPhrase} Almost finished — just 1 last task left: ${nextItem.title}!`,
      nextItem,
      remainingCount,
    };
  }

  return {
    id: `${completedItem.id}-${Date.now()}`,
    kidName,
    completedItemTitle: completedItem.title,
    headline: `${praisePrefix}, ${kidName}! ✨`,
    subtext: `${itemPhrase} Keep going with the rest of your tasks — next up is ${nextItem.title}!`,
    nextItem,
    remainingCount,
  };
}
