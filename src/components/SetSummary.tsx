import { useNavigate, useParams, Link } from 'react-router-dom';
import { useStore } from '@/store';
import { Button } from './ui';
import { formatDuration } from '@/utils/time';
import { calculateTotalDuration, countTotalIntervals } from '@/utils/intervals';

export function SetSummary() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { getSet, deleteSet, initializeTimer } = useStore();

  const set = id ? getSet(id) : null;

  if (!set) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 dark:text-slate-400 mb-4">Set not found</p>
          <Link to="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalDuration = calculateTotalDuration(set.intervals, set.restBetweenIntervals);
  const totalIntervals = countTotalIntervals(set.intervals);

  const handleStart = () => {
    initializeTimer(set.id);
    navigate(`/run/${set.id}`);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${set.name}"?`)) {
      deleteSet(set.id);
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="p-2 -ml-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50"
          aria-label="Go back"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50 flex-1 truncate">{set.name}</h1>
        <Link
          to={`/set/${set.id}/edit`}
          className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50"
          aria-label="Edit set"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </Link>
      </header>

      {/* Content */}
      <main className="flex-1 p-4">
        {/* Summary stats */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 mb-4 border border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{totalIntervals}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Intervals</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{formatDuration(totalDuration)}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Time</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">{set.restBetweenIntervals}s</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Rest</p>
            </div>
          </div>
        </div>

        {/* Intervals list */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <h2 className="px-4 py-3 bg-slate-50 dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
            Intervals
          </h2>
          {set.intervals.length === 0 ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              <p>No intervals in this set.</p>
              <Link to={`/set/${set.id}/edit`} className="text-indigo-500 dark:text-indigo-400 hover:underline mt-2 inline-block">
                Add intervals
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {set.intervals.map((interval, index) => (
                <li key={interval.id} className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-50">{interval.name}</span>
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    {formatDuration(interval.durationSeconds)}
                    {interval.repeatCount > 1 && (
                      <span className="ml-1 text-slate-400 dark:text-slate-500">× {interval.repeatCount}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {/* Actions */}
      <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 safe-area-bottom">
        <div className="flex gap-3">
          <Button variant="danger" onClick={handleDelete} className="flex-1">
            Delete
          </Button>
          <Button
            onClick={handleStart}
            disabled={set.intervals.length === 0}
            className="flex-[2]"
          >
            Start
          </Button>
        </div>
      </div>
    </div>
  );
}
