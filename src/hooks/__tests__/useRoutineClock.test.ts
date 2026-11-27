import { describe, it, expect } from 'vitest';
import {
  getDateKey,
  getPeriodKey,
  getSystemTimeOfDay,
} from '../useRoutineClock';

describe('useRoutineClock time-of-day and auto-reset period keys', () => {
  it('returns morning from midnight (00:00) through 11:59 AM', () => {
    const midnight = new Date(2026, 9, 12, 0, 0, 0);
    const earlyMorning = new Date(2026, 9, 12, 7, 30, 0);
    const beforeNoon = new Date(2026, 9, 12, 11, 59, 59);

    expect(getSystemTimeOfDay(midnight)).toBe('morning');
    expect(getSystemTimeOfDay(earlyMorning)).toBe('morning');
    expect(getSystemTimeOfDay(beforeNoon)).toBe('morning');
  });

  it('switches to evening at midday (12:00 PM) through 11:59 PM', () => {
    const midday = new Date(2026, 9, 12, 12, 0, 0);
    const evening = new Date(2026, 9, 12, 18, 45, 0);
    const beforeMidnight = new Date(2026, 9, 12, 23, 59, 59);

    expect(getSystemTimeOfDay(midday)).toBe('evening');
    expect(getSystemTimeOfDay(evening)).toBe('evening');
    expect(getSystemTimeOfDay(beforeMidnight)).toBe('evening');
  });

  it('generates distinct period keys across midday and midnight transitions so checked items reset automatically', () => {
    const morningDate = new Date(2026, 9, 12, 11, 59, 0);
    const middayDate = new Date(2026, 9, 12, 12, 0, 0);
    const nextMidnightDate = new Date(2026, 9, 13, 0, 0, 0);

    const morningKey = getPeriodKey(morningDate);
    const eveningKey = getPeriodKey(middayDate);
    const nextMorningKey = getPeriodKey(nextMidnightDate);

    expect(getDateKey(morningDate)).toBe('2026-10-12');
    expect(morningKey).toBe('2026-10-12-morning');
    expect(eveningKey).toBe('2026-10-12-evening');
    expect(nextMorningKey).toBe('2026-10-13-morning');

    expect(morningKey).not.toBe(eveningKey);
    expect(eveningKey).not.toBe(nextMorningKey);
  });
});
