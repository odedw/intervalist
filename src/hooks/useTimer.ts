import { useRef, useEffect, useState, useCallback } from 'react';
import type { TimerState } from '@/types';
import { COUNTDOWN_SECONDS } from '@/types';
import { useStore } from '@/store';

interface UseTimerOptions {
  timerState: TimerState;
  timeRemaining: number;
  isPaused: boolean;
  currentIntervalIndex: number;
  onTick: (time: number) => void;
  onComplete: () => void;
  onCountdownTick?: () => void;
}

/**
 * Rock-solid timer hook using absolute time tracking.
 * 
 * Key design principles:
 * 1. Use absolute timestamps, not accumulated deltas (prevents drift)
 * 2. Track beeps with a Set to prevent double-beeping
 * 3. Don't restart timer loop when displayed time changes
 * 4. Handle pause by accumulating pause duration
 * 5. Use both RAF for smooth display + setInterval as mobile backup
 */
export function useTimer({
  timerState,
  timeRemaining,
  isPaused,
  currentIntervalIndex,
  onTick,
  onComplete,
  onCountdownTick,
}: UseTimerOptions) {
  // Countdown state (3-2-1 before timer starts)
  const [countdownRemaining, setCountdownRemaining] = useState(COUNTDOWN_SECONDS);

  // === REFS FOR STABLE CALLBACKS ===
  const onTickRef = useRef(onTick);
  const onCompleteRef = useRef(onComplete);
  const onCountdownTickRef = useRef(onCountdownTick);
  
  // Keep callback refs up to date
  useEffect(() => {
    onTickRef.current = onTick;
    onCompleteRef.current = onComplete;
    onCountdownTickRef.current = onCountdownTick;
  });

  // === ANIMATION FRAME / INTERVAL REFS ===
  const rafRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // === COUNTDOWN PHASE STATE ===
  const countdownStartRef = useRef<number>(0);
  const countdownBeepedRef = useRef<Set<number>>(new Set());

  // === MAIN TIMER STATE ===
  // Absolute timestamp when this interval started running
  const intervalStartTimeRef = useRef<number>(0);
  // The initial duration when the interval started (in seconds)
  const intervalDurationRef = useRef<number>(0);
  // Total accumulated pause time (in ms)
  const totalPausedMsRef = useRef<number>(0);
  // Timestamp when pause started (0 if not paused)
  const pauseStartRef = useRef<number>(0);
  // Set of seconds that have already beeped (for end-of-interval beeps)
  const beepedSecondsRef = useRef<Set<number>>(new Set());
  // Last displayed second (to avoid unnecessary updates)
  const lastDisplayedSecondRef = useRef<number>(-1);
  // Whether the timer has completed (to prevent double-completion)
  const hasCompletedRef = useRef<boolean>(false);
  // Track interval index to detect changes
  const lastIntervalIndexRef = useRef<number>(-1);

  // === CLEANUP HELPER ===
  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // === COUNTDOWN PHASE ===
  useEffect(() => {
    if (timerState !== 'countdown') {
      return;
    }

    // Initialize countdown
    countdownStartRef.current = performance.now();
    countdownBeepedRef.current = new Set();
    setCountdownRemaining(COUNTDOWN_SECONDS);

    const tick = () => {
      const now = performance.now();
      const elapsedSeconds = (now - countdownStartRef.current) / 1000;
      const remaining = Math.ceil(COUNTDOWN_SECONDS - elapsedSeconds);
      const clampedRemaining = Math.max(0, Math.min(COUNTDOWN_SECONDS, remaining));

      // Update display
      setCountdownRemaining(clampedRemaining);

      // Play beep for each second (3, 2, 1) - only once per second
      if (clampedRemaining > 0 && clampedRemaining <= COUNTDOWN_SECONDS) {
        if (!countdownBeepedRef.current.has(clampedRemaining)) {
          countdownBeepedRef.current.add(clampedRemaining);
          onCountdownTickRef.current?.();
        }
      }

      // Check if countdown complete
      if (elapsedSeconds >= COUNTDOWN_SECONDS) {
        cleanup();
        useStore.setState({ timerState: 'running' });
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return cleanup;
  }, [timerState, cleanup]);

  // === MAIN TIMER PHASE ===
  useEffect(() => {
    const isRunning = timerState === 'running' || timerState === 'rest';
    if (!isRunning) {
      return;
    }

    // Detect interval change - reset all state
    const intervalChanged = lastIntervalIndexRef.current !== currentIntervalIndex;
    lastIntervalIndexRef.current = currentIntervalIndex;

    if (intervalChanged) {
      // New interval: reset all timing state
      intervalStartTimeRef.current = performance.now();
      intervalDurationRef.current = timeRemaining;
      totalPausedMsRef.current = 0;
      pauseStartRef.current = 0;
      beepedSecondsRef.current = new Set();
      lastDisplayedSecondRef.current = -1;
      hasCompletedRef.current = false;
    }

    // Handle pause state change
    if (isPaused) {
      // Record when pause started (if not already paused)
      if (pauseStartRef.current === 0) {
        pauseStartRef.current = performance.now();
      }
      cleanup();
      return;
    } else if (pauseStartRef.current > 0) {
      // Resuming from pause: accumulate the pause duration
      totalPausedMsRef.current += performance.now() - pauseStartRef.current;
      pauseStartRef.current = 0;
    }

    // Calculate remaining time from absolute values
    const calculateRemaining = (): number => {
      const now = performance.now();
      const activeMs = now - intervalStartTimeRef.current - totalPausedMsRef.current;
      const activeSeconds = activeMs / 1000;
      return Math.max(0, intervalDurationRef.current - activeSeconds);
    };

    const tick = () => {
      if (hasCompletedRef.current) return;

      const preciseRemaining = calculateRemaining();
      // Use Math.ceil for display (shows "1" until truly 0)
      const displaySeconds = Math.ceil(preciseRemaining);

      // Update display only when the displayed second changes
      if (displaySeconds !== lastDisplayedSecondRef.current) {
        lastDisplayedSecondRef.current = displaySeconds;
        onTickRef.current(displaySeconds);
      }

      // Play countdown beeps in last 3 seconds (3, 2, 1)
      // Only beep when we first enter each second
      if (displaySeconds > 0 && displaySeconds <= 3) {
        if (!beepedSecondsRef.current.has(displaySeconds)) {
          beepedSecondsRef.current.add(displaySeconds);
          onCountdownTickRef.current?.();
        }
      }

      // Check for completion (use a small threshold to avoid floating point issues)
      if (preciseRemaining < 0.01) {
        hasCompletedRef.current = true;
        cleanup();
        // Ensure final display shows 0
        if (lastDisplayedSecondRef.current !== 0) {
          onTickRef.current(0);
        }
        onCompleteRef.current();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    // Start the animation frame loop
    rafRef.current = requestAnimationFrame(tick);

    // Also use setInterval as a backup for mobile browsers
    // (RAF may be throttled or paused when tab is not visible)
    intervalRef.current = setInterval(() => {
      if (hasCompletedRef.current) return;
      
      const preciseRemaining = calculateRemaining();
      const displaySeconds = Math.ceil(preciseRemaining);

      if (displaySeconds !== lastDisplayedSecondRef.current) {
        lastDisplayedSecondRef.current = displaySeconds;
        onTickRef.current(displaySeconds);
      }

      if (displaySeconds > 0 && displaySeconds <= 3) {
        if (!beepedSecondsRef.current.has(displaySeconds)) {
          beepedSecondsRef.current.add(displaySeconds);
          onCountdownTickRef.current?.();
        }
      }

      if (preciseRemaining < 0.01) {
        hasCompletedRef.current = true;
        cleanup();
        if (lastDisplayedSecondRef.current !== 0) {
          onTickRef.current(0);
        }
        onCompleteRef.current();
      }
    }, 250); // 4 times per second is enough for backup

    return cleanup;
  }, [timerState, isPaused, currentIntervalIndex, cleanup]);

  // Handle external timeRemaining changes (skip forward/backward)
  // This is separate from the main timer loop to avoid feedback loops
  useEffect(() => {
    const isRunning = timerState === 'running' || timerState === 'rest';
    if (!isRunning) return;
    
    // If timeRemaining changed externally (e.g., skip), reset the interval timing
    // But only if it's a significant change (not just a tick)
    const currentCalculated = intervalDurationRef.current > 0
      ? intervalDurationRef.current - 
        (performance.now() - intervalStartTimeRef.current - totalPausedMsRef.current) / 1000
      : 0;
    
    const diff = Math.abs(timeRemaining - currentCalculated);
    
    // If the difference is more than 2 seconds, this is likely a skip operation
    if (diff > 2 && intervalDurationRef.current > 0) {
      // Reset timing to match the new timeRemaining
      intervalStartTimeRef.current = performance.now();
      intervalDurationRef.current = timeRemaining;
      totalPausedMsRef.current = 0;
      lastDisplayedSecondRef.current = -1;
      hasCompletedRef.current = false;
      
      // Reset beeps based on new time
      beepedSecondsRef.current = new Set();
      // Pre-mark beeps for seconds already passed
      for (let s = 1; s <= 3; s++) {
        if (timeRemaining < s) {
          beepedSecondsRef.current.add(s);
        }
      }
    }
  }, [timeRemaining, timerState]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return { countdownRemaining };
}
