import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '@/store';
import { Button, DurationPicker } from './ui';
import { MIN_REPEAT_COUNT } from '@/types';

interface IntervalFormData {
  id?: string;
  name: string;
  durationSeconds: number;
  repeatCount: number;
}

export function SetEditor() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const { getSet, addSet, updateSet, addInterval, updateInterval, deleteInterval } =
    useStore();

  const existingSet = id ? getSet(id) : null;

  const [name, setName] = useState('');
  const [restBetweenIntervals, setRestBetweenIntervals] = useState(0);
  const [restInputValue, setRestInputValue] = useState('0');
  const [intervals, setIntervals] = useState<IntervalFormData[]>([]);
  const [editingInterval, setEditingInterval] = useState<IntervalFormData | null>(null);
  const [repeatInputValue, setRepeatInputValue] = useState('1');
  const [showIntervalForm, setShowIntervalForm] = useState(false);

  useEffect(() => {
    if (existingSet) {
      setName(existingSet.name);
      setRestBetweenIntervals(existingSet.restBetweenIntervals);
      setRestInputValue(existingSet.restBetweenIntervals.toString());
      setIntervals(
        existingSet.intervals.map((i) => ({
          id: i.id,
          name: i.name,
          durationSeconds: i.durationSeconds,
          repeatCount: i.repeatCount,
        }))
      );
    }
  }, [existingSet]);

  const handleSave = () => {
    if (!name.trim()) return;

    if (isEditing && id) {
      // Update existing set
      updateSet(id, {
        name: name.trim(),
        restBetweenIntervals,
      });

      // Sync intervals
      const existingIds = new Set(existingSet?.intervals.map((i) => i.id) || []);
      const newIds = new Set(intervals.filter((i) => i.id).map((i) => i.id));

      // Delete removed intervals
      existingIds.forEach((existingId) => {
        if (!newIds.has(existingId)) {
          deleteInterval(id, existingId);
        }
      });

      // Add or update intervals
      intervals.forEach((interval) => {
        if (interval.id && existingIds.has(interval.id)) {
          updateInterval(id, interval.id, {
            name: interval.name,
            durationSeconds: interval.durationSeconds,
            repeatCount: interval.repeatCount,
          });
        } else {
          addInterval(id, {
            name: interval.name,
            durationSeconds: interval.durationSeconds,
            repeatCount: interval.repeatCount,
          });
        }
      });

      navigate(`/set/${id}`);
    } else {
      // Create new set
      const setId = addSet({
        name: name.trim(),
        restBetweenIntervals,
        intervals: [],
      });

      // Add intervals
      intervals.forEach((interval) => {
        addInterval(setId, {
          name: interval.name,
          durationSeconds: interval.durationSeconds,
          repeatCount: interval.repeatCount,
        });
      });

      navigate(`/set/${setId}`);
    }
  };

  const handleAddInterval = () => {
    setEditingInterval({
      name: '',
      durationSeconds: 30,
      repeatCount: 1,
    });
    setRepeatInputValue('1');
    setShowIntervalForm(true);
  };

  const handleEditInterval = (index: number) => {
    const interval = intervals[index];
    setEditingInterval({ ...interval });
    setRepeatInputValue(interval.repeatCount.toString());
    setShowIntervalForm(true);
  };

  const handleSaveInterval = () => {
    if (!editingInterval) return;
    
    // Apply repeat count from input
    const repeatCount = Math.max(MIN_REPEAT_COUNT, parseInt(repeatInputValue, 10) || 1);
    const intervalToSave = {
      ...editingInterval,
      name: editingInterval.name.trim() || 'Interval',
      repeatCount,
    };

    if (intervalToSave.id) {
      // Update existing
      setIntervals((prev) =>
        prev.map((i) => (i.id === intervalToSave.id ? intervalToSave : i))
      );
    } else {
      // Add new
      setIntervals((prev) => [...prev, { ...intervalToSave, id: undefined }]);
    }

    setEditingInterval(null);
    setShowIntervalForm(false);
  };

  const handleDeleteInterval = (index: number) => {
    setIntervals((prev) => prev.filter((_, i) => i !== index));
  };

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const dragItemRef = useRef<HTMLDivElement | null>(null);
  const touchStartYRef = useRef<number>(0);
  const itemHeightRef = useRef<number>(0);

  // Desktop drag handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      const newIntervals = [...intervals];
      const [removed] = newIntervals.splice(draggedIndex, 1);
      newIntervals.splice(index, 0, removed);
      setIntervals(newIntervals);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent, index: number) => {
    const touch = e.touches[0];
    touchStartYRef.current = touch.clientY;
    dragItemRef.current = e.currentTarget as HTMLDivElement;
    itemHeightRef.current = dragItemRef.current.offsetHeight;
    setDraggedIndex(index);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (draggedIndex === null) return;
    
    const touch = e.touches[0];
    const deltaY = touch.clientY - touchStartYRef.current;
    const itemsToMove = Math.round(deltaY / (itemHeightRef.current + 8)); // 8px gap
    
    if (itemsToMove !== 0) {
      const newIndex = Math.max(0, Math.min(intervals.length - 1, draggedIndex + itemsToMove));
      if (newIndex !== dragOverIndex) {
        setDragOverIndex(newIndex);
      }
    }
  };

  const handleTouchEnd = () => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      const newIntervals = [...intervals];
      const [removed] = newIntervals.splice(draggedIndex, 1);
      newIntervals.splice(dragOverIndex, 0, removed);
      setIntervals(newIntervals);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
    dragItemRef.current = null;
  };

  const canSave = name.trim().length > 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50"
          aria-label="Go back"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {isEditing ? 'Edit Set' : 'New Set'}
        </h1>
        <Button size="sm" onClick={handleSave} disabled={!canSave}>
          Save
        </Button>
      </header>

      {/* Form */}
      <main className="p-4 space-y-6">
        {/* Set name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Set Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., HIIT Workout"
            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
          />
        </div>

        {/* Rest between intervals */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Rest Between Intervals (seconds)
          </label>
          <input
            type="number"
            min="0"
            value={restInputValue}
            onChange={(e) => setRestInputValue(e.target.value)}
            onBlur={() => {
              const value = Math.max(0, parseInt(restInputValue, 10) || 0);
              setRestBetweenIntervals(value);
              setRestInputValue(value.toString());
            }}
            className="w-24 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
          />
        </div>

        {/* Intervals */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Intervals</label>
            <Button size="sm" variant="secondary" onClick={handleAddInterval}>
              Add Interval
            </Button>
          </div>

          {intervals.length === 0 ? (
            <div className="text-center py-8 bg-white dark:bg-slate-800 rounded-lg border border-dashed border-slate-300 dark:border-slate-600">
              <p className="text-slate-500 dark:text-slate-400">No intervals yet. Add your first interval.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {intervals.map((interval, index) => (
                <div
                  key={interval.id || index}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  onTouchStart={(e) => handleTouchStart(e, index)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  className={`bg-white dark:bg-slate-800 p-4 rounded-lg border flex items-center gap-3 select-none transition-all ${
                    draggedIndex === index
                      ? 'opacity-50 border-indigo-300 dark:border-indigo-600 scale-[1.02]'
                      : dragOverIndex === index
                      ? 'border-indigo-500 dark:border-indigo-400 border-2'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {/* Drag handle */}
                  <div className="text-slate-400 dark:text-slate-500 cursor-grab active:cursor-grabbing">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                    </svg>
                  </div>

                  <div className="flex-1 min-w-0">
                    <button
                      onClick={() => handleEditInterval(index)}
                      className="w-full text-left"
                    >
                      <p className="font-medium text-slate-900 dark:text-slate-50 truncate">{interval.name || 'Interval'}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {Math.floor(interval.durationSeconds / 60)}:
                        {(interval.durationSeconds % 60).toString().padStart(2, '0')}
                        {interval.repeatCount > 1 && ` × ${interval.repeatCount}`}
                      </p>
                    </button>
                  </div>

                  <button
                    onClick={() => handleDeleteInterval(index)}
                    className="p-2 text-rose-500 dark:text-rose-400 hover:text-rose-600 dark:hover:text-rose-300"
                    aria-label="Delete interval"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Interval Form Modal */}
      {showIntervalForm && editingInterval && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 w-full sm:w-96 sm:rounded-xl rounded-t-xl p-6 space-y-4 safe-area-bottom">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              {editingInterval.id ? 'Edit Interval' : 'Add Interval'}
            </h2>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name (optional)</label>
              <input
                type="text"
                value={editingInterval.name}
                onChange={(e) =>
                  setEditingInterval((prev) => (prev ? { ...prev, name: e.target.value } : null))
                }
                placeholder="e.g., Sprint"
                className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
                autoFocus
              />
            </div>

            <DurationPicker
              label="Duration"
              value={editingInterval.durationSeconds}
              onChange={(seconds) =>
                setEditingInterval((prev) => (prev ? { ...prev, durationSeconds: seconds } : null))
              }
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Repeat Count</label>
              <input
                type="number"
                min={MIN_REPEAT_COUNT}
                value={repeatInputValue}
                onChange={(e) => setRepeatInputValue(e.target.value)}
                onBlur={() => {
                  const value = Math.max(MIN_REPEAT_COUNT, parseInt(repeatInputValue, 10) || 1);
                  setRepeatInputValue(value.toString());
                }}
                className="w-24 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setEditingInterval(null);
                  setShowIntervalForm(false);
                }}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleSaveInterval}
              >
                {editingInterval.id ? 'Update' : 'Add'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
