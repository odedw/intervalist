import { useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, selectCurrentInterval, selectTotalIntervals, selectCurrentIntervalNumber } from '@/store';
import { CircularProgress } from './ui';
import { ControlBar } from './ControlBar';
import { CompletionScreen } from './CompletionScreen';
import { formatTime } from '@/utils/time';
import { useTimer } from '@/hooks/useTimer';
import { useAudio } from '@/hooks/useAudio';
import { useWakeLock } from '@/hooks/useWakeLock';

export function TimerScreen() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    timerState,
    timeRemaining,
    isPaused,
    executionIntervals,
    currentIntervalIndex,
    currentSetId,
    initializeTimer,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    nextInterval,
    previousInterval,
    setTimeRemaining,
  } = useStore();

  const currentInterval = useStore(selectCurrentInterval);
  const totalIntervals = useStore(selectTotalIntervals);
  const currentIntervalNumber = useStore(selectCurrentIntervalNumber);
  const set = useStore((state) => state.sets.find((s) => s.id === id));
  const audioEnabled = useStore((state) => state.preferences.audioEnabled);

  const { playBeep, playComplete } = useAudio();
  const { acquire: acquireWakeLock, release: releaseWakeLock } = useWakeLock();

  // Initialize timer if not already initialized
  useEffect(() => {
    if (id && currentSetId !== id) {
      initializeTimer(id);
    }
  }, [id, currentSetId, initializeTimer]);

  // Start the countdown when first loaded
  useEffect(() => {
    if (timerState === 'idle' && executionIntervals.length > 0) {
      startTimer();
    }
  }, [timerState, executionIntervals.length, startTimer]);

  // Acquire wake lock when timer is active
  useEffect(() => {
    if (timerState !== 'idle' && timerState !== 'complete') {
      acquireWakeLock();
    }
    return () => {
      releaseWakeLock();
    };
  }, [timerState, acquireWakeLock, releaseWakeLock]);

  // Handle interval completion
  const handleIntervalComplete = useCallback(() => {
    if (currentIntervalIndex < executionIntervals.length - 1) {
      nextInterval();
    } else {
      // Timer complete
      if (audioEnabled) {
        playComplete();
      }
      useStore.setState({ timerState: 'complete' });
    }
  }, [currentIntervalIndex, executionIntervals.length, nextInterval, audioEnabled, playComplete]);

  // Handle countdown beep (no sound during rest periods)
  const handleCountdownBeep = useCallback(() => {
    if (audioEnabled && !currentInterval?.isRest) {
      playBeep();
    }
  }, [audioEnabled, playBeep, currentInterval?.isRest]);

  // Use the timer hook
  const { countdownRemaining } = useTimer({
    timerState,
    timeRemaining,
    isPaused,
    currentIntervalIndex,
    onTick: setTimeRemaining,
    onComplete: handleIntervalComplete,
    onCountdownTick: handleCountdownBeep,
  });

  const handleAbort = () => {
    stopTimer();
    navigate(`/set/${id}`);
  };

  const handlePause = () => {
    pauseTimer();
  };

  const handleResume = () => {
    resumeTimer();
  };

  // Show completion screen
  if (timerState === 'complete') {
    return <CompletionScreen setId={id!} setName={set?.name || 'Workout'} />;
  }

  // Show countdown screen
  if (timerState === 'countdown') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-slate-50">
        <p className="text-xl text-slate-400 mb-4">Get Ready</p>
        <div className="text-9xl font-bold timer-display">{countdownRemaining}</div>
        <CountdownButton
          className="mt-8 text-slate-400"
          onClick={handleAbort}
        >
          Cancel
        </CountdownButton>
      </div>
    );
  }

  if (!currentInterval) {
    return null;
  }

  const progress = currentInterval.durationSeconds > 0
    ? 1 - timeRemaining / currentInterval.durationSeconds
    : 0;

  const isRest = currentInterval.isRest;

  return (
    <div className={`min-h-screen flex flex-col ${isRest ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-slate-50 dark:bg-slate-900'}`}>
      {/* Header */}
      <header className="px-4 py-3 flex items-center justify-center">
        <span className={`text-base font-semibold ${isRest ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
          {currentIntervalNumber} of {totalIntervals}
        </span>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <CircularProgress
          progress={progress}
          size={280}
          strokeWidth={16}
          progressColor={isRest ? 'stroke-emerald-500 dark:stroke-emerald-400' : 'stroke-indigo-500 dark:stroke-indigo-400'}
          backgroundColor={isRest ? 'stroke-emerald-200 dark:stroke-emerald-900/50' : 'stroke-slate-200 dark:stroke-slate-700'}
        >
          <div className="text-center w-full">
            <p className={`text-lg font-medium mb-2 ${isRest ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}`}>
              {currentInterval.name}
              {!isRest && currentInterval.totalRepeats > 1 && (
                <span className="text-slate-400 dark:text-slate-500 ml-1">
                  ({currentInterval.repeatNumber}/{currentInterval.totalRepeats})
                </span>
              )}
            </p>
            <p className={`text-5xl timer-display ${isRest ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-slate-50'}`}>
              {formatTime(timeRemaining)}
            </p>
          </div>
        </CircularProgress>

        {/* Paused indicator */}
        {isPaused && (
          <div className="mt-6 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-medium">
            Paused
          </div>
        )}
      </main>

      {/* Control bar */}
      <ControlBar
        isPaused={isPaused}
        onPause={handlePause}
        onResume={handleResume}
        onPrevious={previousInterval}
        onNext={nextInterval}
        onAbort={handleAbort}
        canGoPrevious={currentIntervalIndex > 0 || timeRemaining < (currentInterval?.durationSeconds ?? 0) - 3}
        canGoNext={currentIntervalIndex < executionIntervals.length - 1}
      />
    </div>
  );
}

// Inline Button for countdown screen
function CountdownButton({ className, onClick, children }: {
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg ${className}`}
    >
      {children}
    </button>
  );
}
