/**
 * Performance Monitoring Hook for Wave Animation
 *
 * Monitors FPS during wave animation and dispatches a custom event when
 * performance drops below the target threshold, allowing the application
 * to reduce animation complexity gracefully.
 *
 * **Validates: Requirements 1.4, 4.1, 4.3, 4.6**
 */

import { useEffect, useRef, useState } from 'react';

/**
 * Configuration for performance monitoring
 */
interface PerformanceMonitorConfig {
  /** Target FPS threshold (default: 45) */
  targetFps?: number;
  /** Interval in ms between FPS checks (default: 1000) */
  checkInterval?: number;
  /** Whether monitoring is enabled (default: true) */
  enabled?: boolean;
}

/**
 * Custom hook that monitors animation performance using requestAnimationFrame.
 * The loop only runs while `enabled` is true and only reports low FPS while the
 * monitored timeline is active.
 *
 * @param timelineRef - GSAP timeline reference to monitor
 * @param config - Optional configuration object
 * @returns Object with isMonitoring state
 *
 * @example
 * ```tsx
 * const { timelineRef } = useWaveAnimation(layers, enabled);
 * usePerformanceMonitor(timelineRef, { targetFps: 45, enabled: true });
 * ```
 */
export function usePerformanceMonitor(
  timelineRef: { current: { isActive: () => boolean } | null } | null,
  config: PerformanceMonitorConfig = {}
): { isMonitoring: boolean } {
  const { targetFps = 45, checkInterval = 1000, enabled = true } = config;

  const frameCountRef = useRef(0);
  const lastCheckRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setIsMonitoring(false);
      return;
    }

    frameCountRef.current = 0;
    lastCheckRef.current = performance.now();
    let cancelled = false;

    const loop = () => {
      if (cancelled) return;

      const now = performance.now();
      const elapsed = now - lastCheckRef.current;

      if (elapsed >= checkInterval) {
        const fps = (frameCountRef.current * 1000) / elapsed;
        const timeline = timelineRef?.current;
        const isActive =
          !!timeline && typeof timeline.isActive === 'function' && timeline.isActive();

        if (fps < targetFps && isActive) {
          console.warn(
            `[WaveAnimation] Low FPS detected: ${fps.toFixed(1)}fps (target: ${targetFps}fps). ` +
              'Consider reducing wave complexity.'
          );

          // Dispatch custom event for consumers to reduce complexity
          window.dispatchEvent(
            new CustomEvent('wave:reduce-complexity', {
              detail: { fps, targetFps, timestamp: now },
            })
          );
        }

        frameCountRef.current = 0;
        lastCheckRef.current = now;
      }

      frameCountRef.current++;
      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);
    setIsMonitoring(true);

    return () => {
      cancelled = true;
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      setIsMonitoring(false);
    };
  }, [enabled, targetFps, checkInterval, timelineRef]);

  return { isMonitoring };
}
