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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Set not found</p>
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
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="p-2 -ml-2 text-gray-600 hover:text-gray-900"
          aria-label="Go back"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-gray-900 flex-1 truncate">{set.name}</h1>
        <Link
          to={`/set/${set.id}/edit`}
          className="p-2 text-gray-600 hover:text-gray-900"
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
        <div className="bg-white rounded-xl p-4 mb-4 border border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalIntervals}</p>
              <p className="text-sm text-gray-500">Intervals</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatDuration(totalDuration)}</p>
              <p className="text-sm text-gray-500">Total Time</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{set.restBetweenIntervals}s</p>
              <p className="text-sm text-gray-500">Rest</p>
            </div>
          </div>
        </div>

        {/* Intervals list */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <h2 className="px-4 py-3 bg-gray-50 text-sm font-medium text-gray-700 border-b border-gray-200">
            Intervals
          </h2>
          {set.intervals.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p>No intervals in this set.</p>
              <Link to={`/set/${set.id}/edit`} className="text-blue-500 hover:underline mt-2 inline-block">
                Add intervals
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {set.intervals.map((interval, index) => (
                <li key={interval.id} className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-medium flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-medium text-gray-900">{interval.name}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatDuration(interval.durationSeconds)}
                    {interval.repeatCount > 1 && (
                      <span className="ml-1 text-gray-400">× {interval.repeatCount}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {/* Actions */}
      <div className="p-4 bg-white border-t border-gray-200 safe-area-bottom">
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
