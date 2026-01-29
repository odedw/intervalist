import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { SetList } from './components';
import { useStore } from './store';

// Test individual components with MemoryRouter instead of the full App
// since App uses BrowserRouter with basename which doesn't work in tests

describe('App routing', () => {
  beforeEach(() => {
    // Clear the store before each test
    const state = useStore.getState();
    state.sets.forEach((s) => useStore.getState().deleteSet(s.id));
    state.resetRuntimeState();
  });

  it('renders the home page (SetList)', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<SetList />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Intervalist')).toBeInTheDocument();
  });

  it('shows empty state when no sets exist', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<SetList />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('No timer sets yet')).toBeInTheDocument();
  });
});
