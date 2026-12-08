import type { TimerSet } from '@/types';
import { MAX_INTERVAL_DURATION, MIN_INTERVAL_DURATION, MIN_REPEAT_COUNT } from '@/types';

/** A set as it travels in a QR code: no ids or timestamps. */
export type SharedSet = Pick<TimerSet, 'name' | 'restBetweenIntervals'> & {
  intervals: { name: string; durationSeconds: number; repeatCount: number }[];
};

const VERSION = 1;

/** Compact wire format: [version, [[name, rest, [[name, seconds, repeats], ...]], ...]] */
type WireInterval = [string, number, number];
type WireSet = [string, number, WireInterval[]];
type Wire = [number, WireSet[]];

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  writer.write(bytes as Uint8Array<ArrayBuffer>).catch(() => {});
  writer.close().catch(() => {});
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}

/** Encodes sets into a compact, URL-safe string. */
export async function encodeSets(sets: TimerSet[]): Promise<string> {
  const wire: Wire = [
    VERSION,
    sets.map((s) => [
      s.name,
      s.restBetweenIntervals,
      s.intervals.map((i) => [i.name, i.durationSeconds, i.repeatCount]),
    ]),
  ];
  const json = new TextEncoder().encode(JSON.stringify(wire));
  return toBase64Url(await pipe(json, new CompressionStream('deflate-raw')));
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n)));
const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** Decodes a string from encodeSets. Throws on anything malformed. */
export async function decodeSets(payload: string): Promise<SharedSet[]> {
  const bytes = await pipe(fromBase64Url(payload), new DecompressionStream('deflate-raw'));
  const wire: unknown = JSON.parse(new TextDecoder().decode(bytes));

  if (!Array.isArray(wire) || wire[0] !== VERSION || !Array.isArray(wire[1])) {
    throw new Error('Unsupported share code');
  }

  return (wire[1] as unknown[]).map((s) => {
    if (!Array.isArray(s) || typeof s[0] !== 'string' || !isNum(s[1]) || !Array.isArray(s[2])) {
      throw new Error('Malformed set');
    }
    return {
      name: s[0].slice(0, 100),
      restBetweenIntervals: clamp(s[1], 0, MAX_INTERVAL_DURATION),
      intervals: (s[2] as unknown[]).map((i) => {
        if (!Array.isArray(i) || typeof i[0] !== 'string' || !isNum(i[1]) || !isNum(i[2])) {
          throw new Error('Malformed interval');
        }
        return {
          name: i[0].slice(0, 100),
          durationSeconds: clamp(i[1], MIN_INTERVAL_DURATION, MAX_INTERVAL_DURATION),
          repeatCount: clamp(i[2], MIN_REPEAT_COUNT, 999),
        };
      }),
    };
  });
}

/** Full URL that opens the import screen with the payload in the hash. */
export function buildImportUrl(payload: string): string {
  return `${window.location.origin}${import.meta.env.BASE_URL}import#${payload}`;
}

/** Pulls the payload out of a scanned import URL, or accepts a bare payload. */
export function extractPayload(scanned: string): string | null {
  const text = scanned.trim();
  const hash = text.indexOf('#');
  if (hash >= 0) {
    return text.includes('/import#') ? text.slice(hash + 1) || null : null;
  }
  return /^[A-Za-z0-9_-]+$/.test(text) ? text : null;
}
