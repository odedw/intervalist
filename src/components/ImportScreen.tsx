import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store';
import { decodeSets, extractPayload, type SharedSet } from '@/utils/share';
import { calculateTotalDuration, countTotalIntervals } from '@/utils/intervals';
import { formatDuration } from '@/utils/time';
import { Button } from './ui';
import { ScreenHeader } from './ScreenHeader';
import { QrScanner } from './QrScanner';

type Decoded = { status: 'loading' } | { status: 'ready'; sets: SharedSet[] } | { status: 'error' };

export function ImportScreen() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const payload = hash.slice(1);
  const importSets = useStore((state) => state.importSets);
  const [decoded, setDecoded] = useState<Decoded>({ status: 'loading' });
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanKey, setScanKey] = useState(0);

  useEffect(() => {
    if (!payload) return;
    let cancelled = false;
    setDecoded({ status: 'loading' });
    decodeSets(payload)
      .then((sets) => !cancelled && setDecoded({ status: 'ready', sets }))
      .catch(() => !cancelled && setDecoded({ status: 'error' }));
    return () => {
      cancelled = true;
    };
  }, [payload]);

  const handleScan = (text: string) => {
    const scanned = extractPayload(text);
    if (scanned) {
      setScanError(null);
      navigate(`/import#${scanned}`, { replace: true });
    } else {
      setScanError('That is not an Intervalist share code.');
      setScanKey((k) => k + 1);
    }
  };

  const handleImport = (sets: SharedSet[]) => {
    importSets(sets);
    navigate('/', { replace: true });
  };

  if (!payload) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
        <ScreenHeader title="Scan to Import" />
        <main className="flex-1 p-4 flex flex-col items-center gap-4">
          <QrScanner key={scanKey} onScan={handleScan} />
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            Point the camera at the QR code on the other device's Share screen.
          </p>
          {scanError && <p className="text-center text-sm text-rose-500">{scanError}</p>}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <ScreenHeader title="Import Sets" />
      <main className="flex-1 p-4 pb-28">
        {decoded.status === 'loading' && <p className="text-slate-500 dark:text-slate-400 text-center py-12">Reading…</p>}
        {decoded.status === 'error' && (
          <p className="text-rose-500 text-center py-12">This share code is damaged or from a newer version.</p>
        )}
        {decoded.status === 'ready' && (
          <ul className="space-y-3">
            {decoded.sets.map((s, i) => (
              <li
                key={i}
                className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700"
              >
                <p className="font-semibold text-slate-900 dark:text-slate-50">{s.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {countTotalIntervals(s.intervals)} intervals ·{' '}
                  {formatDuration(calculateTotalDuration(s.intervals, s.restBetweenIntervals))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
      {decoded.status === 'ready' && (
        <div className="fixed bottom-0 inset-x-0 p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
          <Button className="w-full" size="lg" onClick={() => handleImport(decoded.sets)}>
            Import {decoded.sets.length} {decoded.sets.length === 1 ? 'set' : 'sets'}
          </Button>
        </div>
      )}
    </div>
  );
}
