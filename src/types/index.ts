/**
 * Represents a single timed segment within a set.
 */
export interface Interval {
  /** Unique identifier for the interval */
  id: string;
  /** User-defined label (e.g., "Work", "Sprint", "Hold") */
  name: string;
  /** Duration in seconds (minimum 10 seconds, maximum 3599 seconds) */
  durationSeconds: number;
  /** Number of times this interval repeats (≥1) */
  repeatCount: number;
}

/**
 * Represents a named collection of intervals that run sequentially.
 */
export interface TimerSet {
  /** Unique identifier for the set */
  id: string;
  /** User-defined title for the set */
  name: string;
  /** Global rest time (in seconds) between each interval, 0 = no rest */
  restBetweenIntervals: number;
  /** Ordered list of interval definitions */
  intervals: Interval[];
  /** ISO timestamp when the set was created */
  createdAt: string;
  /** ISO timestamp when the set was last updated */
  updatedAt: string;
}

/**
 * User preferences stored in localStorage.
 */
export interface Preferences {
  /** Whether audio cues are enabled */
  audioEnabled: boolean;
  /** Volume level from 0 to 1 */
  volume: number;
}

/**
 * Timer execution states.
 */
export type TimerState =
  | 'idle'
  | 'countdown'
  | 'running'
  | 'paused'
  | 'rest'
  | 'complete';

/**
 * Represents an expanded interval for execution (after expanding repeats).
 */
export interface ExecutionInterval {
  /** Original interval ID */
  intervalId: string;
  /** Interval name */
  name: string;
  /** Duration in seconds */
  durationSeconds: number;
  /** Whether this is a rest period */
  isRest: boolean;
  /** 1-based index within the execution sequence */
  index: number;
  /** Repeat number (1-based) if part of a repeated interval */
  repeatNumber: number;
  /** Total repeats for this interval */
  totalRepeats: number;
}

/**
 * LocalStorage schema for the entire app state.
 */
export interface StorageSchema {
  sets: TimerSet[];
  preferences: Preferences;
}

// Constants
export const MIN_INTERVAL_DURATION = 10; // seconds
export const MAX_INTERVAL_DURATION = 3599; // 59:59 in seconds
export const MIN_REPEAT_COUNT = 1;
export const DEFAULT_REST_DURATION = 0;
export const COUNTDOWN_SECONDS = 3;
