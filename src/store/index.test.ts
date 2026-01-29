import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './index';

describe('useStore', () => {
  beforeEach(() => {
    // Reset store before each test
    const state = useStore.getState();
    // Clear all sets
    state.sets.forEach((s) => useStore.getState().deleteSet(s.id));
    state.resetRuntimeState();
    // Reset preferences to defaults
    useStore.setState({
      preferences: { audioEnabled: true, volume: 0.8 },
    });
  });

  describe('Set management', () => {
    it('adds a new set', () => {
      const { addSet } = useStore.getState();

      const id = addSet({
        name: 'Test Set',
        restBetweenIntervals: 5,
        intervals: [],
      });

      const updatedSets = useStore.getState().sets;
      expect(updatedSets).toHaveLength(1);
      expect(updatedSets[0].id).toBe(id);
      expect(updatedSets[0].name).toBe('Test Set');
      expect(updatedSets[0].createdAt).toBeDefined();
    });

    it('updates a set', () => {
      const { addSet, updateSet } = useStore.getState();

      const id = addSet({
        name: 'Original Name',
        restBetweenIntervals: 0,
        intervals: [],
      });

      updateSet(id, { name: 'Updated Name', restBetweenIntervals: 10 });

      const updatedSet = useStore.getState().sets.find((s) => s.id === id);
      expect(updatedSet?.name).toBe('Updated Name');
      expect(updatedSet?.restBetweenIntervals).toBe(10);
    });

    it('deletes a set', () => {
      const { addSet, deleteSet } = useStore.getState();

      const id = addSet({
        name: 'To Delete',
        restBetweenIntervals: 0,
        intervals: [],
      });

      expect(useStore.getState().sets).toHaveLength(1);

      deleteSet(id);

      expect(useStore.getState().sets).toHaveLength(0);
    });

    it('gets a set by id', () => {
      const { addSet, getSet } = useStore.getState();

      const id = addSet({
        name: 'Find Me',
        restBetweenIntervals: 5,
        intervals: [],
      });

      const set = getSet(id);
      expect(set?.name).toBe('Find Me');
    });
  });

  describe('Interval management', () => {
    it('adds an interval to a set', () => {
      const { addSet, addInterval, getSet } = useStore.getState();

      const setId = addSet({
        name: 'Test Set',
        restBetweenIntervals: 0,
        intervals: [],
      });

      const intervalId = addInterval(setId, {
        name: 'Sprint',
        durationSeconds: 30,
        repeatCount: 5,
      });

      const set = getSet(setId);
      expect(set?.intervals).toHaveLength(1);
      expect(set?.intervals[0].id).toBe(intervalId);
      expect(set?.intervals[0].name).toBe('Sprint');
    });

    it('updates an interval', () => {
      const { addSet, addInterval, updateInterval, getSet } = useStore.getState();

      const setId = addSet({
        name: 'Test Set',
        restBetweenIntervals: 0,
        intervals: [],
      });

      const intervalId = addInterval(setId, {
        name: 'Original',
        durationSeconds: 30,
        repeatCount: 1,
      });

      updateInterval(setId, intervalId, { name: 'Updated', durationSeconds: 60 });

      const set = getSet(setId);
      expect(set?.intervals[0].name).toBe('Updated');
      expect(set?.intervals[0].durationSeconds).toBe(60);
    });

    it('deletes an interval', () => {
      const { addSet, addInterval, deleteInterval, getSet } = useStore.getState();

      const setId = addSet({
        name: 'Test Set',
        restBetweenIntervals: 0,
        intervals: [],
      });

      const intervalId = addInterval(setId, {
        name: 'To Delete',
        durationSeconds: 30,
        repeatCount: 1,
      });

      deleteInterval(setId, intervalId);

      const set = getSet(setId);
      expect(set?.intervals).toHaveLength(0);
    });

    it('reorders intervals', () => {
      const { addSet, addInterval, reorderIntervals, getSet } = useStore.getState();

      const setId = addSet({
        name: 'Test Set',
        restBetweenIntervals: 0,
        intervals: [],
      });

      addInterval(setId, { name: 'First', durationSeconds: 10, repeatCount: 1 });
      addInterval(setId, { name: 'Second', durationSeconds: 20, repeatCount: 1 });
      addInterval(setId, { name: 'Third', durationSeconds: 30, repeatCount: 1 });

      reorderIntervals(setId, 0, 2);

      const set = getSet(setId);
      expect(set?.intervals[0].name).toBe('Second');
      expect(set?.intervals[1].name).toBe('Third');
      expect(set?.intervals[2].name).toBe('First');
    });
  });

  describe('Preferences', () => {
    it('sets audio enabled', () => {
      const { setAudioEnabled } = useStore.getState();

      setAudioEnabled(false);
      expect(useStore.getState().preferences.audioEnabled).toBe(false);

      setAudioEnabled(true);
      expect(useStore.getState().preferences.audioEnabled).toBe(true);
    });

    it('sets volume within bounds', () => {
      const { setVolume } = useStore.getState();

      setVolume(0.5);
      expect(useStore.getState().preferences.volume).toBe(0.5);

      // Clamps to max
      setVolume(1.5);
      expect(useStore.getState().preferences.volume).toBe(1);

      // Clamps to min
      setVolume(-0.5);
      expect(useStore.getState().preferences.volume).toBe(0);
    });
  });

  describe('Timer execution', () => {
    it('initializes timer with a set', () => {
      const { addSet, addInterval, initializeTimer } = useStore.getState();

      const setId = addSet({
        name: 'Test',
        restBetweenIntervals: 5,
        intervals: [],
      });

      addInterval(setId, { name: 'Work', durationSeconds: 30, repeatCount: 2 });

      initializeTimer(setId);

      const state = useStore.getState();
      expect(state.currentSetId).toBe(setId);
      expect(state.executionIntervals).toHaveLength(3); // Work, Rest, Work
      expect(state.currentIntervalIndex).toBe(0);
      expect(state.timeRemaining).toBe(30);
      expect(state.timerState).toBe('idle');
    });

    it('starts timer in countdown state', () => {
      const { addSet, addInterval, initializeTimer, startTimer } = useStore.getState();

      const setId = addSet({
        name: 'Test',
        restBetweenIntervals: 0,
        intervals: [],
      });

      addInterval(setId, { name: 'Work', durationSeconds: 30, repeatCount: 1 });

      initializeTimer(setId);
      startTimer();

      expect(useStore.getState().timerState).toBe('countdown');
    });

    it('pauses and resumes timer', () => {
      const { addSet, addInterval, initializeTimer, startTimer, pauseTimer, resumeTimer } =
        useStore.getState();

      const setId = addSet({
        name: 'Test',
        restBetweenIntervals: 0,
        intervals: [],
      });

      addInterval(setId, { name: 'Work', durationSeconds: 30, repeatCount: 1 });

      initializeTimer(setId);
      startTimer();

      // Simulate moving to running state
      useStore.setState({ timerState: 'running' });

      pauseTimer();
      expect(useStore.getState().timerState).toBe('paused');
      expect(useStore.getState().isPaused).toBe(true);

      resumeTimer();
      expect(useStore.getState().timerState).toBe('running');
      expect(useStore.getState().isPaused).toBe(false);
    });

    it('moves to next interval', () => {
      const { addSet, addInterval, initializeTimer, startTimer, nextInterval } =
        useStore.getState();

      const setId = addSet({
        name: 'Test',
        restBetweenIntervals: 5,
        intervals: [],
      });

      addInterval(setId, { name: 'Work', durationSeconds: 30, repeatCount: 2 });

      initializeTimer(setId);
      startTimer();
      useStore.setState({ timerState: 'running' });

      nextInterval();

      const state = useStore.getState();
      expect(state.currentIntervalIndex).toBe(1);
      expect(state.timerState).toBe('rest'); // Second interval is rest
    });

    it('completes timer after last interval', () => {
      const { addSet, addInterval, initializeTimer, startTimer, nextInterval } =
        useStore.getState();

      const setId = addSet({
        name: 'Test',
        restBetweenIntervals: 0,
        intervals: [],
      });

      addInterval(setId, { name: 'Work', durationSeconds: 30, repeatCount: 1 });

      initializeTimer(setId);
      startTimer();
      useStore.setState({ timerState: 'running' });

      nextInterval();

      expect(useStore.getState().timerState).toBe('complete');
    });

    it('stops timer and resets state', () => {
      const { addSet, addInterval, initializeTimer, startTimer, stopTimer } =
        useStore.getState();

      const setId = addSet({
        name: 'Test',
        restBetweenIntervals: 0,
        intervals: [],
      });

      addInterval(setId, { name: 'Work', durationSeconds: 30, repeatCount: 1 });

      initializeTimer(setId);
      startTimer();

      stopTimer();

      const state = useStore.getState();
      expect(state.timerState).toBe('idle');
      expect(state.currentSetId).toBeNull();
      expect(state.executionIntervals).toHaveLength(0);
    });
  });
});
