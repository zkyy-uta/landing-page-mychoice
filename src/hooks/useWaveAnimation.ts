import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import gsap from 'gsap';
import type { WaveLayerConfig } from '@/components/wave/wave.types';

/**
 * Custom hook that manages GSAP animation timeline for wave layers
 * 
 * **Validates: Requirements 1.2, 1.4, 1.5, 1.6, 4.4, 7.1, 7.2, 7.4, 7.5**
 * 
 * @param layers - Array of WaveLayerConfig containing wave parameters
 * @param enabled - Whether animation should be active
 * @returns Object containing GSAP timeline and animation state
 * 
 * @example
 * ```tsx
 * const { timeline, isAnimating } = useWaveAnimation(waveConfig.layers, !prefersReducedMotion);
 * ```
 */
export function useWaveAnimation(
  layers: WaveLayerConfig[],
  enabled: boolean
): {
  timeline: gsap.core.Timeline | null;
  timelineRef: MutableRefObject<gsap.core.Timeline | null>;
  isAnimating: boolean;
} {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Create and manage GSAP timeline
  useEffect(() => {
    if (!enabled || layers.length === 0) {
      setIsAnimating(false);
      return;
    }

    // Create GSAP timeline with no initial animations
    const timeline = gsap.timeline();
    timelineRef.current = timeline;
    setIsAnimating(true);

    // Wavelength must match the path geometry in WaveLayer.
    const wavelength =
      typeof window !== 'undefined' && window.innerWidth < 768 ? 300 : 500;

    // For each layer, add GSAP animation with horizontal translation
    layers.forEach((layer) => {
      // Calculate duration based on base speed and layer's speed multiplier
      const duration = 20 / layer.speedMultiplier; // 20 seconds base speed

      // Select the wave layer element by ID
      const element = document.querySelector(`[data-wave-layer="${layer.id}"]`);
      
      if (element) {
        // Move left by one wavelength. The path is periodic, so wrapping at the
        // wavelength boundary makes the loop seamless.
        timeline.to(
          element,
          {
            x: -wavelength,
            duration: duration,
            ease: 'none', // Linear easing for continuous flow
            repeat: -1, // Infinite repeat
            modifiers: {
              // Wrap animation at wavelength boundary for seamless loop
              x: (x) => {
                const numericX = parseFloat(x);
                return `${numericX % wavelength}px`;
              },
            },
          },
          0 // Start all animations at the same time
        );
      }
    });

    // Cleanup function to kill timeline on unmount
    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
      setIsAnimating(false);
    };
  }, [layers, enabled]);

  // Implement Page Visibility API to pause timeline when tab is hidden
  useEffect(() => {
    if (!enabled || !timelineRef.current) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Pause timeline when tab is hidden
        timelineRef.current?.pause();
        setIsAnimating(false);
      } else {
        // Resume timeline when tab is visible
        timelineRef.current?.play();
        setIsAnimating(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled]);

  return {
    timeline: timelineRef.current,
    timelineRef,
    isAnimating,
  };
}
