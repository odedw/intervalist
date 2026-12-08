import type { Interval, ExecutionInterval } from '@/types';

/**
 * Expands intervals with their repeat counts and inserts rest periods
 * to create a flat list of execution intervals.
 */
export function expandIntervalsForExecution(
  intervals: Interval[],
  restBetweenIntervals: number
): ExecutionInterval[] {
  const result: ExecutionInterval[] = [];
  let index = 1;

  for (let i = 0; i < intervals.length; i++) {
    const interval = intervals[i];

    for (let rep = 1; rep <= interval.repeatCount; rep++) {
      // Add the actual interval
      result.push({
        intervalId: interval.id,
        name: interval.name,
        durationSeconds: interval.durationSeconds,
        isRest: false,
        index: index++,
        repeatNumber: rep,
        totalRepeats: interval.repeatCount,
      });

      // Add rest period after each interval (except the very last one)
      const isLastIntervalOfSet = i === intervals.length - 1 && rep === interval.repeatCount;
      if (restBetweenIntervals > 0 && !isLastIntervalOfSet) {
        result.push({
          intervalId: 'rest',
          name: 'Rest',
          durationSeconds: restBetweenIntervals,
          isRest: true,
          index: index++,
          repeatNumber: 1,
          totalRepeats: 1,
        });
      }
    }
  }

  return result;
}

/**
 * Calculates the total duration of a set (work time only, excluding rest).
 */
export function calculateTotalDuration(
  intervals: Pick<Interval, 'durationSeconds' | 'repeatCount'>[],
  _restBetweenIntervals?: number
): number {
  if (intervals.length === 0) return 0;

  let totalDuration = 0;

  for (const interval of intervals) {
    totalDuration += interval.durationSeconds * interval.repeatCount;
  }

  return totalDuration;
}

/**
 * Counts the total number of non-rest intervals (accounting for repeats).
 */
export function countTotalIntervals(intervals: Pick<Interval, 'repeatCount'>[]): number {
  return intervals.reduce((sum, interval) => sum + interval.repeatCount, 0);
}
