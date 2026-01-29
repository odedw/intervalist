import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CircularProgress } from './CircularProgress';

describe('CircularProgress', () => {
  it('renders with default props', () => {
    render(<CircularProgress progress={0.5} />);
    const svg = document.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders children in center', () => {
    render(
      <CircularProgress progress={0.5}>
        <span>Center content</span>
      </CircularProgress>
    );
    expect(screen.getByText('Center content')).toBeInTheDocument();
  });

  it('applies custom size', () => {
    render(<CircularProgress progress={0.5} size={300} />);
    const svg = document.querySelector('svg');
    expect(svg).toHaveAttribute('width', '300');
    expect(svg).toHaveAttribute('height', '300');
  });

  it('clamps progress between 0 and 1', () => {
    const { rerender } = render(<CircularProgress progress={-0.5} />);
    // Should not throw and should render
    expect(document.querySelector('svg')).toBeInTheDocument();

    rerender(<CircularProgress progress={1.5} />);
    expect(document.querySelector('svg')).toBeInTheDocument();
  });

  it('applies custom colors', () => {
    render(
      <CircularProgress
        progress={0.5}
        progressColor="stroke-red-500"
        backgroundColor="stroke-yellow-200"
      />
    );
    const circles = document.querySelectorAll('circle');
    expect(circles[0]).toHaveClass('stroke-yellow-200');
    expect(circles[1]).toHaveClass('stroke-red-500');
  });
});
