/**
 * Formats seconds into MM:SS format.
 */
export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Formats seconds into a human-readable duration string.
 * Examples: "30s", "1m 30s", "5m"
 */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds}s`;
  }

  if (seconds === 0) {
    return `${minutes}m`;
  }

  return `${minutes}m ${seconds}s`;
}

/**
 * Parses a MM:SS string into total seconds.
 * Returns null if the input is invalid.
 */
export function parseTime(timeString: string): number | null {
  const match = timeString.match(/^(\d+):(\d{2})$/);
  if (!match) return null;

  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);

  if (seconds >= 60) return null;

  return minutes * 60 + seconds;
}

/**
 * Converts minutes and seconds to total seconds.
 */
export function toSeconds(minutes: number, seconds: number): number {
  return minutes * 60 + seconds;
}

/**
 * Converts total seconds to minutes and seconds.
 */
export function fromSeconds(totalSeconds: number): { minutes: number; seconds: number } {
  return {
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  };
}

/**
 * Validates that a duration is within the allowed range.
 */
export function isValidDuration(
  seconds: number,
  minSeconds: number = 10,
  maxSeconds: number = 3599
): boolean {
  return seconds >= minSeconds && seconds <= maxSeconds && Number.isInteger(seconds);
}
