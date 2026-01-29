import { Link } from 'react-router-dom';
import type { TimerSet } from '@/types';
import { formatDuration } from '@/utils/time';
import { calculateTotalDuration, countTotalIntervals } from '@/utils/intervals';

interface SetCardProps {
  set: TimerSet;
}

export function SetCard({ set }: SetCardProps) {
  const totalDuration = calculateTotalDuration(set.intervals, set.restBetweenIntervals);
  const totalIntervals = countTotalIntervals(set.intervals);

  return (
    <Link
      to={`/set/${set.id}`}
      className="block p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all active:scale-[0.98]"
    >
      <h3 className="font-semibold text-lg text-gray-900 mb-2">{set.name}</h3>
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <span>{totalIntervals} interval{totalIntervals !== 1 ? 's' : ''}</span>
        <span>•</span>
        <span>{formatDuration(totalDuration)}</span>
        {set.restBetweenIntervals > 0 && (
          <>
            <span>•</span>
            <span>{set.restBetweenIntervals}s rest</span>
          </>
        )}
      </div>
    </Link>
  );
}
