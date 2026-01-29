import { useRef, useEffect, useState } from 'react';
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

export function useTimer({
  timerState,
  timeRemaining,
  isPaused,
  currentIntervalIndex,
  onTick,
  onComplete,
  onCountdownTick,
}: UseTimerOptions) {
  const frameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastTickRef = useRef<number>(timeRemaining);
  const lastCountdownBeepRef = useRef<number>(COUNTDOWN_SECONDS + 1);
  const lastDisplayedCountdownRef = useRef<number>(COUNTDOWN_SECONDS);

  // Countdown state (3-2-1 before timer starts)
  const [countdownRemaining, setCountdownRemaining] = useState(COUNTDOWN_SECONDS);
  const countdownStartRef = useRef<number>(0);
  
  // Memoize onCountdownTick to avoid dependency issues
  const onCountdownTickRef = useRef(onCountdownTick);
  onCountdownTickRef.current = onCountdownTick;

  // Handle countdown phase
  useEffect(() => {
    if (timerState !== 'countdown') return;

    countdownStartRef.current = performance.now();
    lastCountdownBeepRef.current = COUNTDOWN_SECONDS + 1;
    lastDisplayedCountdownRef.current = COUNTDOWN_SECONDS;
    setCountdownRemaining(COUNTDOWN_SECONDS);

    const tick = (timestamp: number) => {
      const elapsed = (timestamp - countdownStartRef.current) / 1000;
      const remaining = Math.ceil(COUNTDOWN_SECONDS - elapsed);

      if (remaining !== lastDisplayedCountdownRef.current && remaining >= 0) {
        lastDisplayedCountdownRef.current = remaining;
        setCountdownRemaining(remaining);
      }

      // Play beep when countdown number changes
      if (remaining < lastCountdownBeepRef.current && remaining > 0) {
        lastCountdownBeepRef.current = remaining;
        onCountdownTickRef.current?.();
      }

      if (remaining <= 0) {
        // Countdown complete, start the actual timer
        useStore.setState({ timerState: 'running' });
        return;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [timerState]); // Only depend on timerState

  // Track refs for callbacks to avoid dependency issues
  const onTickRef = useRef(onTick);
  const onCompleteRef = useRef(onComplete);
  onTickRef.current = onTick;
  onCompleteRef.current = onComplete;

  // Track current time remaining ref for accurate timing
  const currentTimeRef = useRef(timeRemaining);

  // Handle running/rest phase - restart when interval changes
  useEffect(() => {
    if (timerState !== 'running' && timerState !== 'rest') return;
    if (isPaused) return;

    // Reset timing state when interval changes or timer resumes
    startTimeRef.current = performance.now();
    lastTickRef.current = timeRemaining; // Use the actual timeRemaining value
    currentTimeRef.current = timeRemaining;
    lastCountdownBeepRef.current = 4; // Reset countdown beep tracker

    const tick = (timestamp: number) => {
      const elapsed = (timestamp - startTimeRef.current) / 1000;
      const newRemaining = Math.max(0, lastTickRef.current - elapsed);
      const roundedRemaining = Math.ceil(newRemaining);

      // Update time if changed
      if (roundedRemaining !== currentTimeRef.current) {
        currentTimeRef.current = roundedRemaining;
        onTickRef.current(roundedRemaining);
      }

      // Play countdown beeps in last 3 seconds
      if (roundedRemaining <= 3 && roundedRemaining > 0 && roundedRemaining < lastCountdownBeepRef.current) {
        lastCountdownBeepRef.current = roundedRemaining;
        onCountdownTickRef.current?.();
      }

      if (newRemaining <= 0) {
        onCompleteRef.current();
        return;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [timerState, isPaused, currentIntervalIndex, timeRemaining]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return { countdownRemaining };
}
