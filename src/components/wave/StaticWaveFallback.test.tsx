/**
 * Unit Tests for StaticWaveFallback Component
 *
 * **Validates: Requirements 6.1, 8.4**
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { StaticWaveFallback } from './StaticWaveFallback';

// Mock matchMedia for useThemeColors hook
const mockMatchMedia = vi.fn((_query: string) => ({
  matches: false,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

describe('StaticWaveFallback', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    window.matchMedia = mockMatchMedia as unknown as typeof window.matchMedia;
    mockMatchMedia.mockClear();
  });

  afterEach(() => {
    document.documentElement.className = '';
    vi.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('renders a div element with wave-static class', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static');
      expect(element).toBeInTheDocument();
    });

    it('renders a div element', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static');
      expect(element?.tagName).toBe('DIV');
    });

    it('applies aria-hidden attribute', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static');
      expect(element?.getAttribute('aria-hidden')).toBe('true');
    });

    it('applies fixed positioning', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static') as HTMLElement;
      expect(element.style.position).toBe('fixed');
      // Browser appends 'px' to unitless values
      expect(element.style.top).toMatch(/^0(px)?$/);
      expect(element.style.left).toMatch(/^0(px)?$/);
      expect(element.style.width).toBe('100%');
      expect(element.style.height).toBe('100%');
    });
  });

  describe('Theme-Aware Styling', () => {
    it('applies 15% opacity in light mode', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static') as HTMLElement;
      expect(element.style.opacity).toBe('0.15');
    });

    it('applies 25% opacity in dark mode', () => {
      document.documentElement.classList.add('dark');
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static') as HTMLElement;
      expect(element.style.opacity).toBe('0.25');
    });

    it('uses theme-aware colors from useThemeColors', () => {
      act(() => {
        render(<StaticWaveFallback />);
      });

      const element = document.querySelector('.wave-static') as HTMLElement;
      const background = element.style.background;
      expect(background).toContain('linear-gradient');
      // Browser converts hex to rgb, so check for rgb equivalent
      expect(background).toContain('rgb(243, 236, 254)');
    });

    it('uses dark mode colors when html.dark class is present', () => {
      document.documentElement.classList.add('dark');
      act(() => {
        render(<StaticWaveFallback />);
      });

      const element = document.querySelector('.wave-static') as HTMLElement;
      const background = element.style.background;
      expect(background).toContain('linear-gradient');
      // Browser converts hex to rgb, so check for rgb equivalent
      expect(background).toContain('rgb(139, 92, 246)');
    });
  });

  describe('Accessibility', () => {
    it('marks element as decorative with aria-hidden', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static');
      expect(element?.getAttribute('aria-hidden')).toBe('true');
    });

    it('has pointer-events none for click-through', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static') as HTMLElement;
      expect(element.style.pointerEvents).toBe('none');
    });
  });

  describe('Props', () => {
    it('accepts optional className prop', () => {
      const { container } = render(<StaticWaveFallback className="custom-wave" />);

      const element = container.querySelector('.wave-static.custom-wave');
      expect(element).toBeInTheDocument();
    });

    it('applies GPU acceleration styles', () => {
      const { container } = render(<StaticWaveFallback />);

      const element = container.querySelector('.wave-static') as HTMLElement;
      expect(element.style.willChange).toBe('transform');
      expect(element.style.transform).toContain('translateZ');
    });
  });
});
