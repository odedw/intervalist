import { useState, useEffect } from 'react';
import { fromSeconds, toSeconds, isValidDuration } from '@/utils/time';
import { MIN_INTERVAL_DURATION, MAX_INTERVAL_DURATION } from '@/types';

interface DurationPickerProps {
  /** Duration in seconds */
  value: number;
  /** Called when the duration changes */
  onChange: (seconds: number) => void;
  /** Minimum allowed duration in seconds */
  min?: number;
  /** Maximum allowed duration in seconds */
  max?: number;
  /** Label for the picker */
  label?: string;
}

export function DurationPicker({
  value,
  onChange,
  min = MIN_INTERVAL_DURATION,
  max = MAX_INTERVAL_DURATION,
  label,
}: DurationPickerProps) {
  const { minutes, seconds } = fromSeconds(value);
  const [localMinutes, setLocalMinutes] = useState(minutes.toString());
  const [localSeconds, setLocalSeconds] = useState(seconds.toString().padStart(2, '0'));

  useEffect(() => {
    const { minutes, seconds } = fromSeconds(value);
    setLocalMinutes(minutes.toString());
    setLocalSeconds(seconds.toString().padStart(2, '0'));
  }, [value]);

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMinutes = e.target.value;
    setLocalMinutes(newMinutes);

    const mins = parseInt(newMinutes, 10) || 0;
    const secs = parseInt(localSeconds, 10) || 0;
    const totalSeconds = toSeconds(mins, secs);

    if (isValidDuration(totalSeconds, min, max)) {
      onChange(totalSeconds);
    }
  };

  const handleSecondsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSeconds = e.target.value;
    setLocalSeconds(newSeconds);

    const mins = parseInt(localMinutes, 10) || 0;
    const secs = parseInt(newSeconds, 10) || 0;

    if (secs >= 60) return;

    const totalSeconds = toSeconds(mins, secs);
    if (isValidDuration(totalSeconds, min, max)) {
      onChange(totalSeconds);
    }
  };

  const handleBlur = () => {
    // Normalize values on blur
    const mins = Math.max(0, parseInt(localMinutes, 10) || 0);
    let secs = Math.max(0, Math.min(59, parseInt(localSeconds, 10) || 0));

    let totalSeconds = toSeconds(mins, secs);

    // Clamp to valid range
    totalSeconds = Math.max(min, Math.min(max, totalSeconds));

    const normalized = fromSeconds(totalSeconds);
    setLocalMinutes(normalized.minutes.toString());
    setLocalSeconds(normalized.seconds.toString().padStart(2, '0'));
    onChange(totalSeconds);
  };

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      )}
      <div className="flex items-center gap-1">
        <input
          type="number"
          min="0"
          max="59"
          value={localMinutes}
          onChange={handleMinutesChange}
          onBlur={handleBlur}
          className="w-16 px-3 py-2 text-center text-lg border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
          aria-label="Minutes"
        />
        <span className="text-2xl font-bold text-slate-400 dark:text-slate-500">:</span>
        <input
          type="number"
          min="0"
          max="59"
          value={localSeconds}
          onChange={handleSecondsChange}
          onBlur={handleBlur}
          className="w-16 px-3 py-2 text-center text-lg border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
          aria-label="Seconds"
        />
      </div>
    </div>
  );
}
