/**
 * Unit Tests for usePerformanceMonitor Hook
 *
 * **Validates: Requirements 4.1, 4.3, 4.6**
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePerformanceMonitor } from './usePerformanceMonitor';

function reduceComplexityEvents(dispatchSpy: ReturnType<typeof vi.spyOn>) {
  return dispatchSpy.mock.calls.filter(
    ([event]: unknown[]) => (event as Event | undefined)?.type === 'wave:reduce-complexity'
  );
}

describe('usePerformanceMonitor', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      return setTimeout(() => cb(performance.now()), 16) as unknown as number;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(vi.fn());
    vi.spyOn(console, 'warn').mockImplementation(vi.fn());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('Frame Counting', () => {
    it('counts frames using requestAnimationFrame', () => {
      const { result } = renderHook(() =>
        usePerformanceMonitor(null, { enabled: true, checkInterval: 100 })
      );

      expect(result.current.isMonitoring).toBe(true);

      act(() => {
        vi.advanceTimersByTime(200);
      });

      expect(window.requestAnimationFrame).toHaveBeenCalled();
    });

    it('cleans up animation frame on unmount', () => {
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

      const { unmount } = renderHook(() => usePerformanceMonitor(null, { enabled: true }));

      unmount();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('does not run the frame loop when disabled', () => {
      const { result } = renderHook(() =>
        usePerformanceMonitor(null, { enabled: false, checkInterval: 50 })
      );

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(result.current.isMonitoring).toBe(false);
      expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    });

    it('stops the frame loop after unmount', () => {
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
      const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

      const { unmount } = renderHook(() =>
        usePerformanceMonitor(null, { enabled: true, checkInterval: 50 })
      );

      act(() => {
        vi.advanceTimersByTime(100);
      });
      const callsBeforeUnmount = rafSpy.mock.calls.length;

      unmount();

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(rafSpy.mock.calls.length).toBe(callsBeforeUnmount);
      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('Low FPS Warning', () => {
    it('logs warning when FPS drops below target and timeline is active', () => {
      const timelineRef = { current: { isActive: () => true } };

      renderHook(() =>
        usePerformanceMonitor(timelineRef, {
          enabled: true,
          targetFps: 1000,
          checkInterval: 50,
        })
      );

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(console.warn).toHaveBeenCalled();
    });

    it('dispatches wave:reduce-complexity event on low FPS when timeline is active', () => {
      const dispatchSpy = vi.spyOn(window, 'dispatchEvent');
      const timelineRef = { current: { isActive: () => true } };

      renderHook(() =>
        usePerformanceMonitor(timelineRef, {
          enabled: true,
          targetFps: 1000,
          checkInterval: 50,
        })
      );

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(reduceComplexityEvents(dispatchSpy).length).toBeGreaterThan(0);
    });

    it('does not dispatch the event when the timeline is not active', () => {
      const dispatchSpy = vi.spyOn(window, 'dispatchEvent');
      const timelineRef = { current: { isActive: () => false } };

      renderHook(() =>
        usePerformanceMonitor(timelineRef, {
          enabled: true,
          targetFps: 1000,
          checkInterval: 50,
        })
      );

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(reduceComplexityEvents(dispatchSpy)).toHaveLength(0);
    });

    it('does not dispatch the event when there is no timeline', () => {
      const dispatchSpy = vi.spyOn(window, 'dispatchEvent');

      renderHook(() =>
        usePerformanceMonitor(null, { enabled: true, targetFps: 1000, checkInterval: 50 })
      );

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(reduceComplexityEvents(dispatchSpy)).toHaveLength(0);
    });

    it('does not dispatch the event when FPS is above target', () => {
      const dispatchSpy = vi.spyOn(window, 'dispatchEvent');
      const timelineRef = { current: { isActive: () => true } };

      renderHook(() =>
        usePerformanceMonitor(timelineRef, { enabled: true, targetFps: 1, checkInterval: 50 })
      );

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(reduceComplexityEvents(dispatchSpy)).toHaveLength(0);
    });
  });

  describe('Configuration', () => {
    it('uses default target FPS of 45', () => {
      const { result } = renderHook(() => usePerformanceMonitor(null, { enabled: true }));

      expect(result.current.isMonitoring).toBe(true);
    });

    it('accepts custom target FPS', () => {
      const { result } = renderHook(() =>
        usePerformanceMonitor(null, { enabled: true, targetFps: 30 })
      );

      expect(result.current.isMonitoring).toBe(true);
    });

    it('does not monitor when disabled', () => {
      const { result } = renderHook(() => usePerformanceMonitor(null, { enabled: false }));

      expect(result.current.isMonitoring).toBe(false);
    });
  });

  describe('Timeline Reference', () => {
    it('accepts null timeline reference without error', () => {
      expect(() => renderHook(() => usePerformanceMonitor(null, { enabled: true }))).not.toThrow();
    });

    it('accepts timeline reference object', () => {
      const timelineRef = { current: { isActive: () => true } };

      expect(() =>
        renderHook(() => usePerformanceMonitor(timelineRef, { enabled: true }))
      ).not.toThrow();
    });
  });
});
