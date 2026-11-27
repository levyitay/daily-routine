import { useEffect, useState } from 'react';
import { RoutineTimeOfDay } from '../types/routine';

export interface RoutineClockState {
  /** Actual time of day based on system clock (00:00-11:59 = morning, 12:00-23:59 = evening) */
  systemTimeOfDay: RoutineTimeOfDay;
  /** Currently viewed routine mode (follows systemTimeOfDay automatically on rollover, or can be manually previewed) */
  activeTimeOfDay: RoutineTimeOfDay;
  /** Unique key for the current active date + mode, e.g. "2026-10-12-morning" */
  activePeriodKey: string;
  /** Formatted local date string YYYY-MM-DD */
  dateKey: string;
  /** Formatted clock display e.g. "12:05 PM" */
  formattedTime: string;
  /** Next automatic transition description e.g. "Switches to Morning at Midnight (12:00 AM)" */
  nextTransitionLabel: string;
  /** Manually switch between morning/evening view (resets automatically at midday/midnight rollover) */
  setManualTimeOfDay: (mode: RoutineTimeOfDay | null) => void;
  isManualOverride: boolean;
}

export function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getSystemTimeOfDay(date: Date): RoutineTimeOfDay {
  const hours = date.getHours();
  // 00:00 (midnight) through 11:59 is morning; 12:00 (midday) through 23:59 is evening
  return hours < 12 ? 'morning' : 'evening';
}

export function getPeriodKey(date: Date, mode?: RoutineTimeOfDay): string {
  const dateKey = getDateKey(date);
  const timeOfDay = mode ?? getSystemTimeOfDay(date);
  return `${dateKey}-${timeOfDay}`;
}

export function useRoutineClock(customNowProvider?: () => Date): RoutineClockState {
  const getNow = customNowProvider ?? (() => new Date());

  const [now, setNow] = useState<Date>(() => getNow());
  const [lastSystemPeriodKey, setLastSystemPeriodKey] = useState<string>(() =>
    getPeriodKey(getNow())
  );
  const [manualOverride, setManualOverride] = useState<RoutineTimeOfDay | null>(null);

  useEffect(() => {
    const checkClock = () => {
      const current = getNow();
      setNow(current);
      const currentSystemPeriodKey = getPeriodKey(current);
      setLastSystemPeriodKey((prevKey) => {
        if (prevKey !== currentSystemPeriodKey) {
          // Automatic midday (12:00) or midnight (00:00) transition occurred!
          // Clear any manual override so the app automatically switches & resets.
          setManualOverride(null);
          return currentSystemPeriodKey;
        }
        return prevKey;
      });
    };

    const interval = window.setInterval(checkClock, 10_000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkClock();
      }
    };
    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', checkClock);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', checkClock);
    };
  }, [customNowProvider]);

  const systemTimeOfDay = getSystemTimeOfDay(now);
  const activeTimeOfDay = manualOverride ?? systemTimeOfDay;
  const dateKey = getDateKey(now);
  const activePeriodKey = getPeriodKey(now, activeTimeOfDay);

  const formattedTime = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const nextTransitionLabel =
    systemTimeOfDay === 'morning'
      ? 'Auto-switches to Evening at 12:00 PM (Midday)'
      : 'Auto-resets to Morning at 12:00 AM (Midnight)';

  // Suppress unused warning for lastSystemPeriodKey state reader
  void lastSystemPeriodKey;

  return {
    systemTimeOfDay,
    activeTimeOfDay,
    activePeriodKey,
    dateKey,
    formattedTime,
    nextTransitionLabel,
    setManualTimeOfDay: setManualOverride,
    isManualOverride: manualOverride !== null && manualOverride !== systemTimeOfDay,
  };
}
