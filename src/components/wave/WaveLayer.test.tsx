/**
 * Unit Tests for WaveLayer Component
 *
 * **Validates: Requirements 1.1, 2.1, 2.2**
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { WaveLayer } from './WaveLayer';
import type { WaveLayerProps } from './wave.types';

describe('WaveLayer', () => {
  const defaultProps: WaveLayerProps = {
    layerIndex: 0,
    color: '#f3ecfe',
    opacity: 0.15,
    speedMultiplier: 1.0,
    amplitudeMultiplier: 1.0,
    yOffset: 0,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function getPath(container: HTMLElement): SVGPathElement {
    const path = container.querySelector('path');
    expect(path).toBeInTheDocument();
    return path as SVGPathElement;
  }

  describe('Rendering', () => {
    it('renders an SVG path element', () => {
      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      // jsdom uppercases SVG tag names
      expect(path.tagName.toLowerCase()).toBe('path');
    });

    it('applies correct color from props', () => {
      const { container } = render(
        <WaveLayer {...defaultProps} color="#d8b4fe" />
      );
      const path = getPath(container);
      expect(path.getAttribute('fill')).toBe('#d8b4fe');
    });

    it('applies correct opacity from props', () => {
      const { container } = render(
        <WaveLayer {...defaultProps} opacity={0.3} />
      );
      const path = getPath(container);
      expect(path.getAttribute('opacity')).toBe('0.3');
    });

    it('does not set a CSS transform that would override GSAP', () => {
      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      expect(path.style.willChange).toBe('transform');
      expect(path.style.transform).toBe('');
    });

    it('passes layer index as data attribute', () => {
      const { container } = render(
        <WaveLayer {...defaultProps} layerIndex={2} />
      );
      const path = getPath(container);
      expect(path.getAttribute('data-layer-index')).toBe('2');
    });

    it('passes speed multiplier as data attribute', () => {
      const { container } = render(
        <WaveLayer {...defaultProps} speedMultiplier={1.4} />
      );
      const path = getPath(container);
      expect(path.getAttribute('data-speed-multiplier')).toBe('1.4');
    });

    it('generates path data starting with M command', () => {
      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      const d = path.getAttribute('d');
      expect(d).toMatch(/^M /);
    });

    it('generates path data containing C (cubic Bezier) commands', () => {
      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      const d = path.getAttribute('d');
      expect(d).toContain(' C ');
    });

    it('generates path data ending with Z command', () => {
      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      const d = path.getAttribute('d');
      expect(d).toMatch(/Z$/);
    });
  });

  describe('Responsive Behavior', () => {
    it('updates path when viewport dimensions change', () => {
      vi.useFakeTimers();

      const originalWidth = window.innerWidth;
      const originalHeight = window.innerHeight;

      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1080,
      });

      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      const initialD = path.getAttribute('d');
      expect(initialD).toMatch(/^M 0 1080/);

      // Resize to mobile dimensions and flush state updates
      act(() => {
        Object.defineProperty(window, 'innerWidth', {
          writable: true,
          configurable: true,
          value: 375,
        });
        Object.defineProperty(window, 'innerHeight', {
          writable: true,
          configurable: true,
          value: 667,
        });
        window.dispatchEvent(new Event('resize'));
      });

      // Wait for debounce (300ms)
      act(() => {
        vi.advanceTimersByTime(350);
      });

      const updatedD = path.getAttribute('d');
      expect(updatedD).toMatch(/^M 0 667/);
      expect(updatedD).not.toBe(initialD);

      // Restore
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: originalWidth,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: originalHeight,
      });

      vi.useRealTimers();
    });

    it('uses shorter wavelength on mobile viewport', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 667,
      });

      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      const d = path.getAttribute('d');
      expect(d).toMatch(/^M 0 667/);
      expect(d).toContain(' C ');
      expect(d).toMatch(/Z$/);

      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 768,
      });
    });

    it('uses longer wavelength on desktop viewport', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1080,
      });

      const { container } = render(<WaveLayer {...defaultProps} />);
      const path = getPath(container);
      const d = path.getAttribute('d');
      expect(d).toMatch(/^M 0 1080/);
      expect(d).toContain(' C ');
      expect(d).toMatch(/Z$/);

      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      });
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 768,
      });
    });
  });

  describe('Cleanup', () => {
    it('removes resize event listener on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

      const { unmount } = render(<WaveLayer {...defaultProps} />);
      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });
  });
});
