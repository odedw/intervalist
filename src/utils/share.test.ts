import { describe, it, expect } from 'vitest';
import type { TimerSet } from '@/types';
import { encodeSets, decodeSets, extractPayload } from './share';

const makeSet = (name: string): TimerSet => ({
  id: 'id-' + name,
  name,
  restBetweenIntervals: 15,
  intervals: [
    { id: 'a', name: 'Work', durationSeconds: 40, repeatCount: 8 },
    { id: 'b', name: 'Plank', durationSeconds: 60, repeatCount: 1 },
  ],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

describe('share codec', () => {
  it('round-trips sets without ids or timestamps', async () => {
    const payload = await encodeSets([makeSet('Tabata'), makeSet('Core ✓')]);
    expect(payload).toMatch(/^[A-Za-z0-9_-]+$/);

    const sets = await decodeSets(payload);
    expect(sets).toEqual([
      {
        name: 'Tabata',
        restBetweenIntervals: 15,
        intervals: [
          { name: 'Work', durationSeconds: 40, repeatCount: 8 },
          { name: 'Plank', durationSeconds: 60, repeatCount: 1 },
        ],
      },
      expect.objectContaining({ name: 'Core ✓' }),
    ]);
  });

  it('stays small enough for a QR code with many sets', async () => {
    const sets = Array.from({ length: 20 }, (_, i) => makeSet(`Workout ${i}`));
    const payload = await encodeSets(sets);
    expect(payload.length).toBeLessThan(1000);
  });

  it('rejects garbage', async () => {
    await expect(decodeSets('not-a-real-code')).rejects.toThrow();
  });

  it('clamps out-of-range values', async () => {
    const set = makeSet('X');
    set.intervals[0].durationSeconds = 1;
    set.intervals[0].repeatCount = 0;
    const [decoded] = await decodeSets(await encodeSets([set]));
    expect(decoded.intervals[0]).toEqual({ name: 'Work', durationSeconds: 10, repeatCount: 1 });
  });
});

describe('extractPayload', () => {
  it('reads the hash of an import URL', () => {
    expect(extractPayload('https://x.dev/intervalist/import#abc_-1')).toBe('abc_-1');
  });

  it('accepts a bare payload', () => {
    expect(extractPayload('abc_-1')).toBe('abc_-1');
  });

  it('rejects other URLs', () => {
    expect(extractPayload('https://example.com/#abc')).toBeNull();
    expect(extractPayload('https://example.com/page')).toBeNull();
  });
});
