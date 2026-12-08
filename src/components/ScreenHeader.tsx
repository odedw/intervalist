import { useNavigate } from 'react-router-dom';

export function ScreenHeader({ title }: { title: string }) {
  const navigate = useNavigate();
  return (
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
      <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50 flex-1 truncate">{title}</h1>
    </header>
  );
}
