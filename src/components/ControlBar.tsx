import { Button } from './ui';

interface ControlBarProps {
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onAbort: () => void;
  canGoPrevious?: boolean;
  canGoNext?: boolean;
}

export function ControlBar({
  isPaused,
  onPause,
  onResume,
  onPrevious,
  onNext,
  onAbort,
  canGoPrevious = true,
  canGoNext = true,
}: ControlBarProps) {
  return (
    <div className="flex items-center justify-between px-4 py-4 safe-area-bottom">
      {/* Abort button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onAbort}
        aria-label="Abort"
        className="text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </Button>

      {/* Center controls */}
      <div className="flex items-center gap-2">
        {/* Previous */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onPrevious}
          disabled={!canGoPrevious}
          aria-label="Previous interval"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </Button>

        {/* Play/Pause */}
        <Button
          variant="primary"
          size="icon"
          onClick={isPaused ? onResume : onPause}
          aria-label={isPaused ? 'Resume' : 'Pause'}
          className="w-14 h-14"
        >
          {isPaused ? (
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          )}
        </Button>

        {/* Next */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onNext}
          disabled={!canGoNext}
          aria-label="Next interval"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </Button>
      </div>

      {/* Placeholder for layout balance */}
      <div className="w-11" />
    </div>
  );
}
