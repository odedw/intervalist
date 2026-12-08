import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useStore } from '@/store';
import { encodeSets, buildImportUrl } from '@/utils/share';
import { ScreenHeader } from './ScreenHeader';

type QrState = { status: 'loading' } | { status: 'ready'; svg: string } | { status: 'error'; message: string };

export function ShareScreen() {
  const sets = useStore((state) => state.sets);
  const [qr, setQr] = useState<QrState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const url = buildImportUrl(await encodeSets(sets));
        const svg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'L', margin: 2 });
        if (!cancelled) setQr({ status: 'ready', svg });
      } catch {
        if (!cancelled) setQr({ status: 'error', message: 'Too many sets to fit in one QR code.' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sets]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <ScreenHeader title="Share Sets" />
      <main className="flex-1 p-4 flex flex-col items-center gap-4">
        {sets.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 py-12">No sets to share yet.</p>
        ) : qr.status === 'error' ? (
          <p className="text-rose-500 py-12">{qr.message}</p>
        ) : (
          <>
            {/* QR codes need dark-on-light to scan, so keep a white card in dark mode too */}
            <div
              className="w-full max-w-xs aspect-square bg-white rounded-xl p-2 border border-slate-200 dark:border-slate-700"
              aria-label="Share QR code"
              role="img"
              dangerouslySetInnerHTML={qr.status === 'ready' ? { __html: qr.svg } : undefined}
            />
            <p className="text-center text-slate-600 dark:text-slate-300">
              {sets.length} {sets.length === 1 ? 'set' : 'sets'}
            </p>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              On the other device, open Intervalist and tap the scan button, or point the camera at this code.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
