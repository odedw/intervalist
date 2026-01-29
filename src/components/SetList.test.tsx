import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SetList } from './SetList';
import { useStore } from '@/store';

// Wrapper component with router
const renderWithRouter = (component: React.ReactNode) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('SetList', () => {
  beforeEach(() => {
    // Clear the store before each test
    const { sets } = useStore.getState();
    sets.forEach((s) => useStore.getState().deleteSet(s.id));
  });

  it('renders empty state when no sets exist', () => {
    renderWithRouter(<SetList />);
    
    expect(screen.getByText('No timer sets yet')).toBeInTheDocument();
    expect(screen.getByText('Create Set')).toBeInTheDocument();
  });

  it('renders list of sets when sets exist', () => {
    const { addSet, addInterval } = useStore.getState();
    
    const setId = addSet({
      name: 'Test Workout',
      restBetweenIntervals: 5,
      intervals: [],
    });
    
    addInterval(setId, {
      name: 'Sprint',
      durationSeconds: 30,
      repeatCount: 3,
    });

    renderWithRouter(<SetList />);
    
    expect(screen.getByText('Test Workout')).toBeInTheDocument();
    expect(screen.getByText(/3 intervals/)).toBeInTheDocument();
  });

  it('shows FAB when sets exist', () => {
    const { addSet } = useStore.getState();
    
    addSet({
      name: 'Test Set',
      restBetweenIntervals: 0,
      intervals: [],
    });

    renderWithRouter(<SetList />);
    
    expect(screen.getByLabelText('Create new set')).toBeInTheDocument();
  });

  it('renders app title', () => {
    renderWithRouter(<SetList />);
    expect(screen.getByText('Intervalist')).toBeInTheDocument();
  });
});
