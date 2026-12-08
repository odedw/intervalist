import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  TimerSet,
  Interval,
  Preferences,
  TimerState,
  ExecutionInterval,
} from '@/types';
import { expandIntervalsForExecution } from '@/utils/intervals';
import type { SharedSet } from '@/utils/share';

interface TimerStore {
  // Persisted state
  sets: TimerSet[];
  preferences: Preferences;

  // Runtime state (not persisted)
  currentSetId: string | null;
  timerState: TimerState;
  executionIntervals: ExecutionInterval[];
  currentIntervalIndex: number;
  timeRemaining: number;
  isPaused: boolean;

  // Set management actions
  addSet: (set: Omit<TimerSet, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateSet: (id: string, updates: Partial<Omit<TimerSet, 'id' | 'createdAt'>>) => void;
  deleteSet: (id: string) => void;
  getSet: (id: string) => TimerSet | undefined;
  importSets: (sets: SharedSet[]) => void;

  // Interval management actions
  addInterval: (setId: string, interval: Omit<Interval, 'id'>) => string;
  updateInterval: (setId: string, intervalId: string, updates: Partial<Omit<Interval, 'id'>>) => void;
  deleteInterval: (setId: string, intervalId: string) => void;
  reorderIntervals: (setId: string, fromIndex: number, toIndex: number) => void;

  // Preferences actions
  setAudioEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;

  // Timer execution actions
  initializeTimer: (setId: string) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  nextInterval: () => void;
  previousInterval: () => void;
  setTimeRemaining: (time: number) => void;
  completeCurrentInterval: () => void;

  // Reset runtime state
  resetRuntimeState: () => void;
}

const defaultPreferences: Preferences = {
  audioEnabled: true,
  volume: 0.8,
};

const initialRuntimeState = {
  currentSetId: null,
  timerState: 'idle' as TimerState,
  executionIntervals: [] as ExecutionInterval[],
  currentIntervalIndex: 0,
  timeRemaining: 0,
  isPaused: false,
};

export const useStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      // Initial persisted state
      sets: [],
      preferences: defaultPreferences,

      // Initial runtime state
      ...initialRuntimeState,

      // Set management
      addSet: (setData) => {
        const id = uuidv4();
        const now = new Date().toISOString();
        const newSet: TimerSet = {
          ...setData,
          id,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ sets: [...state.sets, newSet] }));
        return id;
      },

      updateSet: (id, updates) => {
        set((state) => ({
          sets: state.sets.map((s) =>
            s.id === id
              ? { ...s, ...updates, updatedAt: new Date().toISOString() }
              : s
          ),
        }));
      },

      deleteSet: (id) => {
        set((state) => ({
          sets: state.sets.filter((s) => s.id !== id),
        }));
      },

      getSet: (id) => {
        return get().sets.find((s) => s.id === id);
      },

      importSets: (incoming) => {
        const now = new Date().toISOString();
        const newSets: TimerSet[] = incoming.map((s) => ({
          ...s,
          id: uuidv4(),
          intervals: s.intervals.map((i) => ({ ...i, id: uuidv4() })),
          createdAt: now,
          updatedAt: now,
        }));
        set((state) => ({ sets: [...state.sets, ...newSets] }));
      },

      // Interval management
      addInterval: (setId, intervalData) => {
        const intervalId = uuidv4();
        const newInterval: Interval = {
          ...intervalData,
          id: intervalId,
        };
        set((state) => ({
          sets: state.sets.map((s) =>
            s.id === setId
              ? {
                  ...s,
                  intervals: [...s.intervals, newInterval],
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        }));
        return intervalId;
      },

      updateInterval: (setId, intervalId, updates) => {
        set((state) => ({
          sets: state.sets.map((s) =>
            s.id === setId
              ? {
                  ...s,
                  intervals: s.intervals.map((i) =>
                    i.id === intervalId ? { ...i, ...updates } : i
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        }));
      },

      deleteInterval: (setId, intervalId) => {
        set((state) => ({
          sets: state.sets.map((s) =>
            s.id === setId
              ? {
                  ...s,
                  intervals: s.intervals.filter((i) => i.id !== intervalId),
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        }));
      },

      reorderIntervals: (setId, fromIndex, toIndex) => {
        set((state) => ({
          sets: state.sets.map((s) => {
            if (s.id !== setId) return s;
            const intervals = [...s.intervals];
            const [removed] = intervals.splice(fromIndex, 1);
            intervals.splice(toIndex, 0, removed);
            return {
              ...s,
              intervals,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      // Preferences
      setAudioEnabled: (enabled) => {
        set((state) => ({
          preferences: { ...state.preferences, audioEnabled: enabled },
        }));
      },

      setVolume: (volume) => {
        set((state) => ({
          preferences: { ...state.preferences, volume: Math.max(0, Math.min(1, volume)) },
        }));
      },

      // Timer execution
      initializeTimer: (setId) => {
        const timerSet = get().getSet(setId);
        if (!timerSet) return;

        const executionIntervals = expandIntervalsForExecution(
          timerSet.intervals,
          timerSet.restBetweenIntervals
        );

        if (executionIntervals.length === 0) return;

        set({
          currentSetId: setId,
          executionIntervals,
          currentIntervalIndex: 0,
          timeRemaining: executionIntervals[0].durationSeconds,
          timerState: 'idle',
          isPaused: false,
        });
      },

      startTimer: () => {
        const { executionIntervals, currentIntervalIndex } = get();
        if (executionIntervals.length === 0) return;

        set({
          timerState: 'countdown',
          timeRemaining: executionIntervals[currentIntervalIndex].durationSeconds,
          isPaused: false,
        });
      },

      pauseTimer: () => {
        set({ isPaused: true, timerState: 'paused' });
      },

      resumeTimer: () => {
        const { executionIntervals, currentIntervalIndex } = get();
        const currentInterval = executionIntervals[currentIntervalIndex];
        set({
          isPaused: false,
          timerState: currentInterval?.isRest ? 'rest' : 'running',
        });
      },

      stopTimer: () => {
        set({
          ...initialRuntimeState,
        });
      },

      nextInterval: () => {
        const { executionIntervals, currentIntervalIndex } = get();
        const nextIndex = currentIntervalIndex + 1;

        if (nextIndex >= executionIntervals.length) {
          set({ timerState: 'complete' });
          return;
        }

        const nextInterval = executionIntervals[nextIndex];
        set({
          currentIntervalIndex: nextIndex,
          timeRemaining: nextInterval.durationSeconds,
          timerState: nextInterval.isRest ? 'rest' : 'running',
        });
      },

      previousInterval: () => {
        const { executionIntervals, currentIntervalIndex, timeRemaining } = get();
        const currentInterval = executionIntervals[currentIntervalIndex];

        // If more than 3 seconds elapsed, restart current interval
        if (currentInterval && timeRemaining < currentInterval.durationSeconds - 3) {
          set({ timeRemaining: currentInterval.durationSeconds });
          return;
        }

        // Go to previous interval
        const prevIndex = Math.max(0, currentIntervalIndex - 1);
        const prevInterval = executionIntervals[prevIndex];

        set({
          currentIntervalIndex: prevIndex,
          timeRemaining: prevInterval.durationSeconds,
          timerState: prevInterval.isRest ? 'rest' : 'running',
        });
      },

      setTimeRemaining: (time) => {
        set({ timeRemaining: Math.max(0, time) });
      },

      completeCurrentInterval: () => {
        get().nextInterval();
      },

      resetRuntimeState: () => {
        set(initialRuntimeState);
      },
    }),
    {
      name: 'intervalist-storage',
      partialize: (state) => ({
        sets: state.sets,
        preferences: state.preferences,
      }),
    }
  )
);

// Selectors for common derived state
export const selectCurrentSet = (state: TimerStore) =>
  state.currentSetId ? state.sets.find((s) => s.id === state.currentSetId) : null;

export const selectCurrentInterval = (state: TimerStore) =>
  state.executionIntervals[state.currentIntervalIndex] ?? null;

export const selectTotalIntervals = (state: TimerStore) =>
  state.executionIntervals.filter((i) => !i.isRest).length;

export const selectCurrentIntervalNumber = (state: TimerStore) => {
  const { executionIntervals, currentIntervalIndex } = state;
  let count = 0;
  for (let i = 0; i <= currentIntervalIndex; i++) {
    if (!executionIntervals[i]?.isRest) {
      count++;
    }
  }
  return count;
};
