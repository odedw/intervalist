import { Link } from 'react-router-dom';
import { useStore } from '@/store';
import { SetCard } from './SetCard';
import { Button } from './ui';

export function SetList() {
  const sets = useStore((state) => state.sets);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center gap-2">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50 flex-1">Intervalist</h1>
        <Link
          to="/import"
          className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50"
          aria-label="Scan to import sets"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16" />
          </svg>
        </Link>
        {sets.length > 0 && (
          <Link
            to="/share"
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50"
            aria-label="Share sets"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" />
            </svg>
          </Link>
        )}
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
