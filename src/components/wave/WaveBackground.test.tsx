/**
 * Unit Tests for WaveBackground Component
 *
 * **Validates: Requirements 1.1, 3.1, 5.2, 5.3**
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { WaveBackground } from './WaveBackground';
import type { WaveBackgroundProps } from './wave.types';

// Mock matchMedia for useThemeColors and useWaveBackground hooks
const mockMatchMedia = vi.fn((_query: string) => ({
  matches: false,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

describe('WaveBackground', () => {
  const defaultProps: WaveBackgroundProps = {
    enabled: true,
  };

  beforeEach(() => {
    document.documentElement.className = '';
    window.matchMedia = mockMatchMedia as unknown as typeof window.matchMedia;
    mockMatchMedia.mockClear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.className = '';
  });

  describe('Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<WaveBackground {...defaultProps} />);
      expect(container).toBeInTheDocument();
    });

    it('renders SVG container with wave-background class', () => {
      const { container } = render(<WaveBackground {...defaultProps} />);

      const svg = container.querySelector('svg.wave-background');
      expect(svg).toBeInTheDocument();
    });

    it('renders SVG with fixed positioning and z-index 0', () => {
      const { container } = render(<WaveBackground {...defaultProps} />);

      const svg = container.querySelector('svg.wave-background') as HTMLElement;
      expect(svg.style.position).toBe('fixed');
      expect(svg.style.zIndex).toBe('0');
    });

    it('applies pointer-events none for click-through', () => {
      const { container } = render(<WaveBackground {...defaultProps} />);

      const svg = container.querySelector('svg.wave-background') as HTMLElement;
      expect(svg.style.pointerEvents).toBe('none');
    });
  });

  describe('Layer Count', () => {
    it('renders correct number of layers for desktop viewport', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1440 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 900 });

      render(<WaveBackground {...defaultProps} />);

      // Check document since WaveBackground renders into document body via React portal-like behavior
      // Actually it renders inline, so we check container
      const paths = document.querySelectorAll('svg.wave-background path');
      // Desktop config has 4 layers
      expect(paths.length).toBe(4);

      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });
    });

    it('renders correct number of layers for mobile viewport', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 375 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 667 });

      render(<WaveBackground {...defaultProps} />);

      const paths = document.querySelectorAll('svg.wave-background path');
      // Mobile config has 2 layers
      expect(paths.length).toBe(2);

      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });
    });

    it('respects layerCount prop override', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1440 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 900 });

      render(<WaveBackground {...defaultProps} layerCount={2} />);

      const paths = document.querySelectorAll('svg.wave-background path');
      expect(paths.length).toBe(2);

      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });
    });
  });

  describe('Props', () => {
    it('disables animation when enabled=false', () => {
      const { container } = render(<WaveBackground {...defaultProps} enabled={false} />);

      // Should render static fallback instead of animated SVG
      const svg = container.querySelector('svg.wave-background');
      expect(svg).toBeNull();

      const fallback = container.querySelector('.wave-static');
      expect(fallback).toBeInTheDocument();
    });

    it('passes speedMultiplier to layers', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1440 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 900 });

      const { container } = render(<WaveBackground {...defaultProps} speedMultiplier={1.5} />);

      const paths = container.querySelectorAll('svg.wave-background path');
      expect(paths.length).toBeGreaterThan(0);

      // Verify speed multiplier data attribute is present on at least one layer
      const firstLayer = paths[0] as HTMLElement;
      expect(firstLayer.getAttribute('data-speed-multiplier')).toBeTruthy();

      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });
    });

    it('passes maxAmplitude prop to layers', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1440 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 900 });

      const { container } = render(<WaveBackground {...defaultProps} maxAmplitude={80} />);

      const paths = container.querySelectorAll('svg.wave-background path');
      expect(paths.length).toBeGreaterThan(0);

      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });
    });
  });

  describe('Reduced Motion', () => {
    it('renders static fallback when prefers-reduced-motion is enabled', () => {
      mockMatchMedia.mockImplementation((_query) => ({
        matches: _query === '(prefers-reduced-motion: reduce)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));

      const { container } = render(<WaveBackground {...defaultProps} enabled={true} />);

      const svg = container.querySelector('svg.wave-background');
      expect(svg).toBeNull();

      const fallback = container.querySelector('.wave-static');
      expect(fallback).toBeInTheDocument();
    });

    it('renders animated wave when prefers-reduced-motion is not enabled', () => {
      mockMatchMedia.mockImplementation((_query) => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));

      const { container } = render(<WaveBackground {...defaultProps} enabled={true} />);

      const svg = container.querySelector('svg.wave-background');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('Performance Degradation', () => {
    beforeEach(() => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1440 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 900 });
    });

    it('reduces layer count to 2 and slows waves after wave:reduce-complexity', () => {
      const { container } = render(<WaveBackground {...defaultProps} />);

      expect(container.querySelectorAll('svg.wave-background path')).toHaveLength(4);

      act(() => {
        window.dispatchEvent(new CustomEvent('wave:reduce-complexity'));
      });

      const paths = container.querySelectorAll('svg.wave-background path');
      expect(paths).toHaveLength(2);
      // Desktop base speed multiplier 0.6, slowed by half
      expect(paths[0].getAttribute('data-speed-multiplier')).toBe('0.3');
      // Desktop layer 2 base speed multiplier 1.0, slowed by half
      expect(paths[1].getAttribute('data-speed-multiplier')).toBe('0.5');
    });

    it('keeps 2 mobile layers but slows them after wave:reduce-complexity', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 375 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 667 });

      const { container } = render(<WaveBackground {...defaultProps} />);

      act(() => {
        window.dispatchEvent(new CustomEvent('wave:reduce-complexity'));
      });

      const paths = container.querySelectorAll('svg.wave-background path');
      expect(paths).toHaveLength(2);
      expect(paths[0].getAttribute('data-speed-multiplier')).toBe('0.3');
      expect(paths[1].getAttribute('data-speed-multiplier')).toBe('0.5');
    });

    it('ignores the event when animation is disabled', () => {
      const { container } = render(<WaveBackground {...defaultProps} enabled={false} />);

      act(() => {
        window.dispatchEvent(new CustomEvent('wave:reduce-complexity'));
      });

      expect(container.querySelector('.wave-static')).toBeInTheDocument();
    });
  });

  describe('Theme Colors', () => {
    it('applies theme colors to wave layers', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1440 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 900 });

      const { container } = render(<WaveBackground {...defaultProps} />);

      const paths = container.querySelectorAll('svg.wave-background path');
      expect(paths.length).toBeGreaterThan(0);

      // Each path should have a fill color
      paths.forEach((path) => {
        const fill = (path as SVGPathElement).getAttribute('fill');
        expect(fill).toBeTruthy();
      });

      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });
    });
  });
});
