import { describe, it, expect } from 'vitest';
import {
  formatTime,
  formatDuration,
  parseTime,
  toSeconds,
  fromSeconds,
  isValidDuration,
} from './time';

describe('formatTime', () => {
  it('formats 0 seconds', () => {
    expect(formatTime(0)).toBe('0:00');
  });

  it('formats seconds only', () => {
    expect(formatTime(30)).toBe('0:30');
  });

  it('formats minutes and seconds', () => {
    expect(formatTime(90)).toBe('1:30');
  });

  it('pads seconds with leading zero', () => {
    expect(formatTime(65)).toBe('1:05');
  });

  it('formats large durations', () => {
    expect(formatTime(3599)).toBe('59:59');
  });

  it('handles exact minutes', () => {
    expect(formatTime(120)).toBe('2:00');
  });
});

describe('formatDuration', () => {
  it('formats seconds only', () => {
    expect(formatDuration(30)).toBe('30s');
  });

  it('formats minutes only', () => {
    expect(formatDuration(60)).toBe('1m');
    expect(formatDuration(120)).toBe('2m');
  });

  it('formats minutes and seconds', () => {
    expect(formatDuration(90)).toBe('1m 30s');
  });

  it('handles zero', () => {
    expect(formatDuration(0)).toBe('0s');
  });
});

describe('parseTime', () => {
  it('parses valid MM:SS format', () => {
    expect(parseTime('1:30')).toBe(90);
  });

  it('parses zero', () => {
    expect(parseTime('0:00')).toBe(0);
  });

  it('parses large values', () => {
    expect(parseTime('59:59')).toBe(3599);
  });

  it('returns null for invalid format', () => {
    expect(parseTime('invalid')).toBeNull();
    expect(parseTime('1:5')).toBeNull(); // seconds must be 2 digits
    expect(parseTime(':30')).toBeNull();
    expect(parseTime('1:')).toBeNull();
  });

  it('returns null for invalid seconds', () => {
    expect(parseTime('1:60')).toBeNull();
    expect(parseTime('1:99')).toBeNull();
  });
});

describe('toSeconds', () => {
  it('converts minutes and seconds', () => {
    expect(toSeconds(1, 30)).toBe(90);
  });

  it('handles zero', () => {
    expect(toSeconds(0, 0)).toBe(0);
  });

  it('handles minutes only', () => {
    expect(toSeconds(5, 0)).toBe(300);
  });

  it('handles seconds only', () => {
    expect(toSeconds(0, 45)).toBe(45);
  });
});

describe('fromSeconds', () => {
  it('converts total seconds to minutes and seconds', () => {
    expect(fromSeconds(90)).toEqual({ minutes: 1, seconds: 30 });
  });

  it('handles zero', () => {
    expect(fromSeconds(0)).toEqual({ minutes: 0, seconds: 0 });
  });

  it('handles exact minutes', () => {
    expect(fromSeconds(120)).toEqual({ minutes: 2, seconds: 0 });
  });

  it('handles seconds only', () => {
    expect(fromSeconds(45)).toEqual({ minutes: 0, seconds: 45 });
  });
});

describe('isValidDuration', () => {
  it('accepts valid durations', () => {
    expect(isValidDuration(10)).toBe(true);
    expect(isValidDuration(30)).toBe(true);
    expect(isValidDuration(3599)).toBe(true);
  });

  it('rejects durations below minimum', () => {
    expect(isValidDuration(9)).toBe(false);
    expect(isValidDuration(0)).toBe(false);
  });

  it('rejects durations above maximum', () => {
    expect(isValidDuration(3600)).toBe(false);
  });

  it('rejects non-integers', () => {
    expect(isValidDuration(30.5)).toBe(false);
  });

  it('accepts custom min/max', () => {
    expect(isValidDuration(5, 5, 10)).toBe(true);
    expect(isValidDuration(4, 5, 10)).toBe(false);
  });
});
