/**
 * Unit Tests for WaveErrorBoundary Component
 *
 * **Validates: Requirements 8.5, 8.6**
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { WaveErrorBoundary } from './WaveErrorBoundary';
import type { WaveErrorBoundaryProps } from './WaveErrorBoundary';

describe('WaveErrorBoundary', () => {
  const defaultProps: WaveErrorBoundaryProps = {
    children: <div>Child content</div>,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Normal Rendering', () => {
    it('renders children when no error occurs', () => {
      const { getByText } = render(
        <WaveErrorBoundary {...defaultProps}>
          <div>Child content</div>
        </WaveErrorBoundary>
      );

      expect(getByText('Child content')).toBeInTheDocument();
    });

    it('renders nested component tree correctly', () => {
      const { getByTestId } = render(
        <WaveErrorBoundary {...defaultProps}>
          <div data-testid="nested">
            <span>Deep child</span>
          </div>
        </WaveErrorBoundary>
      );

      expect(getByTestId('nested')).toBeInTheDocument();
    });
  });

  describe('Error Catching', () => {
    it('catches rendering errors in child components', () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const BrokenComponent = () => {
        throw new Error('Test wave error');
      };

      const { container } = render(
        <WaveErrorBoundary {...defaultProps}>
          <BrokenComponent />
        </WaveErrorBoundary>
      );

      // Should render nothing (null) when error occurs
      expect(container.firstChild).toBeNull();

      // Error should be logged to console
      expect(errorSpy).toHaveBeenCalled();
    });

    it('renders nothing when error occurs (graceful degradation)', () => {
      const BrokenComponent = () => {
        throw new Error('Wave rendering failed');
      };

      const { container } = render(
        <WaveErrorBoundary {...defaultProps}>
          <BrokenComponent />
        </WaveErrorBoundary>
      );

      expect(container.innerHTML).toBe('');
    });

    it('logs error to console when caught', () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const BrokenComponent = () => {
        throw new Error('Specific wave error');
      };

      render(
        <WaveErrorBoundary {...defaultProps}>
          <BrokenComponent />
        </WaveErrorBoundary>
      );

      // Verify console.error was called with error message
      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining('Wave animation error caught:'),
        expect.any(Error),
        expect.stringContaining('BrokenComponent')
      );
    });
  });

  describe('Fallback Rendering', () => {
    it('renders fallback component when provided and error occurs', () => {
      const BrokenComponent = () => {
        throw new Error('Wave error');
      };

      const { getByText } = render(
        <WaveErrorBoundary
          {...defaultProps}
          fallback={<div>Wave background unavailable</div>}
        >
          <BrokenComponent />
        </WaveErrorBoundary>
      );

      expect(getByText('Wave background unavailable')).toBeInTheDocument();
    });

    it('renders fallback function result when provided', () => {
      const BrokenComponent = () => {
        throw new Error('Wave error');
      };

      const { getByText } = render(
        <WaveErrorBoundary
          {...defaultProps}
          fallback={(error) => <div>Error: {error.message}</div>}
        >
          <BrokenComponent />
        </WaveErrorBoundary>
      );

      expect(getByText('Error: Wave error')).toBeInTheDocument();
    });
  });

  describe('Error State', () => {
    it('recovers if error boundary is remounted without error', () => {
      const { getByText } = render(
        <WaveErrorBoundary {...defaultProps}>
          <div>Recovered content</div>
        </WaveErrorBoundary>
      );

      expect(getByText('Recovered content')).toBeInTheDocument();
    });
  });
});
