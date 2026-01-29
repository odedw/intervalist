import { Link } from 'react-router-dom';
import { useStore } from '@/store';
import { SetCard } from './SetCard';
import { Button } from './ui';

export function SetList() {
  const sets = useStore((state) => state.sets);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">Intervalist</h1>
      </header>

      {/* Content */}
      <main className="p-4 pb-24">
        {sets.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-slate-400 dark:text-slate-500 mb-4">
              <svg
                className="mx-auto h-16 w-16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-slate-900 dark:text-slate-50 mb-2">No timer sets yet</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Create your first interval timer set to get started</p>
            <Link to="/set/new">
              <Button>Create Set</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sets.map((set) => (
              <SetCard key={set.id} set={set} />
            ))}
          </div>
        )}
      </main>

      {/* FAB for creating new set */}
      {sets.length > 0 && (
        <Link
          to="/set/new"
          className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-500 dark:bg-indigo-400 text-white dark:text-slate-900 rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-600 dark:hover:bg-indigo-300 active:scale-95 transition-all"
          aria-label="Create new set"
        >
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </Link>
      )}
    </div>
  );
}
