import { describe, it, expect } from 'vitest';
import {
  expandIntervalsForExecution,
  calculateTotalDuration,
  countTotalIntervals,
} from './intervals';
import type { Interval } from '@/types';

describe('expandIntervalsForExecution', () => {
  it('returns empty array for empty intervals', () => {
    const result = expandIntervalsForExecution([], 5);
    expect(result).toEqual([]);
  });

  it('expands a single interval without rest', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Work', durationSeconds: 30, repeatCount: 1 },
    ];
    const result = expandIntervalsForExecution(intervals, 0);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      intervalId: '1',
      name: 'Work',
      durationSeconds: 30,
      isRest: false,
      index: 1,
      repeatNumber: 1,
      totalRepeats: 1,
    });
  });

  it('expands repeated intervals', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Sprint', durationSeconds: 30, repeatCount: 3 },
    ];
    const result = expandIntervalsForExecution(intervals, 0);

    expect(result).toHaveLength(3);
    expect(result[0].repeatNumber).toBe(1);
    expect(result[1].repeatNumber).toBe(2);
    expect(result[2].repeatNumber).toBe(3);
    expect(result.every((r) => r.totalRepeats === 3)).toBe(true);
  });

  it('inserts rest periods between intervals', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Work', durationSeconds: 30, repeatCount: 2 },
    ];
    const result = expandIntervalsForExecution(intervals, 5);

    expect(result).toHaveLength(3); // Work, Rest, Work
    expect(result[0].isRest).toBe(false);
    expect(result[1].isRest).toBe(true);
    expect(result[1].durationSeconds).toBe(5);
    expect(result[2].isRest).toBe(false);
  });

  it('does not add rest after the last interval', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Work', durationSeconds: 30, repeatCount: 1 },
      { id: '2', name: 'Rest', durationSeconds: 60, repeatCount: 1 },
    ];
    const result = expandIntervalsForExecution(intervals, 10);

    expect(result).toHaveLength(3); // Work, Rest(10s), Rest(60s)
    expect(result[result.length - 1].isRest).toBe(false); // Last is the 60s interval, not auto-rest
  });

  it('handles HIIT workout example from PRD', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Warm Up', durationSeconds: 60, repeatCount: 1 },
      { id: '2', name: 'Sprint', durationSeconds: 30, repeatCount: 8 },
      { id: '3', name: 'Cool Down', durationSeconds: 90, repeatCount: 1 },
    ];
    const result = expandIntervalsForExecution(intervals, 5);

    // 1 warm-up + 7 rests (between 8 sprints) + 8 sprints + 1 rest (after sprints) + 1 rest (after warm-up) + 1 cool-down
    // Actually: WarmUp, Rest, Sprint1, Rest, Sprint2, Rest, Sprint3, Rest, Sprint4, Rest, Sprint5, Rest, Sprint6, Rest, Sprint7, Rest, Sprint8, Rest, CoolDown
    // = 1 + 1 + 8 + 8 + 1 = 19 entries (but rest is only between, not after last)
    // WarmUp (1), Rest, Sprint×8 with Rest×7 between, Rest after last sprint before cool-down, CoolDown
    // = 1 + 1 + 8 + 7 + 1 + 1 = 19
    
    const workIntervals = result.filter((r) => !r.isRest);
    const restIntervals = result.filter((r) => r.isRest);

    expect(workIntervals).toHaveLength(10); // 1 warm-up + 8 sprints + 1 cool-down
    expect(restIntervals).toHaveLength(9); // Rest between each of the 10 intervals
  });

  it('assigns sequential indices', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'A', durationSeconds: 10, repeatCount: 2 },
    ];
    const result = expandIntervalsForExecution(intervals, 5);

    expect(result.map((r) => r.index)).toEqual([1, 2, 3]);
  });
});

describe('calculateTotalDuration', () => {
  it('returns 0 for empty intervals', () => {
    expect(calculateTotalDuration([])).toBe(0);
  });

  it('calculates work time only (excludes rest)', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Work', durationSeconds: 30, repeatCount: 3 },
    ];
    // 3 × 30s work = 90s (rest is not included)
    expect(calculateTotalDuration(intervals)).toBe(90);
  });

  it('calculates HIIT workout work duration', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Warm Up', durationSeconds: 60, repeatCount: 1 },
      { id: '2', name: 'Sprint', durationSeconds: 30, repeatCount: 8 },
      { id: '3', name: 'Cool Down', durationSeconds: 90, repeatCount: 1 },
    ];
    // Work only: 60 + (30 × 8) + 90 = 60 + 240 + 90 = 390s
    expect(calculateTotalDuration(intervals)).toBe(390);
  });
});

describe('countTotalIntervals', () => {
  it('returns 0 for empty intervals', () => {
    expect(countTotalIntervals([])).toBe(0);
  });

  it('counts single interval', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Work', durationSeconds: 30, repeatCount: 1 },
    ];
    expect(countTotalIntervals(intervals)).toBe(1);
  });

  it('accounts for repeat counts', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Work', durationSeconds: 30, repeatCount: 5 },
    ];
    expect(countTotalIntervals(intervals)).toBe(5);
  });

  it('sums all intervals with repeats', () => {
    const intervals: Interval[] = [
      { id: '1', name: 'Warm Up', durationSeconds: 60, repeatCount: 1 },
      { id: '2', name: 'Sprint', durationSeconds: 30, repeatCount: 8 },
      { id: '3', name: 'Cool Down', durationSeconds: 90, repeatCount: 1 },
    ];
    expect(countTotalIntervals(intervals)).toBe(10);
  });
});
