import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store';
import { Button } from './ui';

interface CompletionScreenProps {
  setId: string;
  setName: string;
}

export function CompletionScreen({ setId, setName }: CompletionScreenProps) {
  const navigate = useNavigate();
  const { stopTimer, initializeTimer } = useStore();

  const handleDone = () => {
    stopTimer();
    navigate('/');
  };

  const handleRunAgain = () => {
    stopTimer();
    initializeTimer(setId);
    navigate(`/run/${setId}`);
  };

  return (
    <div className="min-h-screen bg-emerald-50 dark:bg-emerald-900/20 flex flex-col items-center justify-center px-4">
      <div className="text-center">
        {/* Checkmark icon */}
        <div className="w-24 h-24 bg-emerald-500 dark:bg-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-12 h-12 text-white dark:text-slate-900"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">Complete!</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 mb-8">{setName}</p>

        <div className="flex flex-col gap-3 w-full max-w-xs mx-auto">
          <Button onClick={handleRunAgain} variant="secondary">
            Run Again
          </Button>
          <Button onClick={handleDone}>Done</Button>
        </div>
      </div>
    </div>
  );
}
