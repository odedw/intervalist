import { describe, it, expect } from 'vitest';
import type { Interval, TimerSet, Preferences, ExecutionInterval, TimerState } from './index';
import {
  MIN_INTERVAL_DURATION,
  MAX_INTERVAL_DURATION,
  MIN_REPEAT_COUNT,
  DEFAULT_REST_DURATION,
  COUNTDOWN_SECONDS,
} from './index';

describe('Type constants', () => {
  it('has correct minimum interval duration', () => {
    expect(MIN_INTERVAL_DURATION).toBe(10);
  });

  it('has correct maximum interval duration (59:59)', () => {
    expect(MAX_INTERVAL_DURATION).toBe(3599);
  });

  it('has correct minimum repeat count', () => {
    expect(MIN_REPEAT_COUNT).toBe(1);
  });

  it('has correct default rest duration', () => {
    expect(DEFAULT_REST_DURATION).toBe(0);
  });

  it('has correct countdown seconds', () => {
    expect(COUNTDOWN_SECONDS).toBe(3);
  });
});

describe('Interval type', () => {
  it('can create a valid interval object', () => {
    const interval: Interval = {
      id: 'test-id',
      name: 'Sprint',
      durationSeconds: 30,
      repeatCount: 8,
    };

    expect(interval.id).toBe('test-id');
    expect(interval.name).toBe('Sprint');
    expect(interval.durationSeconds).toBe(30);
    expect(interval.repeatCount).toBe(8);
  });
});

describe('TimerSet type', () => {
  it('can create a valid timer set object', () => {
    const timerSet: TimerSet = {
      id: 'set-id',
      name: 'HIIT Workout',
      restBetweenIntervals: 5,
      intervals: [
        { id: '1', name: 'Warm Up', durationSeconds: 60, repeatCount: 1 },
        { id: '2', name: 'Sprint', durationSeconds: 30, repeatCount: 8 },
        { id: '3', name: 'Cool Down', durationSeconds: 90, repeatCount: 1 },
      ],
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    expect(timerSet.name).toBe('HIIT Workout');
    expect(timerSet.intervals).toHaveLength(3);
    expect(timerSet.restBetweenIntervals).toBe(5);
  });
});

describe('Preferences type', () => {
  it('can create valid preferences object', () => {
    const preferences: Preferences = {
      audioEnabled: true,
      volume: 0.8,
    };

    expect(preferences.audioEnabled).toBe(true);
    expect(preferences.volume).toBe(0.8);
  });
});

describe('ExecutionInterval type', () => {
  it('can create a valid execution interval', () => {
    const execInterval: ExecutionInterval = {
      intervalId: 'int-1',
      name: 'Sprint',
      durationSeconds: 30,
      isRest: false,
      index: 1,
      repeatNumber: 1,
      totalRepeats: 8,
    };

    expect(execInterval.isRest).toBe(false);
    expect(execInterval.repeatNumber).toBe(1);
  });

  it('can create a rest execution interval', () => {
    const restInterval: ExecutionInterval = {
      intervalId: 'rest',
      name: 'Rest',
      durationSeconds: 5,
      isRest: true,
      index: 2,
      repeatNumber: 1,
      totalRepeats: 1,
    };

    expect(restInterval.isRest).toBe(true);
  });
});

describe('TimerState type', () => {
  it('accepts all valid timer states', () => {
    const states: TimerState[] = ['idle', 'countdown', 'running', 'paused', 'rest', 'complete'];
    expect(states).toHaveLength(6);
  });
});
